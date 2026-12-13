import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LandingPage } from '../pages/LandingPage';

describe('LandingPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders RescueAI headline, categories, 3-step workflow, and connected backend health status', async () => {
    const onNavigate = vi.fn();
    const mockFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'RescueAI API',
          version: '0.1.0',
          environment: 'test',
          timestamp: '2026-12-13T04:00:00.000Z',
          uptimeSeconds: 12.5,
          geminiConfigured: false,
          geminiModel: 'gemini-2.5-flash',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<LandingPage onNavigate={onNavigate} />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Turning Information Into Life-Saving Action\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Analyze an Emergency/i })).toBeInTheDocument();
    expect(screen.getByText('Road Accident')).toBeInTheDocument();
    expect(screen.getByText('Flood')).toBeInTheDocument();
    expect(screen.getByText('Medical Emergency')).toBeInTheDocument();
    expect(screen.getByText('Missing Person')).toBeInTheDocument();
    expect(screen.getByText('Food Shortage')).toBeInTheDocument();
    expect(screen.getByText('Public Safety')).toBeInTheDocument();
    expect(screen.getByText('Report')).toBeInTheDocument();
    expect(screen.getByText('Analyze')).toBeInTheDocument();
    expect(screen.getByText('Act')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Backend connected')).toBeInTheDocument();
    });

    expect(screen.getByText('RescueAI API (v0.1.0)')).toBeInTheDocument();
    expect(screen.getByText('Not configured (GEMINI_API_KEY missing)')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith('/api/health', expect.any(Object));
  });

  it('shows disconnected status and allows refreshing when backend fails', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'RescueAI API',
            version: '0.1.0',
            environment: 'development',
            timestamp: '2026-12-13T04:05:00.000Z',
            uptimeSeconds: 20,
            geminiConfigured: true,
            geminiModel: 'gemini-2.5-flash',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(<LandingPage onNavigate={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Backend unavailable')).toBeInTheDocument();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Network offline');

    fireEvent.click(screen.getByRole('button', { name: /Refresh status/i }));

    await waitFor(() => {
      expect(screen.getByText('Backend connected')).toBeInTheDocument();
    });
    expect(screen.getByText('Configured on server (gemini-2.5-flash)')).toBeInTheDocument();
  });
});
