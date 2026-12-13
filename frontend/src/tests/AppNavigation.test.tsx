import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

import { clearResourceCache } from '../services/resourceService';

describe('App navigation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    clearResourceCache();
    window.history.pushState({}, '', '/');
  });

  it(
    'navigates cleanly across Overview, Analyze, Resources, Reports, and About',
    async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/resources')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              source: 'curated-verified-india-directory',
              count: 0,
              resources: [],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.resolve(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'RescueAI API',
            version: '0.1.0',
            environment: 'test',
            timestamp: '2026-12-13T04:00:00.000Z',
            uptimeSeconds: 10,
            geminiConfigured: true,
            geminiModel: 'gemini-2.5-flash',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    });

    render(<App />);

    expect(await screen.findByText('Backend connected')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Turning Information Into Life-Saving Action\./i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^Resources$/i }));
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /Official Emergency Contacts & Nearby Facility Search/i,
        },
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /^Reports$/i })[0]);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Structured Emergency Briefs/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /^About$/i })[0]);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Architecture, Safety Principles & Roadmap/i,
      }),
    ).toBeInTheDocument();
    await screen.findAllByText('Backend connected');

    fireEvent.click(screen.getAllByRole('link', { name: /^Analyze$/i })[0]);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Analyze an Emergency Situation/i,
      }),
    ).toBeInTheDocument();

    // Header brand logo, header CTA, and footer links
    fireEvent.click(screen.getByRole('link', { name: /RescueAI Intelligent Emergency Response/i }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Turning Information Into Life-Saving Action\./i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Analyze Emergency/i }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Analyze an Emergency Situation/i,
      }),
    ).toBeInTheDocument();

    const footer = screen.getByRole('contentinfo');
    fireEvent.click(footer.querySelector('a[href="/resources"]')!);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Official Emergency Contacts & Nearby Facility Search/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(footer.querySelector('a[href="/reports"]')!);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Structured Emergency Briefs/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(footer.querySelector('a[href="/about"]')!);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Architecture, Safety Principles & Roadmap/i,
      }),
    ).toBeInTheDocument();

    // Generate a report via /analyze, inspect it in /reports, then delete & clear through App state
    fireEvent.click(screen.getAllByRole('link', { name: /^Analyze$/i })[0]);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Analyze an Emergency Situation/i,
      }),
    ).toBeInTheDocument();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'inc-nav-1',
          source: 'gemini',
          modelUsed: 'gemini-2.5-flash',
          createdAt: '2026-12-13T10:15:00.000Z',
          language: 'en',
          locationProvided: 'Canal Lane',
          modalitiesUsed: { hasText: true, imageCount: 0, hasAudio: false },
          incidentTitle: 'App State Flood Report',
          classification: 'Flood',
          urgency: 'High',
          assessmentStatus: 'Complete',
          situationSummary: 'Rising water reported near Canal Lane.',
          reportedFacts: ['Rising water reported'],
          observations: ['Text input provided'],
          aiInferences: ['AI inference: Flood hazard'],
          potentialRisks: ['Water damage'],
          immediateSafetyPrecautions: ['Move uphill'],
          actionPlan: ['Call 112'],
          recommendedServiceTypes: [{ serviceType: 'NDRF', reason: 'Flood', priority: 'Immediate' }],
          missingInformation: ['Exact depth'],
          uncertaintiesAndClaims: ['Needs confirmation'],
          structuredReport: {
            incidentTitle: 'App State Flood Report',
            category: 'Flood',
            urgency: 'High',
            locationSummary: 'Canal Lane',
            executiveSummary: 'Rising water reported near Canal Lane.',
            keyFactsReported: ['Rising water reported'],
            aiInferences: ['AI inference: Flood hazard'],
            immediateActions: ['Call 112'],
            recommendedServices: ['NDRF'],
            disclaimer: 'AI-assisted summary.',
          },
          matchedVerifiedResources: [],
          safetyNotice: 'Call 112 in emergencies.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    expect(
      await screen.findByRole('heading', { name: /App State Flood Report/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /View in Incident Reports/i }));
    expect(
      await screen.findByRole('heading', { level: 1, name: /Structured Emergency Briefs/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Delete report App State Flood Report/i }));
  },
  20000,
  );
});
