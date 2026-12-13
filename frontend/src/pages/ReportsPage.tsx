import { Activity, FileText, Info } from 'lucide-react';
import { useState } from 'react';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { UrgencyBadge } from '../components/results/UrgencyBadge';
import type { IncidentReportItem } from '../types/emergency';
import type { AppRoute } from '../types/navigation';
import { formatDateTime } from '../utilities/formatters';

interface ReportsPageProps {
  reports: IncidentReportItem[];
  onNavigate: (route: AppRoute) => void;
}

export function ReportsPage({ reports, onNavigate }: ReportsPageProps) {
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
            Inspect generated briefs from this browser session alongside clearly labeled sample
            demonstration reports, and export formatted summaries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/analyze')}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 sm:self-auto"
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          <span>New Emergency Analysis</span>
        </button>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-xs"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
        <p className="leading-relaxed">
          Session reports are held locally in browser session storage for demonstration review.
          Persistent database storage and shareable public report links await Phase 3 backend
          integration.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside aria-label="Report list" className="space-y-3 xl:col-span-4">
          <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">
            Available Briefs ({reports.length})
          </h2>

          <ul className="space-y-2.5">
            {reports.map((report) => {
              const isSelected = selectedReport?.id === report.id;
              return (
                <li key={report.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(report.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                    }`}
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
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          isSelected
                            ? 'bg-slate-800 text-slate-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {report.source === 'demo-sample' ? 'Demo Sample' : 'Session Brief'}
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
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="xl:col-span-8">
          {selectedReport && (
            <AnalysisResultsView
              result={selectedReport.result}
              onOpenResources={() => onNavigate('/resources')}
            />
          )}
        </div>
      </div>
    </div>
  );
}
