import { useCallback, useEffect, useRef, useState } from 'react';
import { EmergencyInputForm } from '../components/dashboard/EmergencyInputForm';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { analyzeEmergency } from '../services/analyzeService';
import { ApiRequestError } from '../services/apiClient';
import type {
  EmergencyAnalysisInput,
  EmergencyAnalysisResult,
  EmergencyCategory,
} from '../types/emergency';
import type { AppRoute } from '../types/navigation';

interface AnalyzePageProps {
  initialCategoryHint?: EmergencyCategory;
  onReportGenerated: (result: EmergencyAnalysisResult) => void;
  onNavigate: (route: AppRoute) => void;
}

function formatAnalyzeError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.code === 'GEMINI_NOT_CONFIGURED' || error.code === 'AI_AUTHENTICATION_ERROR') {
      return 'AI analysis is currently unavailable due to server AI configuration. Contact official emergency services (112) directly if urgent.';
    }
    if (error.code === 'AI_SERVICE_UNAVAILABLE' || error.status === 503) {
      return 'The Gemini AI service is temporarily experiencing high demand. Do not wait on AI if immediate danger exists—call 112, or retry in a few seconds.';
    }
    if (error.code === 'AI_SAFETY_BLOCKED' || error.status === 422) {
      return error.message;
    }
    if (error.status === 413 || error.code === 'PAYLOAD_TOO_LARGE' || error.code === 'FILE_TOO_LARGE') {
      return 'Attached images or audio exceed the 4 MB serverless request limit. Remove or shorten attachments and retry.';
    }
    if (error.status === 429 || error.code === 'AI_RATE_LIMITED' || error.code === 'RATE_LIMIT_EXCEEDED') {
      return 'Too many analysis requests or AI quota reached. Please wait briefly and retry, or contact emergency services (112) directly.';
    }
    if (error.status === 504 || error.code === 'AI_TIMEOUT' || error.code === 'CLIENT_TIMEOUT') {
      return 'The Gemini AI request timed out. Please retry, or contact emergency services immediately if there is urgent danger.';
    }
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : 'Unable to complete emergency analysis. Please try again.';
}

export function AnalyzePage({
  initialCategoryHint,
  onReportGenerated,
  onNavigate,
}: AnalyzePageProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<EmergencyAnalysisResult | null>(null);

  const inFlightRef = useRef(false);
  const lastInputRef = useRef<EmergencyAnalysisInput | null>(null);
  const resultsHeadingRef = useRef<HTMLDivElement | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const executeAnalysis = useCallback(
    async (input: EmergencyAnalysisInput) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      lastInputRef.current = input;
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const result = await analyzeEmergency(input);
        setAnalysisResult(result);
        onReportGenerated(result);
        if (focusTimerRef.current !== null) {
          window.clearTimeout(focusTimerRef.current);
        }
        focusTimerRef.current = window.setTimeout(() => {
          resultsHeadingRef.current?.focus();
          focusTimerRef.current = null;
        }, 50);
      } catch (error) {
        setSubmitError(formatAnalyzeError(error));
      } finally {
        inFlightRef.current = false;
        setIsSubmitting(false);
      }
    },
    [onReportGenerated],
  );

  const handleRetry = useCallback(async () => {
    if (!lastInputRef.current) return;
    await executeAnalysis(lastInputRef.current);
  }, [executeAnalysis]);

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
          Emergency Analysis Dashboard
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Analyze an Emergency Situation
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Submit English, Hindi, or mixed Hinglish emergency descriptions, scene photos, or voice
          recordings for structured Google Gemini triage analysis.
        </p>
      </div>

      <EmergencyInputForm
        initialCategoryHint={initialCategoryHint}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={executeAnalysis}
        onRetry={handleRetry}
      />

      {analysisResult && (
        <div
          ref={resultsHeadingRef}
          tabIndex={-1}
          className="space-y-4 border-t border-slate-200 pt-8 outline-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              Analysis Results
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/reports')}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              View in Incident Reports →
            </button>
          </div>

          <AnalysisResultsView
            key={analysisResult.id}
            result={analysisResult}
            onOpenResources={() => onNavigate('/resources')}
          />
        </div>
      )}
    </div>
  );
}
