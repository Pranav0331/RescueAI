import { Check, Copy, Download, FileText, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { EmergencyAnalysisResult } from '../../types/emergency';
import {
  downloadReportFile,
  formatReportAsText,
  shareOrCopyReport,
} from '../../utilities/reportExport';

interface ReportPreviewCardProps {
  report: EmergencyAnalysisResult;
}

export function ReportPreviewCard({ report }: ReportPreviewCardProps) {
  const [previewFormat, setPreviewFormat] = useState<'text' | 'json'>('text');
  const [feedback, setFeedback] = useState<string | null>(null);

  const previewContent =
    previewFormat === 'json'
      ? JSON.stringify(report, null, 2)
      : formatReportAsText(report);

  const handleShare = async () => {
    try {
      const outcome = await shareOrCopyReport(report);
      setFeedback(
        outcome === 'shared'
          ? 'Report shared via browser share sheet.'
          : 'Report copied to clipboard.',
      );
      window.setTimeout(() => setFeedback(null), 3500);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      setFeedback(error instanceof Error ? error.message : 'Unable to share report.');
    }
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(previewContent);
        setFeedback(`Copied ${previewFormat.toUpperCase()} report to clipboard.`);
        window.setTimeout(() => setFeedback(null), 3500);
      } else {
        setFeedback('Clipboard access is unavailable in this browser.');
      }
    } catch {
      setFeedback('Could not copy report to clipboard.');
    }
  };

  return (
    <section
      aria-labelledby="report-preview-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-slate-700" aria-hidden="true" />
          <div>
            <h3 id="report-preview-heading" className="text-base font-bold text-slate-900">
              Structured Emergency Report Preview
            </h3>
            <p className="text-xs text-slate-500">
              Export or share this formatted demonstration brief for coordination.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadReportFile(report, 'txt')}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .TXT</span>
          </button>

          <button
            type="button"
            onClick={() => downloadReportFile(report, 'json')}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .JSON</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#0B1528] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPreviewFormat('text')}
            aria-pressed={previewFormat === 'text'}
            className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold transition ${
              previewFormat === 'text'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Plain Text Brief
          </button>
          <button
            type="button"
            onClick={() => setPreviewFormat('json')}
            aria-pressed={previewFormat === 'json'}
            className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold transition ${
              previewFormat === 'json'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            JSON Payload
          </button>
        </div>

        <div aria-live="polite" className="text-xs font-medium text-emerald-700">
          {feedback && (
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{feedback}</span>
            </span>
          )}
        </div>
      </div>

      <pre
        tabIndex={0}
        role="region"
        aria-label="Formatted emergency report content"
        className="mt-4 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100"
      >
        <code>{previewContent}</code>
      </pre>
    </section>
  );
}
