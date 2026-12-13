import { AppError } from './appError.js';

export const MAX_IMAGES_COUNT = 4;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024;
export const MAX_SERVERLESS_MEDIA_TOTAL_BYTES = 4 * 1024 * 1024;
export const MAX_AUDIO_DURATION_SECONDS = 300;
export const MAX_DESCRIPTION_LENGTH = 4000;
export const MAX_LOCATION_LENGTH = 160;

export function isServerlessRuntime(): boolean {
  return process.env.VERCEL === '1';
}

export function validateTotalMediaBudget(
  images: Array<{ sizeBytes: number }>,
  audio: { sizeBytes: number } | null,
): void {
  if (!isServerlessRuntime()) return;
  const totalBytes =
    images.reduce((sum, img) => sum + img.sizeBytes, 0) + (audio?.sizeBytes ?? 0);
  if (totalBytes > MAX_SERVERLESS_MEDIA_TOTAL_BYTES) {
    throw new AppError(
      'Combined media payload exceeds the 4 MB serverless limit. Please attach fewer images or a shorter audio recording.',
      413,
      'PAYLOAD_TOO_LARGE',
    );
  }
}

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
]);

export function normalizeMimeType(rawMimeType: string): string {
  return rawMimeType.split(';')[0]?.trim().toLowerCase() ?? '';
}

function matchesImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }

  return false;
}

function matchesAudioMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  if (mimeType === 'audio/webm') {
    // EBML header: 0x1A 0x45 0xDF 0xA3
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }

  if (mimeType === 'audio/ogg') {
    return buffer.subarray(0, 4).toString('ascii') === 'OggS';
  }

  if (mimeType === 'audio/wav' || mimeType === 'audio/x-wav') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WAVE'
    );
  }

  if (mimeType === 'audio/mpeg' || mimeType === 'audio/mp3') {
    const isId3 = buffer.subarray(0, 3).toString('ascii') === 'ID3';
    const isMp3Sync = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
    return isId3 || isMp3Sync;
  }

  if (mimeType === 'audio/mp4') {
    return buffer.length >= 8 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }

  return false;
}

export function validateUploadedImage(file: Express.Multer.File): string {
  const mimeType = normalizeMimeType(file.mimetype);
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new AppError(
      'Unsupported image format. Only PNG, JPEG, and WebP images are allowed.',
      400,
      'INVALID_IMAGE_TYPE',
    );
  }
  if (file.size <= 0 || file.buffer.length <= 0) {
    throw new AppError('Uploaded image file is empty.', 400, 'EMPTY_FILE');
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new AppError(
      'Image exceeds the maximum allowed size of 10 MB.',
      413,
      'IMAGE_TOO_LARGE',
    );
  }
  if (!matchesImageMagicBytes(file.buffer, mimeType)) {
    throw new AppError(
      'Uploaded image content does not match its declared file type.',
      400,
      'INVALID_IMAGE_SIGNATURE',
    );
  }
  return mimeType;
}

export function validateUploadedAudio(file: Express.Multer.File): string {
  const mimeType = normalizeMimeType(file.mimetype);
  if (!ALLOWED_AUDIO_MIME_TYPES.has(mimeType)) {
    throw new AppError(
      'Unsupported audio format. Allowed formats: WebM, MP4, MP3/MPEG, WAV, OGG.',
      400,
      'INVALID_AUDIO_TYPE',
    );
  }
  if (file.size <= 0 || file.buffer.length <= 0) {
    throw new AppError('Uploaded audio file is empty.', 400, 'EMPTY_FILE');
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    throw new AppError(
      'Audio file exceeds the maximum allowed size of 15 MB.',
      413,
      'AUDIO_TOO_LARGE',
    );
  }
  if (!matchesAudioMagicBytes(file.buffer, mimeType)) {
    throw new AppError(
      'Uploaded audio content does not match its declared file type.',
      400,
      'INVALID_AUDIO_SIGNATURE',
    );
  }
  // Gemini expects audio/mp3 or audio/mpeg; normalize audio/x-wav -> audio/wav
  if (mimeType === 'audio/x-wav') return 'audio/wav';
  if (mimeType === 'audio/mp3') return 'audio/mpeg';
  return mimeType;
}
