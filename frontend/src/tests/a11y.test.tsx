import { render, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AboutPage } from '../pages/AboutPage';
import { AnalyzePage } from '../pages/AnalyzePage';
import { LandingPage } from '../pages/LandingPage';
import { ReportsPage } from '../pages/ReportsPage';
import { ResourcesPage } from '../pages/ResourcesPage';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { clearResourceCache } from '../services/resourceService';
import type { EmergencyAnalysisResult, IncidentReportItem } from '../types/emergency';

const SAMPLE_RESULT: EmergencyAnalysisResult = {
  id: 'inc-a11y1',
  source: 'gemini',
  modelUsed: 'gemini-2.5-flash',
  createdAt: '2026-12-13T09:00:00.000Z',
  language: 'en',
  locationProvided: 'NH-48 Ring Road Flyover Exit',
  modalitiesUsed: { hasText: true, imageCount: 0, hasAudio: false },
  incidentTitle: 'Two-Vehicle Collision Near Flyover Exit',
  classification: 'Road Accident',
  urgency: 'High',
  assessmentStatus: 'Complete',
  situationSummary: 'Two cars collided near the flyover exit with traffic buildup.',
  reportedFacts: ['Two vehicles collided near eastbound flyover exit.'],
  observations: ['No image or audio evidence supplied; text only.'],
  aiInferences: ['AI inference: Secondary traffic hazard possible.'],
  potentialRisks: ['Secondary rear-end collision risk.'],
  immediateSafetyPrecautions: ['Move uninjured occupants behind roadside barriers.'],
  actionPlan: ['Call 112 immediately.', 'Wait at a safe distance off the roadway.'],
  recommendedServiceTypes: [
    { serviceType: 'Ambulance / EMS', reason: 'Assess injury', priority: 'Immediate' },
  ],
  missingInformation: ['Exact number of injured occupants.'],
  uncertaintiesAndClaims: ['Engine smoke cause unverified.'],
  structuredReport: {
    incidentTitle: 'Two-Vehicle Collision Near Flyover Exit',
    category: 'Road Accident',
    urgency: 'High',
    locationSummary: 'NH-48 Ring Road Flyover Exit',
    executiveSummary: 'Two-car collision requiring traffic and medical dispatch.',
    keyFactsReported: ['Two vehicles collided'],
    aiInferences: ['High secondary collision risk'],
    immediateActions: ['Call 112 immediately'],
    recommendedServices: ['Ambulance / EMS'],
  },
  matchedVerifiedResources: [
    {
      id: 'in-erss-112',
      serviceName: 'Emergency Response Support System (ERSS)',
      category: 'Police',
      emergencyCategories: ['Road Accident'],
      coverageArea: 'Pan-India',
      coverageScope: 'pan-india',
      contactNumber: '112',
      officialWebsite: 'https://112.gov.in/',
      sourceUrl: 'https://www.mha.gov.in/',
      verificationDate: '2026-12-13',
      availabilityNotes: '24x7 unified emergency dispatch.',
      limitations: 'Cellular dependent.',
    },
  ],
  safetyNotice: 'Safety Notice: Informational triage only. Call 112 immediately in danger.',
};

async function runAxeWcag22AA(container: HTMLElement) {
  const results = await axe.run(container, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    },
    rules: {
      // JSDOM does not render full CSS layout metrics for canvas color contrast calculation
      'color-contrast': { enabled: false },
    },
  });
  return results.violations;
}

describe('WCAG 2.2 AA Automated Accessibility Audit (axe-core)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    clearResourceCache();
  });

  it('has zero WCAG 2.2 AA violations on LandingPage and AboutPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'RescueAI API',
            version: '0.1.0',
            environment: 'test',
            timestamp: '2026-12-13T09:00:00.000Z',
            uptimeSeconds: 10,
            geminiConfigured: true,
            geminiModel: 'gemini-2.5-flash',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const landing = render(
      <main>
        <LandingPage onNavigate={vi.fn()} />
      </main>,
    );
    await waitFor(() => expect(landing.getByText('Backend connected')).toBeInTheDocument());
    expect(await runAxeWcag22AA(landing.container)).toEqual([]);

    const about = render(
      <main>
        <AboutPage onNavigate={vi.fn()} />
      </main>,
    );
    expect(await runAxeWcag22AA(about.container)).toEqual([]);
  });

  it('has zero WCAG 2.2 AA violations on AnalyzePage and AnalysisResultsView', async () => {
    const analyze = render(
      <main>
        <AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />
      </main>,
    );
    expect(await runAxeWcag22AA(analyze.container)).toEqual([]);

    const results = render(
      <main>
        <AnalysisResultsView result={SAMPLE_RESULT} onOpenResources={vi.fn()} />
      </main>,
    );
    expect(await runAxeWcag22AA(results.container)).toEqual([]);
  });

  it('has zero WCAG 2.2 AA violations on ResourcesPage and ReportsPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          source: 'curated-verified-india-directory',
          count: 1,
          resources: SAMPLE_RESULT.matchedVerifiedResources,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const resources = render(
      <main>
        <ResourcesPage onNavigate={vi.fn()} />
      </main>,
    );
    await waitFor(() =>
      expect(resources.getByText('Emergency Response Support System (ERSS)')).toBeInTheDocument(),
    );
    expect(await runAxeWcag22AA(resources.container)).toEqual([]);

    const reportsList: IncidentReportItem[] = [
      { id: SAMPLE_RESULT.id, title: SAMPLE_RESULT.incidentTitle, source: 'gemini-session', result: SAMPLE_RESULT },
    ];
    const reports = render(
      <main>
        <ReportsPage
          reports={reportsList}
          onDeleteReport={vi.fn()}
          onClearAll={vi.fn()}
          onNavigate={vi.fn()}
        />
      </main>,
    );
    expect(await runAxeWcag22AA(reports.container)).toEqual([]);
  });
});
