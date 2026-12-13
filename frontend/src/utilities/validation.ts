import type { EmergencyAnalysisInput } from '../types/emergency';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGES_COUNT = 4;
export const MIN_DESCRIPTION_LENGTH = 15;
export const MAX_DESCRIPTION_LENGTH = 4000;
export const MAX_LOCATION_LENGTH = 160;

export interface AnalysisFormErrors {
  description?: string;
  location?: string;
  general?: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return `${file.name}: Only PNG, JPEG, or WebP images are supported.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${file.name}: File exceeds the 10 MB size limit.`;
  }
  return null;
}

export function validateAnalysisInput(input: EmergencyAnalysisInput): AnalysisFormErrors {
  const errors: AnalysisFormErrors = {};
  const trimmedDescription = input.description.trim();
  const hasAttachments = input.images.length > 0 || input.voiceRecording !== null;

  if (!trimmedDescription && !hasAttachments) {
    errors.description =
      'Provide an emergency description, or attach an image or voice recording.';
  } else if (trimmedDescription.length > 0 && trimmedDescription.length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Please enter at least ${MIN_DESCRIPTION_LENGTH} characters so responders have actionable context.`;
  } else if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (input.location.trim().length > MAX_LOCATION_LENGTH) {
    errors.location = `Location must be ${MAX_LOCATION_LENGTH} characters or fewer.`;
  }

  return errors;
}
