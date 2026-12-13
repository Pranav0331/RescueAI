import { useCallback, useRef, useState } from 'react';
import { EmergencyInputForm } from '../components/dashboard/EmergencyInputForm';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { analyzeEmergency } from '../services/analyzeService';
import { ApiRequestError } from '../services/apiClient';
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

function formatAnalyzeError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.status === 503 || error.code === 'GEMINI_NOT_CONFIGURED') {
      return 'AI analysis is currently unavailable because GEMINI_API_KEY is not configured on the backend server. Contact official emergency services directly if urgent.';
    }
    if (error.status === 429 || error.code === 'AI_RATE_LIMITED' || error.code === 'RATE_LIMIT_EXCEEDED') {
      return 'Too many analysis requests or AI quota reached. Please wait briefly and retry, or contact emergency services directly.';
    }
    if (error.status === 504 || error.code === 'AI_TIMEOUT' || error.code === 'CLIENT_TIMEOUT') {
      return 'The Gemini AI request timed out. Please retry, or contact emergency services immediately if there is urgent danger.';
    }
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : 'Unable to complete emergency analysis. Please try again.';
}

export function AnalyzePage({
  initialCategoryHint,
  onReportGenerated,
  onNavigate,
}: AnalyzePageProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<EmergencyAnalysisResult | null>(null);

  const inFlightRef = useRef(false);
  const lastInputRef = useRef<EmergencyAnalysisInput | null>(null);
  const resultsHeadingRef = useRef<HTMLDivElement | null>(null);

  const executeAnalysis = useCallback(
    async (input: EmergencyAnalysisInput) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      lastInputRef.current = input;
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const result = await analyzeEmergency(input);
        setAnalysisResult(result);
        onReportGenerated(result);
        window.setTimeout(() => {
          resultsHeadingRef.current?.focus();
        }, 50);
      } catch (error) {
        setSubmitError(formatAnalyzeError(error));
      } finally {
        inFlightRef.current = false;
        setIsSubmitting(false);
      }
    },
    [onReportGenerated],
  );

  const handleRetry = useCallback(async () => {
    if (!lastInputRef.current) return;
    await executeAnalysis(lastInputRef.current);
  }, [executeAnalysis]);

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
          Submit English, Hindi, or mixed Hinglish emergency descriptions, scene photos, or voice
          recordings for structured Google Gemini triage analysis.
        </p>
      </div>

      <EmergencyInputForm
        initialCategoryHint={initialCategoryHint}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={executeAnalysis}
        onRetry={handleRetry}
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
            key={analysisResult.id}
            result={analysisResult}
            onOpenResources={() => onNavigate('/resources')}
          />
        </div>
      )}
    </div>
  );
}
