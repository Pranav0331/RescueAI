import type { EmergencyAnalysisInput } from '../types/emergency';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_AUDIO_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024;
export const MAX_RAW_IMAGE_BEFORE_COMPRESSION_BYTES = 20 * 1024 * 1024;
export const MAX_AUDIO_SIZE_BYTES = 4 * 1024 * 1024;
export const MAX_COMBINED_MEDIA_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGES_COUNT = 4;
export const MIN_DESCRIPTION_LENGTH = 3;
export const MAX_DESCRIPTION_LENGTH = 4000;
export const MAX_LOCATION_LENGTH = 160;

export interface AnalysisFormErrors {
  description?: string;
  location?: string;
  general?: string;
}

export function getTotalMediaBytes(
  images: Array<{ sizeBytes: number }>,
  voiceRecording: { sizeBytes: number } | null,
): number {
  return (
    images.reduce((sum, img) => sum + img.sizeBytes, 0) +
    (voiceRecording?.sizeBytes ?? 0)
  );
}

export function isAllowedImageType(mimeType: string): boolean {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(mimeType);
}

export function isAllowedAudioType(mimeType: string): boolean {
  const baseType = mimeType.split(';')[0]?.trim().toLowerCase() ?? '';
  return (ALLOWED_AUDIO_TYPES as readonly string[]).includes(baseType);
}

export function validateImageFile(file: File): string | null {
  if (!isAllowedImageType(file.type)) {
    return `${file.name}: Only PNG, JPEG, or WebP images are supported.`;
  }
  if (file.size <= 0) {
    return `${file.name}: File is empty.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${file.name}: File exceeds the 4 MB serverless upload limit.`;
  }
  return null;
}

export function validateAudioFile(file: File): string | null {
  if (!isAllowedAudioType(file.type)) {
    return `${file.name}: Supported audio formats are WebM, MP4, MP3, WAV, and OGG.`;
  }
  if (file.size <= 0) {
    return `${file.name}: Audio file is empty.`;
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    return `${file.name}: Audio file exceeds the 4 MB serverless upload limit.`;
  }
  return null;
}

export function validateAnalysisInput(input: EmergencyAnalysisInput): AnalysisFormErrors {
  const errors: AnalysisFormErrors = {};
  const trimmedDescription = input.description.trim();
  const hasAttachments = input.images.length > 0 || input.voiceRecording !== null;

  if (!trimmedDescription && !hasAttachments) {
    errors.description =
      'Provide an emergency description, or attach an image or voice/audio recording.';
  } else if (
    trimmedDescription.length > 0 &&
    trimmedDescription.length < MIN_DESCRIPTION_LENGTH &&
    !hasAttachments
  ) {
    errors.description = `Please enter at least ${MIN_DESCRIPTION_LENGTH} characters so the report can be analyzed.`;
  } else if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (input.location.trim().length > MAX_LOCATION_LENGTH) {
    errors.location = `Location must be ${MAX_LOCATION_LENGTH} characters or fewer.`;
  }

  const totalMediaBytes = getTotalMediaBytes(input.images, input.voiceRecording);
  if (totalMediaBytes > MAX_COMBINED_MEDIA_BYTES) {
    errors.general =
      'Combined images and audio exceed the 4 MB upload limit. Remove or shorten attachments before submitting.';
  }

  return errors;
}
