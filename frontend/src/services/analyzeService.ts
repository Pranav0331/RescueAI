import type {
  EmergencyAnalysisInput,
  EmergencyAnalysisResult,
} from '../types/emergency';
import { apiPostFormData } from './apiClient';

/**
 * Sends multimodal emergency inputs (text, images, audio) to the backend Gemini /api/analyze endpoint.
 */
export async function analyzeEmergency(
  input: EmergencyAnalysisInput,
): Promise<EmergencyAnalysisResult> {
  const formData = new FormData();
  formData.append('description', input.description.trim());
  formData.append('language', input.language);
  formData.append('location', input.location.trim());

  if (input.categoryHint) {
    formData.append('categoryHint', input.categoryHint);
  }

  for (const image of input.images) {
    formData.append('images', image.file, image.fileName);
  }

  if (input.voiceRecording) {
    formData.append('audio', input.voiceRecording.blob, input.voiceRecording.fileName);
    formData.append(
      'audioDurationSeconds',
      String(input.voiceRecording.durationSeconds),
    );
  }

  return apiPostFormData<EmergencyAnalysisResult>('/api/analyze', formData);
}
