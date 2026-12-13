import { Activity, FileText, Info, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { UrgencyBadge } from '../components/results/UrgencyBadge';
import type { IncidentReportItem } from '../types/emergency';
import type { AppRoute } from '../types/navigation';
import { formatDateTime } from '../utilities/formatters';

interface ReportsPageProps {
  reports: IncidentReportItem[];
  onDeleteReport: (id: string) => void;
  onClearAll: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function ReportsPage({
  reports,
  onDeleteReport,
  onClearAll,
  onNavigate,
}: ReportsPageProps) {
  const [selectedId, setSelectedId] = useState<string>(() => reports[0]?.id ?? '');

  const selectedReport =
    reports.find((report) => report.id === selectedId) ?? reports[0] ?? null;

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
            Incident Reports
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Structured Emergency Briefs
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Review, redact, export (PDF / JSON / Text), share, print, or delete emergency briefs
            generated during this session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {reports.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-red-50 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear Session Reports</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/analyze')}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>New Emergency Analysis</span>
          </button>
        </div>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-xs"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
        <p className="leading-relaxed">
          Reports are held strictly in active browser session memory by default and are never
          persisted to disk or external databases. You can delete individual briefs or redact
          sensitive details before exporting or sharing.
        </p>
      </div>

      {reports.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No Session Reports Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Analyze an emergency description, photo, or audio note to generate a structured Gemini
            incident brief in this session.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/analyze')}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>Go to Emergency Analysis</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <aside aria-label="Report list" className="space-y-3 xl:col-span-4">
            <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">
              Session Briefs ({reports.length})
            </h2>

            <ul className="space-y-2.5">
              {reports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                return (
                  <li
                    key={report.id}
                    className={`rounded-2xl border transition ${
                      isSelected
                        ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2 p-4">
                      <button
                        type="button"
                        onClick={() => setSelectedId(report.id)}
                        aria-current={isSelected ? 'true' : undefined}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isSelected ? 'text-red-300' : 'text-red-700'
                            }`}
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{report.result.classification}</span>
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-bold">{report.title}</p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <UrgencyBadge urgency={report.result.urgency} />
                          <span
                            className={`text-[11px] ${
                              isSelected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {formatDateTime(report.result.createdAt)}
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        aria-label={`Delete report ${report.title}`}
                        className={`inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg transition ${
                          isSelected
                            ? 'text-slate-300 hover:bg-slate-800 hover:text-red-300'
                            : 'text-slate-400 hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="xl:col-span-8">
            {selectedReport && (
              <AnalysisResultsView
                key={selectedReport.result.id}
                result={selectedReport.result}
                onOpenResources={() => onNavigate('/resources')}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
