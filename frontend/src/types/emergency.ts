export type EmergencyCategory =
  | 'Road Accident'
  | 'Flood'
  | 'Medical Emergency'
  | 'Missing Person'
  | 'Food Shortage'
  | 'Public Safety';

export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type SupportedLanguage = 'en' | 'hi';

export interface UploadedImage {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string;
}

export interface VoiceRecording {
  blobUrl: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
}

export interface EmergencyAnalysisInput {
  description: string;
  language: SupportedLanguage;
  location: string;
  categoryHint?: EmergencyCategory;
  images: UploadedImage[];
  voiceRecording: VoiceRecording | null;
}

export interface RecommendedResourceItem {
  id: string;
  title: string;
  category: string;
  guidance: string;
  integrationStatus: 'Pending Phase 3 Directory';
}

export interface EmergencyAnalysisResult {
  id: string;
  isDemo: true;
  createdAt: string;
  language: SupportedLanguage;
  classification: EmergencyCategory;
  urgency: UrgencyLevel;
  locationProvided: string | null;
  modalitiesUsed: {
    hasText: boolean;
    imageCount: number;
    hasAudio: boolean;
  };
  situationSummary: string;
  potentialRisks: string[];
  actionPlan: string[];
  uncertaintyWarnings: string[];
  recommendedResources: RecommendedResourceItem[];
}

export interface IncidentReportItem {
  id: string;
  title: string;
  source: 'demo-sample' | 'session-demo';
  result: EmergencyAnalysisResult;
}
