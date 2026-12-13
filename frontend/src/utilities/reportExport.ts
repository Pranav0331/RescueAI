import type { EmergencyAnalysisResult } from '../types/emergency';

export function formatReportAsText(report: EmergencyAnalysisResult): string {
  const lines: string[] = [
    'RESCUEAI EMERGENCY BRIEF (PHASE 2 DEMONSTRATION PREVIEW)',
    '====================================================================',
    `Notice: Generated with demonstration rules. Live Gemini AI integration is pending Phase 3.`,
    `Report ID: ${report.id}`,
    `Generated: ${report.createdAt}`,
    `Classification: ${report.classification}`,
    `Urgency Level: ${report.urgency}`,
    `Language: ${report.language === 'hi' ? 'Hindi (hi)' : 'English (en)'}`,
    `Location Provided: ${report.locationProvided ?? 'Not specified'}`,
    '',
    'SITUATION SUMMARY',
    '-----------------',
    report.situationSummary,
    '',
    'POTENTIAL RISKS',
    '---------------',
    ...report.potentialRisks.map((risk) => `- ${risk}`),
    '',
    'STEP-BY-STEP ACTION PLAN',
    '------------------------',
    ...report.actionPlan.map((step, index) => `${index + 1}. ${step}`),
    '',
    'MISSING INFORMATION & UNCERTAINTY WARNINGS',
    '------------------------------------------',
    ...report.uncertaintyWarnings.map((warning) => `! ${warning}`),
    '',
    'RECOMMENDED RESOURCE GUIDANCE (LIVE DIRECTORY PENDING PHASE 3)',
    '--------------------------------------------------------------',
    ...report.recommendedResources.map(
      (resource) => `- ${resource.title} (${resource.category}): ${resource.guidance}`,
    ),
    '',
    'SAFETY DISCLAIMER: RescueAI is an informational triage aid and does not replace official emergency dispatch.',
  ];

  return lines.join('\n');
}

export function downloadReportFile(
  report: EmergencyAnalysisResult,
  format: 'txt' | 'json',
): void {
  const content =
    format === 'json' ? JSON.stringify(report, null, 2) : formatReportAsText(report);
  const mimeType = format === 'json' ? 'application/json' : 'text/plain;charset=utf-8';
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `rescueai-report-${report.id}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export async function shareOrCopyReport(
  report: EmergencyAnalysisResult,
): Promise<'shared' | 'copied'> {
  const text = formatReportAsText(report);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `RescueAI Brief: ${report.classification} (${report.urgency})`,
        text,
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
      // Fall back to clipboard copy when Web Share is rejected or unsupported for text
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }

  throw new Error('Sharing and clipboard access are unavailable in this browser.');
}
