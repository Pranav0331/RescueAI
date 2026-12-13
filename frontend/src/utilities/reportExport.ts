import type { EmergencyAnalysisResult } from '../types/emergency';

export function formatReportAsText(report: EmergencyAnalysisResult): string {
  const lines: string[] = [
    'RESCUEAI STRUCTURED EMERGENCY BRIEF (AI-ASSISTED TRIAGE)',
    '====================================================================',
    `Incident Reference ID: ${report.id}`,
    `Created At: ${report.createdAt}`,
    `Incident Title: ${report.incidentTitle}`,
    `Category: ${report.classification}`,
    `Urgency Level: ${report.urgency} (Assessment Status: ${report.assessmentStatus})`,
    `User-Provided Location: ${report.locationProvided ?? 'Not specified'}`,
    `Language: ${report.language === 'hi' ? 'Hindi (hi)' : 'English (en)'}`,
    `AI Model: ${report.modelUsed}`,
    '',
    'SITUATION SUMMARY',
    '-----------------',
    report.situationSummary,
    '',
    'USER-REPORTED FACTS',
    '-------------------',
    ...report.reportedFacts.map((item) => `- ${item}`),
    '',
    'EVIDENCE OBSERVATIONS',
    '---------------------',
    ...report.observations.map((obs) => `- ${obs}`),
    '',
    'AI INFERENCES (NOT CONFIRMED FACTS)',
    '-----------------------------------',
    ...report.aiInferences.map((inf) => `- ${inf}`),
    '',
    'POTENTIAL RISKS',
    '---------------',
    ...report.potentialRisks.map((risk) => `- ${risk}`),
    '',
    'IMMEDIATE SAFETY PRECAUTIONS',
    '----------------------------',
    ...report.immediateSafetyPrecautions.map((item) => `- ${item}`),
    '',
    'RECOMMENDED PRIORITIZED ACTIONS',
    '-------------------------------',
    ...report.actionPlan.map((step, index) => `${index + 1}. ${step}`),
    '',
    'RELEVANT VERIFIED RESOURCES (CURATED INDIA DIRECTORY)',
    '-----------------------------------------------------',
    ...(report.matchedVerifiedResources.length > 0
      ? report.matchedVerifiedResources.map(
          (res) =>
            `- ${res.serviceName} (${res.category}) | Call: ${res.contactNumber} | Coverage: ${res.coverageArea} | Source: ${res.sourceUrl} (Verified: ${res.verificationDate})`,
        )
      : ['- Dial 112 (India Unified Emergency Number) for immediate Police, Fire, or Ambulance dispatch.']),
    '',
    'MISSING INFORMATION',
    '-------------------',
    ...report.missingInformation.map((item) => `? ${item}`),
    '',
    'UNVERIFIED CLAIMS & UNCERTAINTIES',
    '---------------------------------',
    ...report.uncertaintiesAndClaims.map((item) => `! ${item}`),
    '',
    'AI-GENERATED REPORT DISCLAIMER',
    '------------------------------',
    report.safetyNotice,
  ];

  return lines.join('\n');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadReportFile(
  report: EmergencyAnalysisResult,
  format: 'txt' | 'json' | 'pdf',
): Promise<void> {
  if (format === 'pdf') {
    const { generateReportPdfBlob } = await import('./pdfExport');
    const pdfBlob = generateReportPdfBlob(report);
    triggerBlobDownload(pdfBlob, `rescueai-report-${report.id}.pdf`);
    return;
  }

  const content =
    format === 'json' ? JSON.stringify(report, null, 2) : formatReportAsText(report);
  const mimeType = format === 'json' ? 'application/json' : 'text/plain;charset=utf-8';
  const blob = new Blob([content], { type: mimeType });
  triggerBlobDownload(blob, `rescueai-report-${report.id}.${format}`);
}

export async function shareOrCopyReport(
  report: EmergencyAnalysisResult,
): Promise<'shared' | 'copied'> {
  const text = formatReportAsText(report);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `RescueAI Brief: ${report.incidentTitle} (${report.urgency})`,
        text,
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }

  throw new Error('Sharing and clipboard access are unavailable in this browser.');
}
