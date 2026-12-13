import {
  Check,
  Copy,
  Download,
  EyeOff,
  FileText,
  Printer,
  Share2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { EmergencyAnalysisResult } from '../../types/emergency';
import { buildRedactedReport } from '../../utilities/redaction';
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
  const [redactSensitive, setRedactSensitive] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const activeReport = useMemo(
    () => (redactSensitive ? buildRedactedReport(report) : report),
    [redactSensitive, report],
  );

  const previewContent =
    previewFormat === 'json'
      ? JSON.stringify(activeReport, null, 2)
      : formatReportAsText(activeReport);

  const showFeedback = (msg: string) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(msg);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, 3500);
  };

  const handleShare = async () => {
    try {
      const outcome = await shareOrCopyReport(activeReport);
      showFeedback(
        outcome === 'shared'
          ? 'Report shared via browser share sheet.'
          : 'Report copied to clipboard.',
      );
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
        showFeedback(`Copied ${previewFormat.toUpperCase()} report to clipboard.`);
      } else {
        setFeedback('Clipboard access is unavailable in this browser.');
      }
    } catch {
      setFeedback('Could not copy report to clipboard.');
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <section
      aria-labelledby="report-preview-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-slate-700" aria-hidden="true" />
          <div>
            <h3 id="report-preview-heading" className="text-base font-bold text-slate-900">
              Smart Incident Report &amp; Export
            </h3>
            <p className="text-xs text-slate-600">
              Download as Hindi-capable PDF or JSON, copy, share, print, or redact sensitive details first.
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void downloadReportFile(activeReport, 'pdf')}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() => void downloadReportFile(activeReport, 'json')}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download JSON</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Text</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#0B1528] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Redaction + Preview Format Controls */}
      <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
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

          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={redactSensitive}
              onChange={(event) => setRedactSensitive(event.target.checked)}
              className="h-4 w-4 accent-red-600"
            />
            <EyeOff className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            <span>Redact sensitive details before export/share</span>
          </label>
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
        role="region"
        lang={activeReport.language}
        aria-label="Formatted emergency report content"
        className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100"
      >
        <code>{previewContent}</code>
      </pre>
    </section>
  );
}
