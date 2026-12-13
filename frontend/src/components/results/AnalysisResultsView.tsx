import {
  AlertTriangle,
  CheckSquare,
  Cpu,
  Eye,
  FileCheck2,
  HelpCircle,
  Info,
  LifeBuoy,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { EmergencyAnalysisResult } from '../../types/emergency';
import { formatDateTime } from '../../utilities/formatters';
import { EmergencyQuickBar } from '../EmergencyQuickBar';
import { EvidenceListCard } from './EvidenceListCard';
import { NearbyMapsCard } from './NearbyMapsCard';
import { ReportPreviewCard } from './ReportPreviewCard';
import { UrgencyBadge } from './UrgencyBadge';
import { VerifiedResourceCard } from './VerifiedResourceCard';

interface AnalysisResultsViewProps {
  result: EmergencyAnalysisResult;
  onOpenResources?: () => void;
}

export function AnalysisResultsView({
  result,
  onOpenResources,
}: AnalysisResultsViewProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const completedCount = result.actionPlan.filter((_, idx) => Boolean(completedSteps[idx])).length;

  return (
    <div className="space-y-6">
      {/* Top Safety-Critical Header & Immediate Contacts */}
      <EmergencyQuickBar compact />

      {result.assessmentStatus === 'Assessment Incomplete' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
          <div>
            <p className="font-bold">
              Assessment Incomplete — Additional Details Required
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
              The submitted information was too brief or ambiguous for a definitive severity rating.
              RescueAI will not assume Low urgency when critical facts are missing. Review the
              clarifying questions below, or call <strong>112</strong> directly if anyone may be in
              danger.
            </p>
          </div>
        </div>
      )}

      {/* AI Triage Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-slate-300 bg-slate-100 p-4 text-sm text-slate-900"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" aria-hidden="true" />
        <div>
          <p className="font-bold">AI-Assisted Triage Brief · Model: {result.modelUsed}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{result.safetyNotice}</p>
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

            <h3
              id="situation-summary-heading"
              lang={result.language}
              className="text-xl font-bold text-slate-900"
            >
              {result.incidentTitle}
            </h3>
          </div>

          <div className="text-right text-xs text-slate-600">
            <p className="font-mono">Ref: {result.id}</p>
            <p className="mt-0.5">{formatDateTime(result.createdAt)}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            Situation Summary
          </p>
          <p
            lang={result.language}
            className="text-sm leading-relaxed text-slate-800 sm:text-base"
          >
            {result.situationSummary}
          </p>
        </div>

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
            {result.modalitiesUsed.hasAudio ? 'Audio' : 'No audio'}
          </span>
        </div>
      </section>

      {/* Interactive Prioritized Action Checklist + Immediate Precautions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="action-plan-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="h-5 w-5 text-red-700" aria-hidden="true" />
              <h3 id="action-plan-heading" className="text-base font-bold text-slate-900">
                Prioritized Action Checklist
              </h3>
            </div>
            <span
              aria-live="polite"
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums"
            >
              {completedCount} / {result.actionPlan.length} completed
            </span>
          </div>

          <ol lang={result.language} className="mt-4 space-y-2.5">
            {result.actionPlan.map((step, index) => {
              const isChecked = Boolean(completedSteps[index]);
              return (
                <li key={index}>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                      isChecked
                        ? 'border-emerald-200 bg-emerald-50/70 text-slate-600 line-through'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleStep(index)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-700"
                    />
                    <span className="flex-1">
                      <span className="mr-1.5 font-bold no-underline">#{index + 1}</span>
                      {step}
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </section>

        <section
          aria-labelledby="safety-precautions-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 id="safety-precautions-heading" className="text-base font-bold text-slate-900">
              Immediate Safety Precautions
            </h3>
          </div>
          <ul lang={result.language} className="mt-4 space-y-2.5">
            {result.immediateSafetyPrecautions.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-sm text-slate-800"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Matched Verified Emergency Resources (Curated India Directory) */}
      <section
        aria-labelledby="matched-verified-resources-heading"
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-100/70 p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <LifeBuoy className="h-5 w-5 text-red-700" aria-hidden="true" />
            <div>
              <h3
                id="matched-verified-resources-heading"
                className="text-base font-bold text-slate-900"
              >
                Verified India Emergency Resources (Curated Directory)
              </h3>
              <p className="text-xs text-slate-600">
                Matched from RescueAI&apos;s curated official dataset—separate from AI-generated text.
              </p>
            </div>
          </div>

          {onOpenResources && (
            <button
              type="button"
              onClick={onOpenResources}
              className="no-print inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Browse Full Directory
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {result.matchedVerifiedResources.map((resource) => (
            <VerifiedResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>

      {/* Location-Based Google Maps Search Links */}
      <NearbyMapsCard locationText={result.locationProvided} />

      {/* Epistemic Separation: User-Reported Facts vs Evidence Observations vs AI Inferences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <EvidenceListCard
          headingId="reported-facts-heading"
          title="User-Reported Facts"
          items={result.reportedFacts}
          language={result.language}
          icon={FileCheck2}
          variant="neutral"
        />
        <EvidenceListCard
          headingId="evidence-observations-heading"
          title="Evidence Observations"
          items={result.observations}
          language={result.language}
          icon={Eye}
          variant="neutral"
        />
        <EvidenceListCard
          headingId="ai-inferences-heading"
          title="AI Inferences (Not Confirmed Facts)"
          items={result.aiInferences}
          language={result.language}
          icon={Cpu}
          variant="inference"
        />
      </div>

      {/* Potential Risks + Missing Info Questions + Uncertainties */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <EvidenceListCard
          headingId="potential-risks-heading"
          title="Potential Risks"
          items={result.potentialRisks}
          language={result.language}
          icon={AlertTriangle}
          variant="risk"
        />
        <EvidenceListCard
          headingId="missing-info-heading"
          title="Missing Information Questions"
          items={result.missingInformation}
          language={result.language}
          icon={HelpCircle}
          variant="warning"
        />
        <EvidenceListCard
          headingId="uncertainties-heading"
          title="Unverified Claims & Uncertainties"
          items={result.uncertaintiesAndClaims}
          language={result.language}
          icon={AlertTriangle}
          variant="warning"
        />
      </div>

      {/* Smart Incident Report & Export */}
      <ReportPreviewCard report={result} />
    </div>
  );
}
