import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from '../components/AppShell';
import { ImageDropzone } from '../components/dashboard/ImageDropzone';
import { VoiceRecorderPanel } from '../components/dashboard/VoiceRecorderPanel';
import { AnalysisResultsView } from '../components/results/AnalysisResultsView';
import { EmergencyInputForm } from '../components/dashboard/EmergencyInputForm';
import { ReportPreviewCard } from '../components/results/ReportPreviewCard';
import { VerifiedResourceCard } from '../components/results/VerifiedResourceCard';
import { useGeolocation } from '../hooks/useGeolocation';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useIncidentReports } from '../hooks/useIncidentReports';
import { useRoute } from '../hooks/useRoute';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { AboutPage } from '../pages/AboutPage';
import { AnalyzePage } from '../pages/AnalyzePage';
import { LandingPage } from '../pages/LandingPage';
import { ReportsPage } from '../pages/ReportsPage';
import { ResourcesPage } from '../pages/ResourcesPage';
import { clearResourceCache } from '../services/resourceService';
import type { EmergencyAnalysisResult, VerifiedResource } from '../types/emergency';

const TEST_RESOURCE: VerifiedResource = {
  id: 'in-highway-1033',
  serviceName: 'National Highway Accident Helpline',
  category: 'Police',
  emergencyCategories: ['Road Accident'],
  coverageArea: 'Pan-India National Highways',
  coverageScope: 'highway',
  contactNumber: '1033',
  secondaryContact: '112',
  officialWebsite: 'https://nhai.gov.in/',
  sourceUrl: 'https://nhai.gov.in/',
  verificationDate: '2026-12-13',
  availabilityNotes: '24x7 highway emergency response.',
  limitations: 'Applies primarily to NHAI tolled highway corridors.',
};

const TEST_REPORT: EmergencyAnalysisResult = {
  id: 'inc-hook1',
  source: 'gemini',
  modelUsed: 'gemini-2.5-flash',
  createdAt: '2026-12-13T09:00:00.000Z',
  language: 'en',
  locationProvided: 'Delhi',
  modalitiesUsed: { hasText: true, imageCount: 0, hasAudio: false },
  incidentTitle: 'Test Highway Incident',
  classification: 'Road Accident',
  urgency: 'High',
  assessmentStatus: 'Complete',
  situationSummary: 'Collision reported.',
  reportedFacts: ['Collision on NH-48.'],
  observations: ['Text only.'],
  aiInferences: ['Secondary collision risk.'],
  potentialRisks: ['Traffic hazard'],
  immediateSafetyPrecautions: ['Stand clear of traffic.'],
  actionPlan: ['Call 112 immediately.'],
  recommendedServiceTypes: [{ serviceType: 'Ambulance', reason: 'Trauma', priority: 'Immediate' }],
  missingInformation: ['Exact marker'],
  uncertaintiesAndClaims: ['Severity unverified'],
  structuredReport: {
    incidentTitle: 'Test Highway Incident',
    category: 'Road Accident',
    urgency: 'High',
    locationSummary: 'Delhi',
    executiveSummary: 'Traffic and EMS needed.',
    keyFactsReported: ['Collision'],
    aiInferences: ['Hazard'],
    immediateActions: ['Call 112'],
    recommendedServices: ['Ambulance'],
  },
  matchedVerifiedResources: [TEST_RESOURCE],
  safetyNotice: 'Call 112 immediately.',
};

describe('Frontend hooks & interactive UI components', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    clearResourceCache();
    window.history.pushState({}, '', '/');
  });

  it('handles useGeolocation success, timeout, and unavailable states', () => {
    const mockGeo = { getCurrentPosition: vi.fn() };
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: mockGeo });

    const { result } = renderHook(() => useGeolocation());

    mockGeo.getCurrentPosition.mockImplementationOnce((success: PositionCallback) => {
      success({ coords: { latitude: 28.6139, longitude: 77.209 } } as GeolocationPosition);
    });
    act(() => result.current.requestLocation());
    expect(result.current.status).toBe('granted');
    expect(result.current.coords).toEqual({ latitude: 28.6139, longitude: 77.209 });

    mockGeo.getCurrentPosition.mockImplementationOnce((_s: PositionCallback, err: PositionErrorCallback) => {
      err({ code: 3, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: 'Timeout' } as GeolocationPositionError);
    });
    act(() => result.current.requestLocation());
    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toMatch(/timed out/i);
  });

  it('handles useIncidentReports add, delete, and clearAll', () => {
    const { result } = renderHook(() => useIncidentReports());
    act(() => result.current.addReport(TEST_REPORT));
    act(() => result.current.addReport({ ...TEST_REPORT, id: 'inc-hook2' }));
    expect(result.current.reports).toHaveLength(2);

    act(() => result.current.deleteReport(TEST_REPORT.id));
    expect(result.current.reports).toHaveLength(1);

    act(() => result.current.clearAllReports());
    expect(result.current.reports).toHaveLength(0);
  });

  it('handles useRoute history navigation and popstate events', () => {
    const { result } = renderHook(() => useRoute());
    act(() => result.current.navigate('/analyze', { categoryHint: 'Flood' }));
    expect(result.current.currentRoute).toBe('/analyze');
    expect(result.current.selectedCategoryHint).toBe('Flood');

    act(() => {
      window.history.pushState({}, '', '/resources');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.currentRoute).toBe('/resources');
  });

  it('handles useVoiceRecorder live recording, file attach, invalid file, and clear', async () => {
    const stopTrack = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }),
      },
    });

    class MockMediaRecorder {
      static isTypeSupported = () => true;
      state = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((e: BlobEvent) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['audio-data'], { type: 'audio/webm' }) } as BlobEvent);
        this.onstop?.();
      }
    }
    Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: MockMediaRecorder });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:voice');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const { result } = renderHook(() => useVoiceRecorder());

    await act(async () => {
      await result.current.startRecording();
    });
    expect(result.current.status).toBe('recording');

    act(() => result.current.stopRecording());
    expect(result.current.status).toBe('recorded');
    expect(result.current.recording?.mimeType).toBe('audio/webm');
    expect(stopTrack).toHaveBeenCalledTimes(1);

    act(() => result.current.clearRecording());
    expect(result.current.recording).toBeNull();

    act(() => result.current.attachAudioFile(new File(['bad'], 'bad.txt', { type: 'text/plain' })));
    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toMatch(/Supported audio formats/i);

    // recorder.onerror + unmount cleanup while active recording
    let triggerError: (() => void) | null = null;
    class CapturingRecorder extends MockMediaRecorder {
      start() {
        super.start();
        triggerError = () => {
          this.onerror?.();
        };
      }
    }
    Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: CapturingRecorder });
    const hook2 = renderHook(() => useVoiceRecorder());
    await act(async () => {
      await hook2.result.current.startRecording();
    });
    act(() => {
      triggerError?.();
    });
    expect(hook2.result.current.status).toBe('error');
    expect(hook2.result.current.errorMessage).toMatch(/Recording interrupted/i);

    await act(async () => {
      await hook2.result.current.startRecording();
    });
    hook2.unmount();
  });

  it('renders VerifiedResourceCard, ReportPreviewCard JSON/Share/Print, and ResourcesPage filters', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

    render(<VerifiedResourceCard resource={TEST_RESOURCE} />);
    fireEvent.click(screen.getByRole('button', { name: /Copy contact for National Highway Accident Helpline/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining('1033 (Alt: 112)')));

    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', { configurable: true, value: printSpy });
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: shareMock });

    render(<ReportPreviewCard report={TEST_REPORT} />);
    fireEvent.click(screen.getByRole('button', { name: /JSON Payload/i }));
    expect(screen.getByLabelText('Formatted emergency report content')).toHaveTextContent('"classification": "Road Accident"');

    fireEvent.click(screen.getByRole('button', { name: /^Share$/i }));
    await waitFor(() => expect(screen.getByText(/Report shared via browser share sheet/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^Print$/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('supports ResourcesPage category filtering, search, and Reset Filters empty state', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('search=zzznomatch')) {
        return Promise.resolve(
          new Response(JSON.stringify({ source: 'curated', count: 0, resources: [] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify({ source: 'curated', count: 1, resources: [TEST_RESOURCE] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    });

    render(<ResourcesPage onNavigate={vi.fn()} />);
    await waitFor(() => expect(screen.getByText('National Highway Accident Helpline')).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Search Verified Services or Helplines/i), {
      target: { value: 'zzznomatch' },
    });
    await waitFor(() =>
      expect(screen.getByText(/No verified directory entries matched your search filter/i)).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: /Reset Filters/i }));
    await waitFor(() => expect(screen.getByText('National Highway Accident Helpline')).toBeInTheDocument());
  });

  it('supports AppShell mobile drawer open and close controls cleanly', () => {
    const showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    const close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    });
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;

    const onNavigate = vi.fn();
    render(
      <AppShell currentRoute="/analyze" onNavigate={onNavigate} showSidebar>
        <div>Body Content</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(showModal).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Close navigation menu/i }));
    expect(close).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    fireEvent.click(screen.getByLabelText('Mobile').querySelector('a[href="/resources"]')!);
    expect(onNavigate).toHaveBeenCalledWith('/resources');

    fireEvent.click(screen.getByLabelText('Workspace').querySelector('a[href="/reports"]')!);
    expect(onNavigate).toHaveBeenCalledWith('/reports');
  });

  it('exercises ImageDropzone drag-and-drop and VoiceRecorderPanel file upload & stop states', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:drop');
    const onAddImages = vi.fn();

    render(
      <ImageDropzone
        images={[
          { id: '1', file: new File(['a'], '1.png', { type: 'image/png' }), fileName: '1.png', mimeType: 'image/png', sizeBytes: 10, previewUrl: 'blob:1' },
          { id: '2', file: new File(['a'], '2.png', { type: 'image/png' }), fileName: '2.png', mimeType: 'image/png', sizeBytes: 10, previewUrl: 'blob:2' },
          { id: '3', file: new File(['a'], '3.png', { type: 'image/png' }), fileName: '3.png', mimeType: 'image/png', sizeBytes: 10, previewUrl: 'blob:3' },
        ]}
        onAddImages={onAddImages}
        onRemoveImage={vi.fn()}
      />,
    );

    const dropZone = screen.getByText(/Drag and drop scene photos/i).closest('div[class*="border-dashed"]');
    expect(dropZone).not.toBeNull();
    if (!dropZone) return;
    fireEvent.dragOver(dropZone);
    fireEvent.dragLeave(dropZone);
    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [
          new File(['img'], 'photo1.png', { type: 'image/png' }),
          new File(['img'], 'photo2.png', { type: 'image/png' }),
        ],
      },
    });

    await waitFor(() => expect(onAddImages).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('alert')).toHaveTextContent(/Only 1 additional image/i);

    const stopRecording = vi.fn();
    const attachAudioFile = vi.fn();
    render(
      <VoiceRecorderPanel
        recorder={{
          status: 'recording',
          recording: null,
          elapsedSeconds: 5,
          errorMessage: null,
          isSupported: true,
          startRecording: vi.fn(),
          stopRecording,
          attachAudioFile,
          clearRecording: vi.fn(),
        }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Stop recording/i }));
    expect(stopRecording).toHaveBeenCalledTimes(1);

    const audioInput = screen.getByLabelText('Upload audio file');
    fireEvent.change(audioInput, {
      target: { files: [new File(['wav'], 'clip.wav', { type: 'audio/wav' })] },
    });
    expect(attachAudioFile).toHaveBeenCalledTimes(1);
  });

  it('exercises LandingPage CTAs, AboutPage button, and ReportsPage empty/switch/clear controls', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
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
    );

    const onNavigate = vi.fn();
    render(<LandingPage onNavigate={onNavigate} />);
    await waitFor(() => expect(screen.getByText('Backend connected')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Analyze an Emergency/i }));
    fireEvent.click(screen.getByRole('button', { name: /Explore Emergency Resources/i }));
    fireEvent.click(screen.getByRole('button', { name: /Road Accident/i }));
    fireEvent.click(screen.getByRole('button', { name: /View sample reports/i }));
    expect(onNavigate).toHaveBeenCalledWith('/analyze', { categoryHint: 'Road Accident' });
    expect(onNavigate).toHaveBeenCalledWith('/resources');
    expect(onNavigate).toHaveBeenCalledWith('/reports');

    render(<AboutPage onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: /Try the Emergency Analysis Dashboard/i }));
    expect(onNavigate).toHaveBeenCalledWith('/analyze');

    const onClearAll = vi.fn();
    const { rerender } = render(
      <ReportsPage reports={[]} onDeleteReport={vi.fn()} onClearAll={onClearAll} onNavigate={onNavigate} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Go to Emergency Analysis/i }));

    rerender(
      <ReportsPage
        reports={[
          { id: 'inc-1', title: 'First Brief', source: 'gemini-session', result: { ...TEST_REPORT, id: 'inc-1' } },
          { id: 'inc-2', title: 'Second Brief', source: 'gemini-session', result: { ...TEST_REPORT, id: 'inc-2', incidentTitle: 'Second Brief Title' } },
        ]}
        onDeleteReport={vi.fn()}
        onClearAll={onClearAll}
        onNavigate={onNavigate}
      />,
    );
    fireEvent.click(screen.getAllByRole('button', { name: /Second Brief/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Clear Session Reports/i }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('exercises AnalyzePage network error recovery and Hindi audio attachment submit', async () => {
    const onNavigate = vi.fn();
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(TEST_REPORT), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/Network error while reaching the RescueAI backend/i),
    );

    fireEvent.click(screen.getByLabelText(/हिन्दी/i));
    const audioInput2 = screen.getByLabelText('Upload audio file');
    fireEvent.change(audioInput2, {
      target: { files: [new File(['wav'], 'voice.wav', { type: 'audio/wav' })] },
    });
    fireEvent.click(screen.getByRole('button', { name: /Retry Analysis/i }));
    await waitFor(() => expect(screen.getByText('Test Highway Incident')).toBeInTheDocument());
  });

  it('covers voice recorder errors/unsupported state, geolocation unavailable/clear, Resources error & category filter, and Analyze error mappings', async () => {
    // Geolocation unavailable & POSITION_UNAVAILABLE & clearLocation
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });
    const geoHook = renderHook(() => useGeolocation());
    act(() => geoHook.result.current.requestLocation());
    expect(geoHook.result.current.status).toBe('error');
    expect(geoHook.result.current.errorMessage).toMatch(/unavailable/i);

    const mockGeo2 = {
      getCurrentPosition: vi.fn((_s: PositionCallback, err: PositionErrorCallback) => {
        err({ code: 2, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: 'Unavailable' } as GeolocationPositionError);
      }),
    };
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: mockGeo2 });
    act(() => geoHook.result.current.requestLocation());
    expect(geoHook.result.current.errorMessage).toMatch(/Unable to determine device location/i);
    act(() => geoHook.result.current.clearLocation());
    expect(geoHook.result.current.status).toBe('idle');

    // Voice recorder NotFoundError + NotReadableError + unsupported browser
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi
          .fn()
          .mockRejectedValueOnce(new DOMException('No mic', 'NotFoundError'))
          .mockRejectedValueOnce(new DOMException('Busy', 'NotReadableError')),
      },
    });
    class DummyRecorder {}
    Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: DummyRecorder });
    const recHook = renderHook(() => useVoiceRecorder());
    await act(async () => {
      await recHook.result.current.startRecording();
    });
    expect(recHook.result.current.errorMessage).toMatch(/No microphone device/i);
    await act(async () => {
      await recHook.result.current.startRecording();
    });
    expect(recHook.result.current.errorMessage).toMatch(/currently in use/i);

    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined });
    const unsupportedRec = renderHook(() => useVoiceRecorder());
    await act(async () => {
      await unsupportedRec.result.current.startRecording();
    });
    expect(unsupportedRec.result.current.status).toBe('error');

    // ResourcesPage category click + error alert state
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ source: 'curated', count: 1, resources: [TEST_RESOURCE] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'SERVER_ERROR', message: 'Directory failed to load' } }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(<ResourcesPage onNavigate={vi.fn()} />);
    await waitFor(() => expect(screen.getByText('National Highway Accident Helpline')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Disaster Management' }));
    await waitFor(() => expect(screen.getByText('Directory failed to load')).toBeInTheDocument());
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('covers AnalyzePage 413, 504, and GEMINI_NOT_CONFIGURED error mappings', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Too large' } }), {
          status: 413,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'AI_TIMEOUT', message: 'Timeout' } }), {
          status: 504,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'GEMINI_NOT_CONFIGURED', message: 'Missing' } }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(<AnalyzePage onReportGenerated={vi.fn()} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Road Accident' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/4 MB serverless request limit/i));

    fireEvent.click(screen.getByRole('button', { name: /Retry Analysis/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/timed out/i));

    fireEvent.click(screen.getByRole('button', { name: /Retry Analysis/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/server AI configuration/i));
  });

  it('covers ReportPreviewCard & VerifiedResourceCard edge states, ImageDropzone errors, EmergencyInputForm interactions, and AnalysisResultsView Hindi state', async () => {
    // VerifiedResourceCard without secondaryContact & failing clipboard
    const failingClipboard = { writeText: vi.fn().mockRejectedValue(new Error('Clipboard denied')) };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: failingClipboard });
    render(<VerifiedResourceCard resource={{ ...TEST_RESOURCE, secondaryContact: undefined }} />);
    fireEvent.click(screen.getByRole('button', { name: /Copy contact for National Highway Accident Helpline/i }));
    await waitFor(() => expect(failingClipboard.writeText).toHaveBeenCalledTimes(1));

    // ReportPreviewCard Copy failure, Share AbortError, Plain Text toggle
    const abortShare = vi.fn().mockRejectedValue(new DOMException('Dismissed', 'AbortError'));
    Object.defineProperty(navigator, 'share', { configurable: true, value: abortShare });
    render(<ReportPreviewCard report={TEST_REPORT} />);
    fireEvent.click(screen.getByRole('button', { name: /JSON Payload/i }));
    fireEvent.click(screen.getByRole('button', { name: /Plain Text Brief/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    await waitFor(() => expect(screen.getByText(/Could not copy report to clipboard/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /^Share$/i }));
    await waitFor(() => expect(abortShare).toHaveBeenCalledTimes(1));

    // Clipboard unavailable message
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    expect(screen.getByText(/Clipboard access is unavailable/i)).toBeInTheDocument();

    // ImageDropzone empty, invalid, and >20MB validation paths + Choose images click
    const { rerender } = render(
      <ImageDropzone images={[]} onAddImages={vi.fn()} onRemoveImage={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Choose images/i }));
    const imgInput = screen.getByLabelText(/Scene Images & Screenshots/i);
    fireEvent.change(imgInput, {
      target: {
        files: [
          new File([], 'empty.png', { type: 'image/png' }),
          new File(['pdf'], 'doc.pdf', { type: 'application/pdf' }),
          new File([new Uint8Array(21 * 1024 * 1024)], 'huge.png', { type: 'image/png' }),
        ],
      },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/File is empty/i);
    rerender(
      <ImageDropzone
        images={[1, 2, 3, 4].map((n) => ({
          id: String(n),
          file: new File(['a'], `${n}.png`, { type: 'image/png' }),
          fileName: `${n}.png`,
          mimeType: 'image/png',
          sizeBytes: 10,
          previewUrl: `blob:${n}`,
        }))}
        onAddImages={vi.fn()}
        onRemoveImage={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /Choose images/i })).toBeDisabled();

    // VoiceRecorderPanel unsupported browser + recorded state + Upload audio button
    render(
      <VoiceRecorderPanel
        recorder={{
          status: 'recorded',
          recording: {
            blob: new Blob(['a'], { type: 'audio/webm' }),
            blobUrl: 'blob:audio1',
            fileName: 'clip.webm',
            mimeType: 'audio/webm',
            durationSeconds: 12,
            sizeBytes: 1024,
          },
          elapsedSeconds: 12,
          errorMessage: null,
          isSupported: false,
          startRecording: vi.fn(),
          stopRecording: vi.fn(),
          attachAudioFile: vi.fn(),
          clearRecording: vi.fn(),
        }}
      />,
    );
    expect(screen.getByText(/Live microphone capture is unavailable/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Upload audio/i }));

    // EmergencyInputForm validation clearing, >160 char location focus, English toggle back
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EmergencyInputForm isSubmitting={false} submitError={null} onSubmit={onSubmit} />);
    const descField = screen.getByLabelText(/Emergency Description/i);
    const locField = screen.getByLabelText(/City, State, or Incident Location/i);
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    expect(screen.getByText(/Provide an emergency description/i)).toBeInTheDocument();

    fireEvent.change(descField, { target: { value: 'Highway pileup near toll plaza' } });
    fireEvent.change(locField, { target: { value: 'X'.repeat(180) } });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));
    expect(screen.getByText(/160 characters or fewer/i)).toBeInTheDocument();
    fireEvent.change(locField, { target: { value: 'NH-48' } });

    fireEvent.click(screen.getByLabelText(/हिन्दी/i));
    fireEvent.click(screen.getByLabelText(/^English$/i));

    // AnalysisResultsView with Hindi, null location, audio-only modalities
    render(
      <AnalysisResultsView
        result={{
          ...TEST_REPORT,
          language: 'hi',
          locationProvided: null,
          modalitiesUsed: { hasText: false, imageCount: 0, hasAudio: true },
        }}
      />,
    );
    expect(screen.getByText('Location not provided')).toBeInTheDocument();
    expect(screen.getByText(/Hindi \(हिन्दी\)/)).toBeInTheDocument();
  });

  it('exercises useVoiceRecorder timer ticks, mime fallback, error variants, ImageDropzone full slots, VerifiedResourceCard double-copy, and AppShell backdrop', async () => {
    // 1) ImageDropzone rejects files when already at 4 images
    const fourImages = [1, 2, 3, 4].map((n) => ({
      id: String(n),
      file: new File(['a'], `${n}.png`, { type: 'image/png' }),
      fileName: `${n}.png`,
      mimeType: 'image/png',
      sizeBytes: 10,
      previewUrl: `blob:${n}`,
    }));
    render(<ImageDropzone images={fourImages} onAddImages={vi.fn()} onRemoveImage={vi.fn()} />);
    fireEvent.drop(screen.getByLabelText(/Scene Images & Screenshots/i), {
      dataTransfer: { files: [new File(['extra'], '5.png', { type: 'image/png' })] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/Maximum of 4 images/i);

    // 2) VerifiedResourceCard copying twice clears active timeout cleanly
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<VerifiedResourceCard resource={TEST_RESOURCE} />);
    const copyBtn = screen.getByRole('button', { name: /Copy/i });
    fireEvent.click(copyBtn);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    fireEvent.click(copyBtn);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));

    // 3) AppShell dialog backdrop click & Escape dismiss
    const closeSpy = vi.fn();
    HTMLDialogElement.prototype.showModal = vi.fn(function mockShowModal(this: HTMLDialogElement) {
      this.open = true;
    });
    HTMLDialogElement.prototype.close = vi.fn(function mockClose(this: HTMLDialogElement) {
      this.open = false;
      closeSpy();
    });
    render(
      <AppShell currentRoute="/analyze" onNavigate={vi.fn()}>
        <p>Main Body</p>
      </AppShell>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const dialog = document.querySelector('dialog')!;
    fireEvent.click(dialog);
    expect(closeSpy).toHaveBeenCalled();

    // 4) useGeolocation unavailable and error code variants
    const origGeo = navigator.geolocation;
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });
    const { result: noGeoResult } = renderHook(() => useGeolocation(vi.fn()));
    act(() => noGeoResult.current.requestLocation());
    expect(noGeoResult.current.status).toBe('error');

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: PositionCallback, err: PositionErrorCallback) =>
          err({ code: 2, message: 'Unavailable', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError),
      },
    });
    const { result: unavailGeoResult } = renderHook(() => useGeolocation(vi.fn()));
    act(() => unavailGeoResult.current.requestLocation());
    expect(unavailGeoResult.current.errorMessage).toMatch(/Unable to determine device location/i);

    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: origGeo });

    // 5) useHealthCheck refresh + non-Error failure
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce('offline-string')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'RescueAI API',
            version: '0.1.0',
            environment: 'test',
            timestamp: '2026-12-13T10:00:00.000Z',
            uptimeSeconds: 12,
            geminiConfigured: true,
            geminiModel: 'gemini-2.5-flash',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    const { result: healthResult } = renderHook(() => useHealthCheck());
    await waitFor(() => expect(healthResult.current.connectionState).toBe('disconnected'));
    act(() => {
      healthResult.current.refresh();
    });
    await waitFor(() => expect(healthResult.current.connectionState).toBe('connected'));

    // 6) useVoiceRecorder timer ticks, unsupported MediaRecorder mime fallback, and non-DOM errors
    vi.useFakeTimers();
    try {
      const trackStop = vi.fn();
      class FallbackRecorder {
        static isTypeSupported = () => false;
        mimeType = '';
        ondataavailable: ((event: { data: Blob }) => void) | null = null;
        onstop: (() => void) | null = null;
        onerror: (() => void) | null = null;
        start() {}
        stop() {
          this.ondataavailable?.({ data: new Blob(['oggdata'], { type: 'audio/ogg' }) });
          this.onstop?.();
        }
      }
      Object.defineProperty(globalThis, 'MediaRecorder', {
        configurable: true,
        writable: true,
        value: FallbackRecorder,
      });
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: vi
            .fn()
            .mockResolvedValueOnce({ getTracks: () => [{ stop: trackStop }] })
            .mockRejectedValueOnce(new DOMException('Aborted device', 'AbortError'))
            .mockRejectedValueOnce('plain-failure'),
        },
      });
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:rec-timer');

      const { result: recHook } = renderHook(() => useVoiceRecorder());
      await act(async () => {
        await recHook.current.startRecording();
      });
      act(() => {
        vi.advanceTimersByTime(1100);
      });
      expect(recHook.current.elapsedSeconds).toBeGreaterThanOrEqual(1);
      act(() => recHook.current.stopRecording());
      expect(recHook.current.status).toBe('recorded');

      await act(async () => {
        await recHook.current.startRecording();
      });
      expect(recHook.current.errorMessage).toMatch(/Unable to start audio capture/i);

      await act(async () => {
        await recHook.current.startRecording();
      });
      expect(recHook.current.errorMessage).toMatch(/could not be started/i);

      // 7) VerifiedResourceCard & ReportPreviewCard timer cleanup + failure feedback
      vi.useFakeTimers();
      render(<VerifiedResourceCard resource={TEST_RESOURCE} />);
      const copyButtons = screen.getAllByRole('button', { name: /Copy/i });
      await act(async () => {
        fireEvent.click(copyButtons[copyButtons.length - 1]);
      });
      act(() => {
        vi.advanceTimersByTime(2600);
      });

      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: vi.fn().mockResolvedValue(undefined),
      });
      render(<ReportPreviewCard report={TEST_REPORT} />);
      const shareBtn = screen.getByRole('button', { name: /^Share$/i });
      await act(async () => {
        fireEvent.click(shareBtn);
      });
      await act(async () => {
        fireEvent.click(shareBtn);
      });
      act(() => {
        vi.advanceTimersByTime(3600);
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
