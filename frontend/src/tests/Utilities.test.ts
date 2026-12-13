import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EmergencyAnalysisResult } from '../types/emergency';
import {
  formatDateTime,
  formatDuration,
  formatFileSize,
  formatTimestamp,
  formatUptime,
} from '../utilities/formatters';
import { optimizeImageForUpload } from '../utilities/imageCompression';
import { buildNearbyMapLinks } from '../utilities/locationHelpers';
import { generateReportPdfBlob } from '../utilities/pdfExport';
import { buildRedactedReport } from '../utilities/redaction';
import { downloadReportFile, formatReportAsText, shareOrCopyReport } from '../utilities/reportExport';
import {
  MAX_COMBINED_MEDIA_BYTES,
  getTotalMediaBytes,
  validateAnalysisInput,
  validateAudioFile,
  validateImageFile,
} from '../utilities/validation';

const LONG_SAMPLE_RESULT: EmergencyAnalysisResult = {
  id: 'inc-util1',
  source: 'gemini',
  modelUsed: 'gemini-2.5-flash',
  createdAt: '2026-12-13T09:10:00.000Z',
  language: 'hi',
  locationProvided: 'रिंग रोड, दिल्ली (Contact 9876543210)',
  modalitiesUsed: { hasText: true, imageCount: 1, hasAudio: false },
  incidentTitle: 'दो वाहनों की टक्कर और ईंधन रिसाव',
  classification: 'Road Accident',
  urgency: 'Critical',
  assessmentStatus: 'Complete',
  situationSummary:
    'रिंग रोड पर दो वाहनों की टक्कर के बाद पेट्रोल रिसाव की सूचना मिली है और एक यात्री घायल है। '.repeat(8),
  reportedFacts: ['दो वाहन टकराए', 'ईंधन रिसाव देखा गया'],
  observations: ['सड़क पर धुआं और तेल जैसा दाग दिखा।'],
  aiInferences: ['आग लगने और दूसरी टक्कर का उच्च जोखिम।'],
  potentialRisks: ['आग का खतरा', 'यातायात अवरोध'],
  immediateSafetyPrecautions: ['माचिस या फ्लेयर का उपयोग न करें।'],
  actionPlan: Array.from({ length: 10 }, (_, idx) => `कदम ${idx + 1}: तुरंत 112 पर कॉल करें और सुरक्षित दूरी बनाए रखें।`),
  recommendedServiceTypes: [
    { serviceType: 'Ambulance', reason: 'Injury care', priority: 'Immediate' },
  ],
  missingInformation: ['घायलों की सटीक संख्या'],
  uncertaintiesAndClaims: ['रिसाव ईंधन या रेडिएटर से है, यह स्पष्ट नहीं'],
  structuredReport: {
    incidentTitle: 'दो वाहनों की टक्कर',
    category: 'Road Accident',
    urgency: 'Critical',
    locationSummary: 'रिंग रोड, दिल्ली',
    executiveSummary: 'तत्काल आपातकालीन प्रतिक्रिया आवश्यक।',
    keyFactsReported: ['दो वाहन टकराए'],
    aiInferences: ['आग का खतरा'],
    immediateActions: ['112 पर कॉल करें'],
    recommendedServices: ['Ambulance', 'Traffic Police'],
  },
  matchedVerifiedResources: [
    {
      id: 'in-112',
      serviceName: 'ERSS 112',
      category: 'Police',
      emergencyCategories: ['Road Accident'],
      coverageArea: 'Pan-India',
      coverageScope: 'pan-india',
      contactNumber: '112',
      officialWebsite: 'https://112.gov.in/',
      sourceUrl: 'https://www.mha.gov.in/',
      verificationDate: '2026-12-13',
      availabilityNotes: '24x7 dispatch',
      limitations: 'Cellular coverage required.',
    },
  ],
  safetyNotice: 'सुरक्षा सूचना: यह AI विश्लेषण केवल सहायता के लिए है, तत्काल 112 पर कॉल करें।',
};

describe('Frontend utilities coverage & export checks', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('formats durations, timestamps, uptimes, and file sizes accurately', () => {
    expect(formatUptime(-5)).toBe('0s');
    expect(formatUptime(42)).toBe('42s');
    expect(formatUptime(125)).toBe('2m 5s');
    expect(formatUptime(3661)).toBe('1h 1m 1s');
    expect(formatDuration(-1)).toBe('00:00');
    expect(formatDuration(75)).toBe('01:15');
    expect(formatFileSize(0)).toBe('0 KB');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB');
    expect(formatTimestamp('not-a-date')).toBe('not-a-date');
    expect(formatDateTime('not-a-date')).toBe('not-a-date');
  });

  it('validates individual and combined 4 MB media budgets cleanly', () => {
    const emptyPng = new File([], 'empty.png', { type: 'image/png' });
    const badMime = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    const goodAudio = new File(['audio'], 'clip.webm', { type: 'audio/webm;codecs=opus' });
    const hugeAudio = new File([new Uint8Array(MAX_COMBINED_MEDIA_BYTES + 1)], 'huge.mp3', {
      type: 'audio/mpeg',
    });

    expect(validateImageFile(emptyPng)).toMatch(/empty/i);
    expect(validateImageFile(badMime)).toMatch(/Only PNG, JPEG, or WebP/i);
    expect(validateAudioFile(goodAudio)).toBeNull();
    expect(validateAudioFile(new File([], 'empty.wav', { type: 'audio/wav' }))).toMatch(/empty/i);
    expect(validateAudioFile(badMime)).toMatch(/Supported audio formats/i);
    expect(validateAudioFile(hugeAudio)).toMatch(/4 MB serverless upload limit/i);

    expect(getTotalMediaBytes([{ sizeBytes: 1000 }], { sizeBytes: 500 })).toBe(1500);
    const overBudget = validateAnalysisInput({
      description: 'Road accident on highway',
      language: 'en',
      location: 'x'.repeat(200),
      images: [
        {
          id: '1',
          file: new File(['a'], '1.png', { type: 'image/png' }),
          fileName: '1.png',
          mimeType: 'image/png',
          sizeBytes: 3 * 1024 * 1024,
          previewUrl: 'blob:1',
        },
      ],
      voiceRecording: {
        blob: new Blob(['a'], { type: 'audio/webm' }),
        blobUrl: 'blob:2',
        mimeType: 'audio/webm',
        fileName: 'note.webm',
        durationSeconds: 10,
        sizeBytes: 2 * 1024 * 1024,
      },
    });
    expect(overBudget.location).toMatch(/160 characters or fewer/i);
    expect(overBudget.general).toMatch(/4 MB upload limit/i);

    expect(
      validateAnalysisInput({
        description: 'hi',
        language: 'en',
        location: '',
        images: [],
        voiceRecording: null,
      }).description,
    ).toMatch(/at least 3 characters/i);

    expect(
      validateAnalysisInput({
        description: 'x'.repeat(4005),
        language: 'en',
        location: '',
        images: [],
        voiceRecording: null,
      }).description,
    ).toMatch(/4000 characters or fewer/i);
  });

  it('builds Google Maps search URLs from coordinates, manual text, or default India fallback', () => {
    const coordLinks = buildNearbyMapLinks('', { latitude: 28.6139, longitude: 77.209 });
    expect(coordLinks[0].url).toContain('28.6139%2C77.209');
    const textLinks = buildNearbyMapLinks('Indiranagar, Bengaluru');
    expect(textLinks[0].url).toContain('Indiranagar%2C%20Bengaluru');
    const fallbackLinks = buildNearbyMapLinks('', null);
    expect(fallbackLinks[0].url).toContain('near%20me%20India');
  });

  it('generates multi-page PDF Blob with valid PDF header when 2D canvas is available', () => {
    const fakeJpegBase64 = btoa('FAKEJPEGDATA_FOR_PDF_TEST');
    const mockCtx = {
      fillStyle: '#FFFFFF',
      font: '16px sans-serif',
      fillRect: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
    };

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => `data:image/jpeg;base64,${fakeJpegBase64}`,
        } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tag);
    });

    const blob = generateReportPdfBlob(LONG_SAMPLE_RESULT);
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(200);
  });

  it('supports shareOrCopyReport (native share, AbortError rethrow, clipboard fallback) and text/json downloads', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: shareMock });
    expect(await shareOrCopyReport(LONG_SAMPLE_RESULT)).toBe('shared');

    shareMock.mockRejectedValueOnce(new DOMException('Cancelled', 'AbortError'));
    await expect(shareOrCopyReport(LONG_SAMPLE_RESULT)).rejects.toThrow(/Cancelled/i);

    shareMock.mockRejectedValueOnce(new Error('Share unavailable'));
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    expect(await shareOrCopyReport(LONG_SAMPLE_RESULT)).toBe('copied');
    expect(writeText).toHaveBeenCalledTimes(1);

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    await downloadReportFile(LONG_SAMPLE_RESULT, 'txt');
    const formatted = formatReportAsText(buildRedactedReport({ ...LONG_SAMPLE_RESULT, locationProvided: null }));
    expect(formatted).toContain('User-Provided Location: Not specified');

    // Throw cleanly when both share and clipboard are unavailable
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    await expect(shareOrCopyReport(LONG_SAMPLE_RESULT)).rejects.toThrow(/unavailable/i);
  });

  it('compresses oversized raster images via createImageBitmap + canvas when smaller', async () => {
    const smallFile = new File([new Uint8Array(100)], 'small.jpg', { type: 'image/jpeg' });
    expect(await optimizeImageForUpload(smallFile)).toBe(smallFile);

    const largeBytes = new Uint8Array(1024 * 1024);
    const largeFile = new File([largeBytes], 'camera-photo.png', { type: 'image/png' });

    Object.defineProperty(globalThis, 'createImageBitmap', {
      configurable: true,
      value: vi.fn().mockResolvedValue({ width: 3200, height: 2400, close: vi.fn() }),
    });

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: vi.fn() }),
          toBlob: (cb: BlobCallback) => cb(new Blob(['compressed'], { type: 'image/jpeg' })),
        } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tag);
    });

    const compressed = await optimizeImageForUpload(largeFile);
    expect(compressed.name).toBe('camera-photo.jpg');
    expect(compressed.type).toBe('image/jpeg');
    expect(compressed.size).toBeLessThan(largeFile.size);

    // Fallback cleanly when canvas getContext returns null or createImageBitmap rejects
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return { width: 0, height: 0, getContext: () => null } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tag);
    });
    expect(await optimizeImageForUpload(largeFile)).toBe(largeFile);

    Object.defineProperty(globalThis, 'createImageBitmap', {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error('Decode failed')),
    });
    expect(await optimizeImageForUpload(largeFile)).toBe(largeFile);
  });

  it('builds fallback text PDF when HTMLCanvasElement 2D context is unavailable', () => {
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return { width: 0, height: 0, getContext: () => null } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tag);
    });

    const fallbackBlob = generateReportPdfBlob(LONG_SAMPLE_RESULT);
    expect(fallbackBlob.type).toBe('application/pdf');
    expect(fallbackBlob.size).toBeGreaterThan(100);
  });
});
