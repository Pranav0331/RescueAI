import { useCallback, useEffect, useState } from 'react';
import { getInitialDemoReports } from '../services/demoAnalysisService';
import type { EmergencyAnalysisResult, IncidentReportItem } from '../types/emergency';

const STORAGE_KEY = 'rescueai_session_reports_v1';

function loadSessionReports(): IncidentReportItem[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialDemoReports();
    const parsed = JSON.parse(raw) as IncidentReportItem[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage unavailability
  }
  return getInitialDemoReports();
}

export function useIncidentReports() {
  const [reports, setReports] = useState<IncidentReportItem[]>(loadSessionReports);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage quota errors
    }
  }, [reports]);

  const addReport = useCallback((result: EmergencyAnalysisResult) => {
    const item: IncidentReportItem = {
      id: result.id,
      title: `Session Brief: ${result.classification} (${result.urgency})`,
      source: 'session-demo',
      result,
    };
    setReports((prev) => [item, ...prev]);
  }, []);

  return {
    reports,
    addReport,
  };
}
