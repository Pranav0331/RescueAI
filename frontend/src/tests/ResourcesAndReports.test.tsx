import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReportsPage } from '../pages/ReportsPage';
import { ResourcesPage } from '../pages/ResourcesPage';
import type { IncidentReportItem } from '../types/emergency';

const SAMPLE_RESOURCES_RESPONSE = {
  source: 'curated-verified-india-directory',
  count: 2,
  resources: [
    {
      id: 'in-erss-112',
      serviceName: 'Emergency Response Support System (ERSS — Single Emergency Number)',
      category: 'Police',
      emergencyCategories: ['Road Accident', 'Flood'],
      coverageArea: 'Pan-India (36 States & Union Territories)',
      coverageScope: 'pan-india',
      contactNumber: '112',
      officialWebsite: 'https://112.gov.in/',
      sourceUrl: 'https://www.mha.gov.in/',
      verificationDate: '2026-12-13',
      availabilityNotes: '24x7 unified emergency dispatch.',
      limitations: 'Routing depends on local PSAP connectivity.',
    },
    {
      id: 'in-ems-108',
      serviceName: 'Emergency Medical & Ambulance Service (108 / 102)',
      category: 'Ambulance & Medical',
      emergencyCategories: ['Medical Emergency'],
      coverageArea: 'Pan-India (State NHM EMS Networks)',
      coverageScope: 'pan-india',
      contactNumber: '108',
      officialWebsite: 'https://nhm.gov.in/',
      sourceUrl: 'https://nhm.gov.in/',
      verificationDate: '2026-12-13',
      availabilityNotes: 'Toll-free ambulance dispatch.',
      limitations: 'Operational models vary by State.',
    },
  ],
};

import { clearResourceCache } from '../services/resourceService';

describe('ResourcesPage & ReportsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    clearResourceCache();
  });

  it('loads verified resources from /api/resources and renders official source links', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify(SAMPLE_RESOURCES_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    render(<ResourcesPage onNavigate={vi.fn()} />);

    await waitFor(() => {
      expect(
        screen.getByText('Emergency Response Support System (ERSS — Single Emergency Number)'),
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
    expect(screen.getByRole('link', { name: 'https://www.mha.gov.in/' })).toBeInTheDocument();
    expect(screen.getByText('External Map Search Notice:')).toBeInTheDocument();
  });

  it('allows deleting session reports on ReportsPage', () => {
    const onDelete = vi.fn();
    const onClear = vi.fn();
    const reports: IncidentReportItem[] = [
      {
        id: 'inc-abc1',
        title: 'Flood Brief',
        source: 'gemini-session',
        result: {
          id: 'inc-abc1',
          source: 'gemini',
          modelUsed: 'gemini-2.5-flash',
          createdAt: '2026-12-13T06:30:00.000Z',
          language: 'hi',
          locationProvided: 'नहर गली',
          modalitiesUsed: { hasText: true, imageCount: 0, hasAudio: false },
          incidentTitle: 'जलभराव सूचना',
          classification: 'Flood',
          urgency: 'High',
          assessmentStatus: 'Complete',
          situationSummary: 'तेज बारिश से जलभराव।',
          reportedFacts: ['घुटने तक पानी'],
          observations: ['कोई फोटो संलग्न नहीं'],
          aiInferences: ['बिजली जोखिम संभव'],
          potentialRisks: ['करंट का खतरा'],
          immediateSafetyPrecautions: ['बिजली के खंभों से दूर रहें'],
          actionPlan: ['112 पर कॉल करें'],
          recommendedServiceTypes: [
            { serviceType: 'Disaster Control', reason: 'Flood evacuation', priority: 'Immediate' },
          ],
          missingInformation: ['सही मंजिल'],
          uncertaintiesAndClaims: ['जल स्तर अनुमानित'],
          structuredReport: {
            incidentTitle: 'जलभराव सूचना',
            category: 'Flood',
            urgency: 'High',
            locationSummary: 'नहर गली',
            executiveSummary: 'जलभराव रिपोर्ट',
            keyFactsReported: ['घुटने तक पानी'],
            aiInferences: ['बिजली जोखिम'],
            immediateActions: ['112 पर कॉल करें'],
            recommendedServices: ['Disaster Control'],
          },
          matchedVerifiedResources: [],
          safetyNotice: 'केवल सूचनात्मक सहायता।',
        },
      },
    ];

    render(
      <ReportsPage
        reports={reports}
        onDeleteReport={onDelete}
        onClearAll={onClear}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByText('जलभराव सूचना')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Delete report Flood Brief/i }));
    expect(onDelete).toHaveBeenCalledWith('inc-abc1');
  });

  it('resets action checklist completion state when switching reports', () => {
    const reportA: IncidentReportItem = {
      id: 'inc-a',
      title: 'Report A',
      source: 'gemini-session',
      result: {
        id: 'inc-a',
        source: 'gemini',
        modelUsed: 'gemini-2.5-flash',
        createdAt: '2026-12-13T06:30:00.000Z',
        language: 'en',
        locationProvided: 'Location A',
        modalitiesUsed: { hasText: true, imageCount: 0, hasAudio: false },
        incidentTitle: 'Incident A',
        classification: 'Flood',
        urgency: 'High',
        assessmentStatus: 'Complete',
        situationSummary: 'Summary A',
        reportedFacts: ['Fact A'],
        observations: ['Observation A'],
        aiInferences: ['Inference A'],
        potentialRisks: ['Risk A'],
        immediateSafetyPrecautions: ['Precaution A'],
        actionPlan: ['Step A1', 'Step A2'],
        recommendedServiceTypes: [
          { serviceType: 'Rescue', reason: 'Help A', priority: 'Immediate' },
        ],
        missingInformation: ['Missing A'],
        uncertaintiesAndClaims: ['Uncertainty A'],
        structuredReport: {
          incidentTitle: 'Incident A',
          category: 'Flood',
          urgency: 'High',
          locationSummary: 'Location A',
          executiveSummary: 'Exec A',
          keyFactsReported: ['Fact A'],
          aiInferences: ['Inference A'],
          immediateActions: ['Step A1'],
          recommendedServices: ['Rescue'],
        },
        matchedVerifiedResources: [],
        safetyNotice: 'Notice A',
      },
    };

    const reportB: IncidentReportItem = {
      ...reportA,
      id: 'inc-b',
      title: 'Report B',
      result: {
        ...reportA.result,
        id: 'inc-b',
        incidentTitle: 'Incident B',
        actionPlan: ['Step B1', 'Step B2'],
      },
    };

    render(
      <ReportsPage
        reports={[reportA, reportB]}
        onDeleteReport={vi.fn()}
        onClearAll={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: /#1 Step A1/i }));
    expect(screen.getByText('1 / 2 completed')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Flood\s+Report B/i }));
    expect(screen.getByText('Incident B')).toBeInTheDocument();
    expect(screen.getByText('0 / 2 completed')).toBeInTheDocument();
  });
});
