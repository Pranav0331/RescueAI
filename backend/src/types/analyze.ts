import { z } from 'zod';

export const EMERGENCY_CATEGORIES = [
  'Road Accident',
  'Flood',
  'Medical Emergency',
  'Missing Person',
  'Food Shortage',
  'Public Safety',
  'Unknown Emergency',
] as const;

export const URGENCY_LEVELS = [
  'Low',
  'Medium',
  'High',
  'Critical',
  'Assessment Incomplete',
] as const;

export const ASSESSMENT_STATUSES = [
  'Complete',
  'Assessment Incomplete',
] as const;

export const SUPPORTED_LANGUAGES = ['en', 'hi'] as const;

export const RESOURCE_CATEGORIES = [
  'Police',
  'Ambulance & Medical',
  'Fire & Rescue',
  'Disaster Management',
  'Women & Child Assistance',
  'Food & Shelter Assistance',
  'Official NGOs & Support',
] as const;

export type EmergencyCategory = (typeof EMERGENCY_CATEGORIES)[number];
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number];
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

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

export const recommendedServiceSchema = z.object({
  serviceType: z.string().min(1).max(160),
  reason: z.string().min(1).max(400),
  priority: z.enum(['Immediate', 'High', 'Standard']),
});

export const structuredReportSchema = z.object({
  incidentTitle: z.string().min(1).max(180),
  category: z.enum(EMERGENCY_CATEGORIES),
  urgency: z.enum(URGENCY_LEVELS),
  locationSummary: z.string().min(1).max(240),
  executiveSummary: z.string().min(1).max(1500),
  keyFactsReported: z.array(z.string().min(1).max(400)).max(10),
  aiInferences: z.array(z.string().min(1).max(400)).max(10),
  immediateActions: z.array(z.string().min(1).max(400)).max(10),
  recommendedServices: z.array(z.string().min(1).max(200)).max(8),
});

export const geminiAnalysisPayloadSchema = z.object({
  incidentTitle: z.string().min(1).max(180),
  classification: z.enum(EMERGENCY_CATEGORIES),
  urgency: z.enum(URGENCY_LEVELS),
  assessmentStatus: z.enum(ASSESSMENT_STATUSES),
  situationSummary: z.string().min(1).max(2000),
  reportedFacts: z.array(z.string().min(1).max(500)).min(1).max(10),
  observations: z.array(z.string().min(1).max(500)).min(1).max(10),
  aiInferences: z.array(z.string().min(1).max(500)).min(1).max(10),
  potentialRisks: z.array(z.string().min(1).max(500)).min(1).max(10),
  immediateSafetyPrecautions: z.array(z.string().min(1).max(500)).min(1).max(10),
  actionPlan: z.array(z.string().min(1).max(500)).min(1).max(10),
  recommendedServiceTypes: z.array(recommendedServiceSchema).min(1).max(8),
  missingInformation: z.array(z.string().min(1).max(500)).min(1).max(10),
  uncertaintiesAndClaims: z.array(z.string().min(1).max(500)).min(1).max(10),
  structuredReport: structuredReportSchema,
});

export type GeminiAnalysisPayload = z.infer<typeof geminiAnalysisPayloadSchema>;

export interface AnalyzeRequestMedia {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  sizeBytes: number;
}

export interface AnalyzeEmergencyInput {
  description: string;
  language: SupportedLanguage;
  location: string;
  categoryHint?: EmergencyCategory;
  audioDurationSeconds?: number;
  images: AnalyzeRequestMedia[];
  audio: AnalyzeRequestMedia | null;
}

export interface AnalyzeEmergencyResponse extends GeminiAnalysisPayload {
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
  matchedVerifiedResources: VerifiedResource[];
  safetyNotice: string;
}
