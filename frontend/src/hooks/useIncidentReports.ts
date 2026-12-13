import { useCallback, useState } from 'react';
import type { EmergencyAnalysisResult, IncidentReportItem } from '../types/emergency';

/**
 * Holds AI-generated incident briefs in React memory for the active session only.
 * Never persists sensitive emergency information without explicit user action.
 */
export function useIncidentReports() {
  const [reports, setReports] = useState<IncidentReportItem[]>([]);

  const addReport = useCallback((result: EmergencyAnalysisResult) => {
    const item: IncidentReportItem = {
      id: result.id,
      title: result.incidentTitle,
      source: 'gemini-session',
      result,
    };
    setReports((prev) => [item, ...prev]);
  }, []);

  const deleteReport = useCallback((id: string) => {
    setReports((prev) => prev.filter((report) => report.id !== id));
  }, []);

  const clearAllReports = useCallback(() => {
    setReports([]);
  }, []);

  return {
    reports,
    addReport,
    deleteReport,
    clearAllReports,
  };
}
