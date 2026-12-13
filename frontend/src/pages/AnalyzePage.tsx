import { useRef, useState } from 'react';
import { EmergencyInputForm } from '../components/dashboard/EmergencyInputForm';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { runDemoEmergencyAnalysis } from '../services/demoAnalysisService';
import type {
  EmergencyAnalysisInput,
  EmergencyAnalysisResult,
  EmergencyCategory,
} from '../types/emergency';
import type { AppRoute } from '../types/navigation';

interface AnalyzePageProps {
  initialCategoryHint?: EmergencyCategory;
  onReportGenerated: (result: EmergencyAnalysisResult) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AnalyzePage({
  initialCategoryHint,
  onReportGenerated,
  onNavigate,
}: AnalyzePageProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<EmergencyAnalysisResult | null>(null);
  const resultsHeadingRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = async (input: EmergencyAnalysisInput) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await runDemoEmergencyAnalysis(input);
      setAnalysisResult(result);
      onReportGenerated(result);
      window.setTimeout(() => {
        resultsHeadingRef.current?.focus();
      }, 50);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Failed to prepare demonstration analysis.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
          Emergency Analysis Dashboard
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Analyze an Emergency Situation
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Enter incident details in English or Hindi, attach scene photos, or capture a voice note
          to generate a structured demonstration triage brief.
        </p>
      </div>

      <EmergencyInputForm
        initialCategoryHint={initialCategoryHint}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={handleSubmit}
      />

      {analysisResult && (
        <div
          ref={resultsHeadingRef}
          tabIndex={-1}
          className="space-y-4 border-t border-slate-200 pt-8 outline-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              Analysis Results
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/reports')}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              View in Incident Reports →
            </button>
          </div>

          <AnalysisResultsView
            result={analysisResult}
            onOpenResources={() => onNavigate('/resources')}
          />
        </div>
      )}
    </div>
  );
}
