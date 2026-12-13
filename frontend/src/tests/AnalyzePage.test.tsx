import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnalyzePage } from '../pages/AnalyzePage';

const MOCK_API_RESPONSE = {
  id: 'inc-test1234',
  source: 'gemini',
  modelUsed: 'gemini-2.5-flash',
  createdAt: '2026-12-13T06:30:00.000Z',
  language: 'en',
  locationProvided: 'Canal Lane Block B, Call 9876543210',
  modalitiesUsed: {
    hasText: true,
    imageCount: 0,
    hasAudio: false,
  },
  incidentTitle: 'Rising Floodwater Entering Ground-Floor Homes',
  classification: 'Flood',
  urgency: 'High',
  assessmentStatus: 'Complete',
  situationSummary:
    'User reported knee-deep floodwater entering homes near Canal Lane (contact 9876543210).',
  reportedFacts: ['Knee-deep water entering ground-floor homes'],
  observations: ['No image or audio evidence was attached; observations reflect user-submitted text only.'],
  aiInferences: ['AI inference: Sparking utility lines indicate electrocution hazard.'],
  potentialRisks: ['Electrocution hazard from sparking utility lines.'],
  immediateSafetyPrecautions: ['Avoid standing water near electrical poles.'],
  actionPlan: [
    'Call 112 or municipal disaster dispatch immediately.',
    'Move residents to upper floors away from water.',
  ],
  recommendedServiceTypes: [
    {
      serviceType: 'Municipal Flood Rescue & Disaster Control',
      reason: 'Coordinate safe evacuation and utility shutoff.',
      priority: 'Immediate',
    },
  ],
  missingInformation: ['Exact number of stranded residents.'],
  uncertaintiesAndClaims: ['Power line voltage status unconfirmed visually.'],
  structuredReport: {
    incidentTitle: 'Rising Floodwater Entering Ground-Floor Homes',
    category: 'Flood',
    urgency: 'High',
    locationSummary: 'Canal Lane Block B',
    executiveSummary: 'Localized flooding with electrical hazard reported.',
    keyFactsReported: ['Knee-deep water', 'Sparking lines'],
    aiInferences: ['Electrocution risk'],
    immediateActions: ['Call 112 immediately'],
    recommendedServices: ['Municipal Flood Rescue & Disaster Control'],
  },
  matchedVerifiedResources: [
    {
      id: 'in-erss-112',
      serviceName: 'Emergency Response Support System (ERSS — Single Emergency Number)',
      category: 'Police',
      emergencyCategories: ['Flood', 'Road Accident'],
      coverageArea: 'Pan-India (36 States & Union Territories)',
      coverageScope: 'pan-india',
      contactNumber: '112',
      officialWebsite: 'https://112.gov.in/',
      sourceUrl: 'https://www.mha.gov.in/',
      verificationDate: '2026-12-13',
      availabilityNotes: '24x7 unified emergency dispatch across 36 States/UTs.',
      limitations: 'Routing depends on cellular signal and local PSAP.',
    },
  ],
  safetyNotice:
    'Safety Notice: This AI-assisted brief is informational only and does not replace official emergency dispatch.',
};

describe('AnalyzePage (Mocked /api/analyze Fetch)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates empty submissions, renders Action Center, and tracks checklist + exports', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(MOCK_API_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-download');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clipboardWrite = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardWrite },
    });

    const onReportGenerated = vi.fn();
    render(
      <AnalyzePage
        onReportGenerated={onReportGenerated}
        onNavigate={vi.fn()}
      />,
    );

    // Emergency quick bar is visible before AI analysis
    expect(screen.getByRole('link', { name: /112 National Emergency/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    expect(
      screen.getByText(/Provide an emergency description, or attach an image or voice\/audio recording\./i),
    ).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Rising Floodwater Entering Ground-Floor Homes'),
      ).toBeInTheDocument();
    });

    expect(screen.getByText('0 / 2 completed')).toBeInTheDocument();
    const firstCheckbox = screen.getByRole('checkbox', {
      name: /#1 Call 112 or municipal disaster dispatch immediately\./i,
    });
    fireEvent.click(firstCheckbox);
    expect(screen.getByText('1 / 2 completed')).toBeInTheDocument();

    // Verified resource card and nearby map links render
    expect(
      screen.getByText('Emergency Response Support System (ERSS — Single Emergency Number)'),
    ).toBeInTheDocument();
    expect(screen.getByText('Nearby Facility Search on Google Maps')).toBeInTheDocument();

    // Toggle redaction and verify phone number is masked
    const redactCheckbox = screen.getByRole('checkbox', {
      name: /Redact sensitive details before export\/share/i,
    });
    fireEvent.click(redactCheckbox);
    expect(screen.getByLabelText('Formatted emergency report content')).toHaveTextContent(
      '[REDACTED-PHONE]',
    );

    // Download PDF & JSON + Copy Text
    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));
    fireEvent.click(screen.getByRole('button', { name: /Download JSON/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    await waitFor(() => {
      expect(clipboardWrite).toHaveBeenCalledTimes(1);
    });
    expect(onReportGenerated).toHaveBeenCalledTimes(1);
  });

  it('displays explicit Assessment Incomplete callout when uncertainty state is returned', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ...MOCK_API_RESPONSE,
          incidentTitle: 'Ambiguous Report Requiring Clarification',
          classification: 'Unknown Emergency',
          urgency: 'Assessment Incomplete',
          assessmentStatus: 'Assessment Incomplete',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Emergency Description/i), {
      target: { value: 'Something strange happened earlier' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Assessment Incomplete — Additional Details Required/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Assessment Incomplete')).toBeInTheDocument();
  });

  it('handles denied browser geolocation permission gracefully', () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_success: PositionCallback, error: PositionErrorCallback) => {
          error({
            code: 1,
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
            message: 'User denied Geolocation',
          } as GeolocationPositionError);
        },
      },
    });

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Use current GPS/i }));
    expect(
      screen.getByText(/Location permission was denied\. You can continue using RescueAI/i),
    ).toBeInTheDocument();
  });

  it('shows meaningful error on HTTP 429 rate limit without mock fallback and supports retry', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'AI_RATE_LIMITED',
              message: 'AI service rate limit reached.',
            },
          }),
          { status: 429, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(MOCK_API_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/rate limit|quota/i);
    });
    expect(screen.queryByText('Smart Incident Report & Export')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry Analysis/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Rising Floodwater Entering Ground-Floor Homes'),
      ).toBeInTheDocument();
    });
  });

  it('supports image upload preview and removal', async () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:mock-preview-url');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    const fileInput = screen.getByLabelText(/Scene Images & Screenshots/i);
    const mockFile = new File(['image-bytes'], 'flood-street.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    await waitFor(() => {
      expect(screen.getByAltText('Uploaded preview: flood-street.png')).toBeInTheDocument();
    });
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove flood-street.png' }));
    expect(screen.queryByAltText('Uploaded preview: flood-street.png')).not.toBeInTheDocument();
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-preview-url');
  });

  it('handles microphone permission denial gracefully', async () => {
    Object.defineProperty(globalThis, 'MediaRecorder', {
      configurable: true,
      writable: true,
      value: class MockMediaRecorder {},
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi
          .fn()
          .mockRejectedValue(new DOMException('Permission denied', 'NotAllowedError')),
      },
    });

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Start voice note/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Microphone permission was denied/i);
    });
  });

  it('populates description and location for all six synthetic preset buttons', () => {
    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    const categories = [
      { label: 'Road Accident', textMatch: /Two-vehicle collision/i, locMatch: /Flyover/i },
      { label: 'Flood', textMatch: /knee-deep water/i, locMatch: /Canal Lane/i },
      { label: 'Medical Emergency', textMatch: /collapsed suddenly/i, locMatch: /Platform 2/i },
      { label: 'Missing Person', textMatch: /8-year-old child/i, locMatch: /North Market Gate/i },
      { label: 'Food Shortage', textMatch: /landslides has left/i, locMatch: /Hillside Ward 4/i },
      { label: 'Public Safety', textMatch: /leaking gas/i, locMatch: /Market Street/i },
    ];

    const descriptionBox = screen.getByLabelText(/Emergency Description/i) as HTMLTextAreaElement;
    const locationBox = screen.getByLabelText(/City, State, or Incident Location/i) as HTMLInputElement;

    for (const item of categories) {
      fireEvent.click(screen.getByRole('button', { name: item.label }));
      expect(descriptionBox.value).toMatch(item.textMatch);
      expect(locationBox.value).toMatch(item.locMatch);
    }
  });

  it('distinguishes 503 AI_SERVICE_UNAVAILABLE from GEMINI_NOT_CONFIGURED and rejects >4 MB files', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'AI_SERVICE_UNAVAILABLE',
            message: 'AI high demand',
          },
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);

    const oversizedFile = new File([new Uint8Array(4 * 1024 * 1024 + 100)], 'huge.png', {
      type: 'image/png',
    });
    const fileInput = screen.getByLabelText(/Scene Images & Screenshots/i);
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/4 MB serverless upload limit/i);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Road Accident' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.some((el) => /temporarily experiencing high demand/i.test(el.textContent ?? ''))).toBe(true);
      expect(alerts.some((el) => /GEMINI_API_KEY is not configured/i.test(el.textContent ?? ''))).toBe(false);
    });
  });

  it('supports retry after failure, banner links to Reports & Resources, and dismissing error banners', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: { code: 'AI_SERVICE_UNAVAILABLE', message: 'Busy' } }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(MOCK_API_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const onNavigate = vi.fn();
    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={onNavigate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Retry Analysis/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Analysis/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Rising Floodwater Entering Ground-Floor Homes/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /View in Incident Reports/i }));
    fireEvent.click(screen.getByRole('button', { name: /Browse Full Directory/i }));
    expect(onNavigate).toHaveBeenCalledWith('/reports');
    expect(onNavigate).toHaveBeenCalledWith('/resources');
  });
});
