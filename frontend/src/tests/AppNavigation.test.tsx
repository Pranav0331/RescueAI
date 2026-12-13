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
        { timeout: 4000 },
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
    },
    15000,
  );
});
