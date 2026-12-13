import { randomUUID } from 'node:crypto';
import { GoogleGenAI, type GenerateContentConfig, type Part } from '@google/genai';
import { env } from '../config/env.js';
import { matchResourcesForAnalysis } from '../data/verifiedResources.js';
import {
  type AnalyzeEmergencyInput,
  type AnalyzeEmergencyResponse,
  type GeminiAnalysisPayload,
  geminiAnalysisPayloadSchema,
} from '../types/analyze.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';
import {
  RESPONSE_JSON_SCHEMA,
  SAFETY_BLOCK_REASONS,
  SAFETY_NOTICE_BY_LANGUAGE,
  SYSTEM_INSTRUCTION,
  buildUserPrompt,
} from './geminiConfig.js';
import { enforceSafetyGuardrails } from './safetyGuard.js';

export interface GeminiGenerateContentResponse {
  text?: string;
  candidates?: Array<{
    finishReason?: string;
    finishMessage?: string;
  }>;
  promptFeedback?: {
    blockReason?: string;
    blockReasonMessage?: string;
  };
}

export interface GeminiContentClient {
  generateContent(params: {
    model: string;
    contents: Array<{ role: 'user'; parts: Part[] }>;
    config: GenerateContentConfig;
  }): Promise<GeminiGenerateContentResponse>;
}

function createDefaultGeminiClient(): GeminiContentClient {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      'Gemini API key is not configured on the server.',
      503,
      'GEMINI_NOT_CONFIGURED',
    );
  }
  const ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
    httpOptions: { apiVersion: 'v1beta' },
  });
  return {
    generateContent: (params) => ai.models.generateContent(params),
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function clampString(value: unknown, maxLen: number): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length <= maxLen ? trimmed : `${trimmed.slice(0, maxLen - 3).trimEnd()}...`;
}

function clampStringArray(value: unknown, maxItems: number, maxLen: number): unknown {
  if (!Array.isArray(value)) return value;
  return value
    .map((item) => clampString(item, maxLen))
    .filter((item): item is string => typeof item === 'string' && item.length > 0)
    .slice(0, maxItems);
}

const TOP_LEVEL_ARRAY_LIMITS: ReadonlyArray<readonly [string, number, number]> = [
  ['reportedFacts', 10, 500],
  ['observations', 10, 500],
  ['aiInferences', 10, 500],
  ['potentialRisks', 10, 500],
  ['immediateSafetyPrecautions', 10, 500],
  ['actionPlan', 10, 500],
  ['missingInformation', 10, 500],
  ['uncertaintiesAndClaims', 10, 500],
];

const REPORT_ARRAY_LIMITS: ReadonlyArray<readonly [string, number, number]> = [
  ['keyFactsReported', 10, 400],
  ['aiInferences', 10, 400],
  ['immediateActions', 10, 400],
  ['recommendedServices', 8, 200],
];

function clampRecordArrays(
  record: Record<string, unknown>,
  specs: ReadonlyArray<readonly [string, number, number]>,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...record };
  for (const [key, maxItems, maxLen] of specs) {
    next[key] = clampStringArray(record[key], maxItems, maxLen);
  }
  return next;
}

function normalizeStructuredCandidate(raw: unknown): unknown {
  if (!isPlainRecord(raw)) {
    return raw;
  }

  const normalized = clampRecordArrays(raw, TOP_LEVEL_ARRAY_LIMITS);
  normalized.incidentTitle = clampString(raw.incidentTitle, 180);
  normalized.situationSummary = clampString(raw.situationSummary, 2000);

  if (Array.isArray(raw.recommendedServiceTypes)) {
    normalized.recommendedServiceTypes = raw.recommendedServiceTypes.slice(0, 8).map((entry) =>
      isPlainRecord(entry)
        ? {
            ...entry,
            serviceType: clampString(entry.serviceType, 160),
            reason: clampString(entry.reason, 400),
          }
        : entry,
    );
  }

  if (isPlainRecord(raw.structuredReport)) {
    const sr = clampRecordArrays(raw.structuredReport, REPORT_ARRAY_LIMITS);
    sr.incidentTitle = clampString(sr.incidentTitle, 180);
    sr.locationSummary = clampString(sr.locationSummary, 240);
    sr.executiveSummary = clampString(sr.executiveSummary, 1500);
    normalized.structuredReport = sr;
  }

  return normalized;
}

function getHttpStatus(error: unknown): number | undefined {
  if (!isPlainRecord(error) || !('status' in error)) return undefined;
  const numeric = Number(error.status);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function isTransientUpstreamError(error: unknown): boolean {
  if (error instanceof Error && error.name === 'AbortError') {
    return false;
  }
  const status = getHttpStatus(error);
  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('fetch failed') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('socket hang up')
  );
}

/**
 * Maps upstream Gemini SDK and network errors into safe, actionable AppError responses.
 */
export function mapGeminiError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return new AppError(
      'Emergency analysis timed out before the AI service responded. Please seek direct emergency help (112) if urgent and retry.',
      504,
      'AI_TIMEOUT',
    );
  }

  const status = getHttpStatus(error);
  const lower = (error instanceof Error ? error.message : String(error)).toLowerCase();

  logger.warn('Upstream Gemini API error', {
    status,
    errorName: error instanceof Error ? error.name : 'UnknownError',
  });

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('rate limit') || lower.includes('quota')) {
    return new AppError(
      'AI service rate limit or quota reached. Please wait briefly and retry, or contact emergency services (112) directly.',
      429,
      'AI_RATE_LIMITED',
    );
  }

  if (status === 401 || status === 403 || lower.includes('api key') || lower.includes('permission_denied')) {
    return new AppError(
      'AI service authentication failed on the server. Please verify the server GEMINI_API_KEY configuration.',
      502,
      'AI_AUTHENTICATION_ERROR',
    );
  }

  if (status === 400 || lower.includes('invalid_argument') || lower.includes('unable to process input')) {
    return new AppError(
      'Attached media or input formatting could not be processed by the AI model. Please verify the image or audio file and retry, or submit text details only.',
      400,
      'AI_UNSUPPORTED_INPUT',
    );
  }

  if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('aborted')) {
    return new AppError(
      'Emergency analysis timed out while contacting the AI service.',
      504,
      'AI_TIMEOUT',
    );
  }

  if (status === 503 || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return new AppError(
      'The AI service is temporarily experiencing high demand. Do not wait on AI if immediate danger exists—call 112, or retry in a few seconds.',
      503,
      'AI_SERVICE_UNAVAILABLE',
    );
  }

  return new AppError(
    'Unable to complete emergency analysis via the AI service right now. Do not wait on AI if immediate danger exists—call 112.',
    502,
    'AI_SERVICE_ERROR',
  );
}

function buildMediaParts(input: AnalyzeEmergencyInput): Part[] {
  const parts: Part[] = [{ text: buildUserPrompt(input) }];

  for (const image of input.images) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType,
        data: image.buffer.toString('base64'),
      },
    });
  }

  if (input.audio) {
    parts.push({
      inlineData: {
        mimeType: input.audio.mimeType,
        data: input.audio.buffer.toString('base64'),
      },
    });
  }

  return parts;
}

async function generateWithRetryAndFallback(
  client: GeminiContentClient,
  parts: Part[],
  signal: AbortSignal,
  deadlineMs: number,
): Promise<{ response: GeminiGenerateContentResponse; usedModel: string }> {
  const invoke = (model: string) =>
    client.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        abortSignal: signal,
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
      },
    });

  const primaryModel = env.GEMINI_MODEL;
  const fallbackModel =
    env.GEMINI_FALLBACK_MODEL && env.GEMINI_FALLBACK_MODEL !== primaryModel
      ? env.GEMINI_FALLBACK_MODEL
      : null;

  try {
    return { response: await invoke(primaryModel), usedModel: primaryModel };
  } catch (firstErr) {
    if (!isTransientUpstreamError(firstErr) || signal.aborted || deadlineMs - Date.now() < 2500) {
      throw firstErr;
    }

    await new Promise((resolve) => setTimeout(resolve, 450));
    if (signal.aborted) {
      throw firstErr;
    }

    try {
      return { response: await invoke(primaryModel), usedModel: primaryModel };
    } catch (retryErr) {
      if (
        !fallbackModel ||
        !isTransientUpstreamError(retryErr) ||
        signal.aborted ||
        deadlineMs - Date.now() < 3000
      ) {
        throw retryErr;
      }

      logger.warn('Primary Gemini model temporarily unavailable; switching to fallback model', {
        primaryModel,
        fallbackModel,
      });

      return { response: await invoke(fallbackModel), usedModel: fallbackModel };
    }
  }
}

function parseAndValidateGeminiResponse(
  response: GeminiGenerateContentResponse,
  usedModel: string,
): GeminiAnalysisPayload {
  const blockReason = response.promptFeedback?.blockReason;
  const finishReason = response.candidates?.[0]?.finishReason;
  const hasSafetyBlock =
    Boolean(blockReason) ||
    Boolean(finishReason && SAFETY_BLOCK_REASONS.has(finishReason) && !response.text?.trim());

  if (hasSafetyBlock) {
    logger.warn('Gemini response blocked by safety filters', {
      blockReason,
      finishReason,
      model: usedModel,
    });
    throw new AppError(
      'The AI safety filter could not process part of this submission. Do not wait on AI—call 112 immediately for urgent danger, or rephrase with brief factual details without graphic descriptions.',
      422,
      'AI_SAFETY_BLOCKED',
    );
  }

  if (!response.text?.trim()) {
    logger.warn('Gemini returned empty response text', { finishReason, model: usedModel });
    throw new AppError('AI service returned an empty analysis response.', 502, 'AI_INVALID_RESPONSE');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonText(response.text));
  } catch {
    logger.warn('Gemini returned malformed JSON', { finishReason, model: usedModel });
    throw new AppError(
      finishReason === 'MAX_TOKENS'
        ? 'AI analysis output was truncated before completion. Please retry with shorter input details.'
        : 'AI service returned malformed JSON output.',
      502,
      'AI_INVALID_RESPONSE',
    );
  }

  const validated = geminiAnalysisPayloadSchema.safeParse(normalizeStructuredCandidate(parsedJson));
  if (!validated.success) {
    logger.warn('Gemini JSON failed safety schema validation', {
      model: usedModel,
      issues: validated.error.issues.slice(0, 5).map((issue) => ({
        path: issue.path.join('.'),
        code: issue.code,
      })),
    });
    throw new AppError(
      'AI service response did not satisfy the required safety schema.',
      502,
      'AI_INVALID_RESPONSE',
    );
  }

  return validated.data;
}

/**
 * Runs multimodal emergency analysis via Google Gemini, validates structured output,
 * enforces deterministic safety guardrails, and attaches curated verified resources.
 */
export async function analyzeEmergencyWithGemini(
  input: AnalyzeEmergencyInput,
  clientOverride?: GeminiContentClient,
): Promise<AnalyzeEmergencyResponse> {
  const client = clientOverride ?? createDefaultGeminiClient();
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), env.GEMINI_TIMEOUT_MS);

  try {
    const parts = buildMediaParts(input);
    const deadlineMs = Date.now() + env.GEMINI_TIMEOUT_MS;
    const { response, usedModel } = await generateWithRetryAndFallback(
      client,
      parts,
      controller.signal,
      deadlineMs,
    );

    const payload = parseAndValidateGeminiResponse(response, usedModel);
    const guardedPayload = enforceSafetyGuardrails(payload, input);
    const matchedVerifiedResources = matchResourcesForAnalysis(
      guardedPayload.classification,
      input.location,
    );

    return {
      ...guardedPayload,
      id: `inc-${randomUUID().slice(0, 8)}`,
      source: 'gemini',
      modelUsed: usedModel,
      createdAt: new Date().toISOString(),
      language: input.language,
      locationProvided: input.location.trim() || null,
      modalitiesUsed: {
        hasText: input.description.trim().length > 0,
        imageCount: input.images.length,
        hasAudio: input.audio !== null,
      },
      matchedVerifiedResources,
      safetyNotice: SAFETY_NOTICE_BY_LANGUAGE[input.language],
    };
  } catch (error) {
    throw mapGeminiError(error);
  } finally {
    clearTimeout(timeoutHandle);
  }
}
