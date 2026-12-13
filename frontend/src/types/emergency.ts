export type EmergencyCategory =
  | 'Road Accident'
  | 'Flood'
  | 'Medical Emergency'
  | 'Missing Person'
  | 'Food Shortage'
  | 'Public Safety'
  | 'Unknown Emergency';

export type UrgencyLevel =
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Critical'
  | 'Assessment Incomplete';

export type AssessmentStatus = 'Complete' | 'Assessment Incomplete';

export type SupportedLanguage = 'en' | 'hi';

export type ResourceCategory =
  | 'Police'
  | 'Ambulance & Medical'
  | 'Fire & Rescue'
  | 'Disaster Management'
  | 'Women & Child Assistance'
  | 'Food & Shelter Assistance'
  | 'Official NGOs & Support';

export interface VerifiedResource {
  id: string;
  serviceName: string;
  category: ResourceCategory;
  emergencyCategories: EmergencyCategory[];
  coverageArea: string;
  coverageScope: 'pan-india' | 'highway' | 'regional';
  contactNumber: string;
  secondaryContact?: string;
  officialWebsite: string;
  sourceUrl: string;
  verificationDate: string;
  availabilityNotes: string;
  limitations: string;
}

export interface UploadedImage {
  id: string;
  file: File;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string;
}

export interface VoiceRecording {
  blob: Blob;
  fileName: string;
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

export interface RecommendedServiceType {
  serviceType: string;
  reason: string;
  priority: 'Immediate' | 'High' | 'Standard';
}

export interface StructuredIncidentReport {
  incidentTitle: string;
  category: EmergencyCategory;
  urgency: UrgencyLevel;
  locationSummary: string;
  executiveSummary: string;
  keyFactsReported: string[];
  aiInferences: string[];
  immediateActions: string[];
  recommendedServices: string[];
}

export interface EmergencyAnalysisResult {
  id: string;
  source: 'gemini';
  modelUsed: string;
  createdAt: string;
  language: SupportedLanguage;
  locationProvided: string | null;
  modalitiesUsed: {
    hasText: boolean;
    imageCount: number;
    hasAudio: boolean;
  };
  incidentTitle: string;
  classification: EmergencyCategory;
  urgency: UrgencyLevel;
  assessmentStatus: AssessmentStatus;
  situationSummary: string;
  reportedFacts: string[];
  observations: string[];
  aiInferences: string[];
  potentialRisks: string[];
  immediateSafetyPrecautions: string[];
  actionPlan: string[];
  recommendedServiceTypes: RecommendedServiceType[];
  missingInformation: string[];
  uncertaintiesAndClaims: string[];
  structuredReport: StructuredIncidentReport;
  matchedVerifiedResources: VerifiedResource[];
  safetyNotice: string;
}

export interface IncidentReportItem {
  id: string;
  title: string;
  source: 'gemini-session';
  result: EmergencyAnalysisResult;
}
