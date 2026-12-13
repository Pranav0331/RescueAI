import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { AppError } from '../utilities/appError.js';
import {
  MAX_AUDIO_SIZE_BYTES,
  MAX_IMAGES_COUNT,
} from '../utilities/mediaValidation.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AUDIO_SIZE_BYTES,
    files: MAX_IMAGES_COUNT + 1,
    fields: 10,
    fieldSize: 32 * 1024,
  },
}).fields([
  { name: 'images', maxCount: MAX_IMAGES_COUNT },
  { name: 'audio', maxCount: 1 },
]);

/**
 * Parses multipart/form-data media uploads into memory while passing JSON requests through.
 */
export function uploadAnalyzeMedia(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.is('application/json')) {
    next();
    return;
  }

  upload(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(
          new AppError(
            'Uploaded file exceeds the maximum allowed size limit.',
            413,
            'FILE_TOO_LARGE',
          ),
        );
        return;
      }
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        next(
          new AppError(
            `Too many or unexpected media fields. Up to ${MAX_IMAGES_COUNT} images and 1 audio file are supported.`,
            400,
            'INVALID_UPLOAD_FIELDS',
          ),
        );
        return;
      }
      next(new AppError(`Upload rejected: ${err.message}`, 400, 'UPLOAD_ERROR'));
      return;
    }

    next(
      err instanceof AppError
        ? err
        : new AppError('Malformed or incomplete upload payload.', 400, 'UPLOAD_ERROR'),
    );
  });
}
