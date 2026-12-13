import { randomUUID } from 'node:crypto';
import { Router, type Request, type Response, type NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { uploadAnalyzeMedia } from '../middleware/uploadAnalyzeMedia.js';
import {
  type GeminiContentClient,
  analyzeEmergencyWithGemini,
} from '../services/geminiService.js';
import {
  type AnalyzeRequestMedia,
  EMERGENCY_CATEGORIES,
  SUPPORTED_LANGUAGES,
} from '../types/analyze.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';
import {
  MAX_AUDIO_DURATION_SECONDS,
  MAX_DESCRIPTION_LENGTH,
  MAX_LOCATION_LENGTH,
  validateTotalMediaBudget,
  validateUploadedAudio,
  validateUploadedImage,
} from '../utilities/mediaValidation.js';

const analyzeBodySchema = z.object({
  description: z.string().max(MAX_DESCRIPTION_LENGTH).optional().default(''),
  language: z.enum(SUPPORTED_LANGUAGES).optional().default('en'),
  location: z.string().max(MAX_LOCATION_LENGTH).optional().default(''),
  categoryHint: z
    .enum(EMERGENCY_CATEGORIES)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  audioDurationSeconds: z
    .union([z.coerce.number().min(0).max(MAX_AUDIO_DURATION_SECONDS), z.literal('')])
    .optional()
    .transform((val) => (typeof val === 'number' && Number.isFinite(val) ? val : undefined)),
});

function extractMediaFiles(req: Request): {
  rawImages: Express.Multer.File[];
  rawAudio: Express.Multer.File | null;
} {
  if (!req.files || Array.isArray(req.files)) {
    return { rawImages: [], rawAudio: null };
  }
  return {
    rawImages: Array.isArray(req.files.images) ? req.files.images : [],
    rawAudio: Array.isArray(req.files.audio) ? (req.files.audio[0] ?? null) : null,
  };
}

export function createAnalyzeRoutes(clientOverride?: GeminiContentClient): Router {
  const router = Router();
  const analyzeRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many analysis requests. Please wait briefly and try again.',
      },
    },
  });

  router.post(
    '/',
    analyzeRateLimiter,
    uploadAnalyzeMedia,
    async (req: Request, res: Response, next: NextFunction) => {
      const requestId = randomUUID().slice(0, 8);
      const startedAt = Date.now();

      try {
        const parsedBody = analyzeBodySchema.safeParse(req.body ?? {});
        if (!parsedBody.success) {
          const issues = parsedBody.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
          }));
          throw new AppError('Invalid emergency analysis request.', 400, 'VALIDATION_ERROR', issues);
        }

        const { rawImages, rawAudio } = extractMediaFiles(req);

        const images: AnalyzeRequestMedia[] = rawImages.map((file) => ({
          buffer: file.buffer,
          mimeType: validateUploadedImage(file),
          originalName: file.originalname,
          sizeBytes: file.size,
        }));

        const audio: AnalyzeRequestMedia | null = rawAudio
          ? {
              buffer: rawAudio.buffer,
              mimeType: validateUploadedAudio(rawAudio),
              originalName: rawAudio.originalname,
              sizeBytes: rawAudio.size,
            }
          : null;

        validateTotalMediaBudget(images, audio);

        const trimmedDescription = parsedBody.data.description.trim();
        if (!trimmedDescription && images.length === 0 && !audio) {
          throw new AppError(
            'Provide an emergency description, an image, or an audio recording.',
            400,
            'VALIDATION_ERROR',
            [{ field: 'description', message: 'At least one emergency input is required.' }],
          );
        }

        if (trimmedDescription.length > 0 && trimmedDescription.length < 3 && images.length === 0 && !audio) {
          throw new AppError(
            'Emergency description is too short to analyze.',
            400,
            'VALIDATION_ERROR',
            [{ field: 'description', message: 'Please enter at least 3 characters.' }],
          );
        }

        const result = await analyzeEmergencyWithGemini(
          {
            description: trimmedDescription,
            language: parsedBody.data.language,
            location: parsedBody.data.location.trim(),
            categoryHint: parsedBody.data.categoryHint,
            audioDurationSeconds: parsedBody.data.audioDurationSeconds,
            images,
            audio,
          },
          clientOverride,
        );

        logger.info('Completed emergency analysis', {
          requestId,
          language: result.language,
          imageCount: images.length,
          hasAudio: audio !== null,
          classification: result.classification,
          urgency: result.urgency,
          latencyMs: Date.now() - startedAt,
        });

        res.status(200).json(result);
      } catch (error) {
        logger.warn('Emergency analysis failed', {
          requestId,
          latencyMs: Date.now() - startedAt,
          code: error instanceof AppError ? error.code : 'UNKNOWN',
        });
        next(error);
      }
    },
  );

  return router;
}

export const analyzeRoutes = createAnalyzeRoutes();
