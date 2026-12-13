import type { EmergencyAnalysisResult } from '../types/emergency';

const PHONE_PATTERN = /\b(?:\+?\d{1,3}[-\s]?)?(?:\d{3}[-\s]?\d{3}[-\s]?\d{4}|\d{10,12})\b/g;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const AADHAAR_PATTERN = /\b\d{4}[-\s]\d{4}[-\s]\d{4}\b/g;
const COORDS_PATTERN = /\b-?\d{1,2}\.\d{4,},\s*-?\d{1,3}\.\d{4,}\b/g;

export function redactSensitiveText(text: string): string {
  return text
    .replace(EMAIL_PATTERN, '[REDACTED-EMAIL]')
    .replace(AADHAAR_PATTERN, '[REDACTED-ID]')
    .replace(COORDS_PATTERN, '[REDACTED-COORDS]')
    .replace(PHONE_PATTERN, '[REDACTED-PHONE]');
}

function redactList(items: string[]): string[] {
  return items.map((item) => redactSensitiveText(item));
}

/**
 * Returns a copy of the analysis report with potential personal identifiers,
 * phone numbers, emails, and exact GPS coordinates masked for safer sharing.
 */
export function buildRedactedReport(
  report: EmergencyAnalysisResult,
): EmergencyAnalysisResult {
  return {
    ...report,
    locationProvided: report.locationProvided
      ? redactSensitiveText(report.locationProvided)
      : null,
    situationSummary: redactSensitiveText(report.situationSummary),
    reportedFacts: redactList(report.reportedFacts),
    observations: redactList(report.observations),
    aiInferences: redactList(report.aiInferences),
    missingInformation: redactList(report.missingInformation),
    uncertaintiesAndClaims: redactList(report.uncertaintiesAndClaims),
    structuredReport: {
      ...report.structuredReport,
      locationSummary: redactSensitiveText(report.structuredReport.locationSummary),
      executiveSummary: redactSensitiveText(report.structuredReport.executiveSummary),
      keyFactsReported: redactList(report.structuredReport.keyFactsReported),
      aiInferences: redactList(report.structuredReport.aiInferences),
    },
  };
}
