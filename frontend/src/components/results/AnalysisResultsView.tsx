import {
  AlertTriangle,
  CheckSquare,
  HelpCircle,
  Info,
  LifeBuoy,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import type { EmergencyAnalysisResult } from '../../types/emergency';
import { formatDateTime } from '../../utilities/formatters';
import { ReportPreviewCard } from './ReportPreviewCard';
import { UrgencyBadge } from './UrgencyBadge';

interface AnalysisResultsViewProps {
  result: EmergencyAnalysisResult;
  onOpenResources?: () => void;
}

export function AnalysisResultsView({
  result,
  onOpenResources,
}: AnalysisResultsViewProps) {
  return (
    <div className="space-y-6" aria-live="polite">
      {/* Explicit Demonstration Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-bold">Demonstration Analysis Output (Phase 2 UI Preview)</p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
            This structured brief is generated from local demonstration templates so you can test
            triage layout, exports, and accessibility. Live Google Gemini API reasoning and verified
            responder matching will be connected in Phase 3.
          </p>
        </div>
      </div>

      {/* Classification + Urgency + Situation Summary */}
      <section
        aria-labelledby="situation-summary-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1528] px-3 py-1 text-xs font-semibold text-white">
                <ShieldAlert className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                <span>{result.classification}</span>
              </span>
              <UrgencyBadge urgency={result.urgency} />
            </div>

            <h3 id="situation-summary-heading" className="text-xl font-bold text-slate-900">
              Situation Summary
            </h3>
          </div>

          <div className="text-right text-xs text-slate-500">
            <p className="font-mono">ID: {result.id}</p>
            <p className="mt-0.5">{formatDateTime(result.createdAt)}</p>
          </div>
        </div>

        <p
          lang={result.language}
          className="mt-4 text-sm leading-relaxed text-slate-800 sm:text-base"
        >
          {result.situationSummary}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{result.locationProvided ?? 'Location not provided'}</span>
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            Language: {result.language === 'hi' ? 'Hindi (हिन्दी)' : 'English'}
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            Inputs: {result.modalitiesUsed.hasText ? 'Text' : 'No text'} ·{' '}
            {result.modalitiesUsed.imageCount} image(s) ·{' '}
            {result.modalitiesUsed.hasAudio ? 'Voice note' : 'No audio'}
          </span>
        </div>
      </section>

      {/* Potential Risks + Step-by-Step Action Plan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="potential-risks-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-red-600" aria-hidden="true" />
            <h3 id="potential-risks-heading" className="text-base font-bold text-slate-900">
              Potential Risks &amp; Escalation Hazards
            </h3>
          </div>
          <ul lang={result.language} className="mt-4 space-y-3">
            {result.potentialRisks.map((risk, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/50 p-3 text-sm text-slate-800"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" aria-hidden="true" />
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="action-plan-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <CheckSquare className="h-5 w-5 text-[#0B1528]" aria-hidden="true" />
            <h3 id="action-plan-heading" className="text-base font-bold text-slate-900">
              Step-by-Step Action Plan
            </h3>
          </div>
          <ol lang={result.language} className="mt-4 space-y-3">
            {result.actionPlan.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1528] text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Missing Info & Uncertainty Warnings */}
      <section
        aria-labelledby="uncertainty-warnings-heading"
        className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6"
      >
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-amber-800" aria-hidden="true" />
          <h3 id="uncertainty-warnings-heading" className="text-base font-bold text-amber-950">
            Missing Information &amp; Uncertainty Warnings
          </h3>
        </div>
        <ul lang={result.language} className="mt-3 space-y-2 text-sm text-amber-950">
          {result.uncertaintyWarnings.map((warning, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-700" aria-hidden="true" />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Recommended Resources (No fabricated contacts/NGOs/badges) */}
      <section
        aria-labelledby="recommended-resources-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <LifeBuoy className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <div>
              <h3
                id="recommended-resources-heading"
                className="text-base font-bold text-slate-900"
              >
                Recommended Verified Resource Types
              </h3>
              <p className="text-xs text-slate-500">
                Live verified contact directory awaits Phase 3 backend integration.
              </p>
            </div>
          </div>

          {onOpenResources && (
            <button
              type="button"
              onClick={onOpenResources}
              className="inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Open Resources Guide
            </button>
          )}
        </div>

        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {result.recommendedResources.map((resource) => (
            <li
              key={resource.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-red-700">{resource.category}</span>
                <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {resource.integrationStatus}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{resource.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{resource.guidance}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Structured Report Preview + Download/Share */}
      <ReportPreviewCard report={result} />
    </div>
  );
}
