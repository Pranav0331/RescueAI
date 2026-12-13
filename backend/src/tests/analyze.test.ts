import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { analyzeEmergencyWithGemini, type GeminiContentClient } from '../services/geminiService.js';

const VALID_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

const VALID_WEBM_BUFFER = Buffer.from([
  0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01,
]);

function buildValidMockGeminiResponse(overrides?: Record<string, unknown>) {
  return JSON.stringify({
    incidentTitle: 'Two-Vehicle Highway Collision Reported',
    classification: 'Road Accident',
    urgency: 'High',
    assessmentStatus: 'Complete',
    situationSummary:
      'User reported a two-vehicle collision near the flyover exit with traffic buildup.',
    reportedFacts: [
      'User text states two cars collided near the flyover exit.',
      'User reports one car is smoking.',
    ],
    observations: [
      '1 PNG image and 1 WebM audio clip were supplied for inspection.',
    ],
    aiInferences: [
      'AI inference: Smoke and stopped vehicles indicate high secondary collision risk.',
    ],
    potentialRisks: [
      'Secondary collision risk from approaching traffic.',
      'Potential vehicle fire if smoke escalates.',
    ],
    immediateSafetyPrecautions: [
      'Keep bystanders clear of active lanes and the smoking engine.',
      'Do not move injured individuals unless immediate fire danger exists.',
    ],
    actionPlan: [
      'Call 112 or official local emergency medical and traffic police services immediately.',
      'Move uninjured occupants behind a roadside barrier.',
      'Share exact flyover exit direction with responders.',
    ],
    recommendedServiceTypes: [
      {
        serviceType: 'Emergency Medical Services (Ambulance)',
        reason: 'Assess reported occupant disorientation and potential trauma.',
        priority: 'Immediate',
      },
      {
        serviceType: 'Traffic & Highway Police',
        reason: 'Secure crash perimeter and manage oncoming lane traffic.',
        priority: 'Immediate',
      },
    ],
    missingInformation: [
      'Exact number of injured occupants.',
      'Confirmed mile/kilometer marker.',
    ],
    uncertaintiesAndClaims: [
      'Smoke cause is unverified (steam vs engine fire).',
    ],
    structuredReport: {
      incidentTitle: 'Two-Vehicle Highway Collision Reported',
      category: 'Road Accident',
      urgency: 'High',
      locationSummary: 'Reported near eastbound flyover exit',
      executiveSummary:
        'User-reported two-vehicle collision requiring immediate official traffic and EMS dispatch.',
      keyFactsReported: ['Two vehicles collided', 'One car reported smoking'],
      aiInferences: ['High risk of secondary traffic collision'],
      immediateActions: ['Call 112 immediately', 'Clear active traffic lanes'],
      recommendedServices: ['Emergency Medical Services (Ambulance)', 'Traffic & Highway Police'],
    },
    ...overrides,
  });
}

describe('POST /api/analyze (Mocked Gemini Client)', () => {
  it('processes multimodal text, image, and audio inputs and returns validated JSON + verified resources', async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: buildValidMockGeminiResponse(),
    });
    const mockClient: GeminiContentClient = { generateContent };
    const app = createApp({ geminiClient: mockClient });

    const response = await request(app)
      .post('/api/analyze')
      .field('description', 'Two cars collided near flyover exit, one car smoking')
      .field('language', 'en')
      .field('location', 'NH-48 Ring Road Flyover Exit')
      .field('audioDurationSeconds', '6')
      .attach('images', VALID_PNG_BUFFER, {
        filename: 'scene.png',
        contentType: 'image/png',
      })
      .attach('audio', VALID_WEBM_BUFFER, {
        filename: 'voice.webm',
        contentType: 'audio/webm',
      });

    expect(response.status).toBe(200);
    expect(response.body.source).toBe('gemini');
    expect(response.body.classification).toBe('Road Accident');
    expect(response.body.urgency).toBe('High');
    expect(response.body.assessmentStatus).toBe('Complete');
    expect(response.body.reportedFacts).toHaveLength(2);
    expect(response.body.aiInferences).toHaveLength(1);
    expect(response.body.matchedVerifiedResources.length).toBeGreaterThanOrEqual(2);
    expect(response.body.matchedVerifiedResources[0].contactNumber).toBe('112');
    expect(response.body.modalitiesUsed).toEqual({
      hasText: true,
      imageCount: 1,
      hasAudio: true,
    });
    expect(response.body.safetyNotice).toContain('Safety Notice');

    expect(generateContent).toHaveBeenCalledTimes(1);
    const callArgs = generateContent.mock.calls[0]?.[0];
    expect(callArgs.contents[0].parts).toHaveLength(3);
    expect(callArgs.contents[0].parts[1]).toEqual({
      inlineData: {
        mimeType: 'image/png',
        data: VALID_PNG_BUFFER.toString('base64'),
      },
    });
    expect(callArgs.contents[0].parts[2]).toEqual({
      inlineData: {
        mimeType: 'audio/webm',
        data: VALID_WEBM_BUFFER.toString('base64'),
      },
    });
  });

  it('rejects empty submissions with 400 VALIDATION_ERROR', async () => {
    const mockClient: GeminiContentClient = {
      generateContent: vi.fn(),
    };
    const app = createApp({ geminiClient: mockClient });

    const response = await request(app).post('/api/analyze').send({
      description: '   ',
      language: 'en',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects invalid image MIME types and spoofed file signatures', async () => {
    const mockClient: GeminiContentClient = {
      generateContent: vi.fn(),
    };
    const app = createApp({ geminiClient: mockClient });

    const invalidTypeRes = await request(app)
      .post('/api/analyze')
      .field('description', 'Road accident description')
      .attach('images', Buffer.from('plain text'), {
        filename: 'note.txt',
        contentType: 'text/plain',
      });

    expect(invalidTypeRes.status).toBe(400);
    expect(invalidTypeRes.body.error.code).toBe('INVALID_IMAGE_TYPE');

    const spoofedSigRes = await request(app)
      .post('/api/analyze')
      .field('description', 'Road accident description')
      .attach('images', Buffer.from('<script>alert(1)</script>'), {
        filename: 'evil.png',
        contentType: 'image/png',
      });

    expect(spoofedSigRes.status).toBe(400);
    expect(spoofedSigRes.body.error.code).toBe('INVALID_IMAGE_SIGNATURE');
  });

  it('maps Gemini rate limit errors to 429 AI_RATE_LIMITED without mocking success', async () => {
    const rateLimitError = Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 });
    const mockClient: GeminiContentClient = {
      generateContent: vi.fn().mockRejectedValue(rateLimitError),
    };
    const app = createApp({ geminiClient: mockClient });

    const response = await request(app).post('/api/analyze').send({
      description: 'Flood water entering homes',
      language: 'en',
    });

    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe('AI_RATE_LIMITED');
  });

  it('maps malformed Gemini JSON responses to 502 AI_INVALID_RESPONSE', async () => {
    const mockClient: GeminiContentClient = {
      generateContent: vi.fn().mockResolvedValue({ text: 'not valid json {' }),
    };
    const app = createApp({ geminiClient: mockClient });

    const response = await request(app).post('/api/analyze').send({
      description: 'Medical emergency reported',
      language: 'en',
    });

    expect(response.status).toBe(502);
    expect(response.body.error.code).toBe('AI_INVALID_RESPONSE');
  });

  it('maps AbortError timeouts to 504 AI_TIMEOUT', async () => {
    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const mockClient: GeminiContentClient = {
      generateContent: vi.fn().mockRejectedValue(abortErr),
    };
    const app = createApp({ geminiClient: mockClient });

    const response = await request(app).post('/api/analyze').send({
      description: 'Gas leak odor in alley',
      language: 'en',
    });

    expect(response.status).toBe(504);
    expect(response.body.error.code).toBe('AI_TIMEOUT');
  });

  it('enforces the 4 MB total media budget when running on Vercel serverless', async () => {
    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = '1';

    try {
      const app = createApp({ geminiClient: { generateContent: vi.fn() } });
      const largeValidWebm = Buffer.concat([
        VALID_WEBM_BUFFER,
        Buffer.alloc(4 * 1024 * 1024 + 512),
      ]);

      const response = await request(app)
        .post('/api/analyze')
        .field('description', 'Audio report exceeding serverless payload')
        .attach('audio', largeValidWebm, {
          filename: 'large.webm',
          contentType: 'audio/webm',
        });

      expect(response.status).toBe(413);
      expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
    } finally {
      if (prevVercel === undefined) {
        delete process.env.VERCEL;
      } else {
        process.env.VERCEL = prevVercel;
      }
    }
  });

  it('retries transient 503 errors and falls back to the secondary Gemini model cleanly', async () => {
    const unavailableError = Object.assign(new Error('This model is currently experiencing high demand.'), {
      status: 503,
    });
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(unavailableError)
      .mockRejectedValueOnce(unavailableError)
      .mockResolvedValueOnce({
        text: `\`\`\`json\n${buildValidMockGeminiResponse()}\n\`\`\``,
      });

    const app = createApp({ geminiClient: { generateContent } });

    const response = await request(app).post('/api/analyze').send({
      description: 'Two cars collided near flyover exit.',
      language: 'en',
    });

    expect(response.status).toBe(200);
    expect(generateContent).toHaveBeenCalledTimes(3);
    expect(generateContent.mock.calls[0]?.[0].model).toBe('gemini-2.5-flash');
    expect(generateContent.mock.calls[2]?.[0].model).toBe('gemini-2.5-flash-lite');
    expect(response.body.modelUsed).toBe('gemini-2.5-flash-lite');
  });

  it('maps exhausted 503 high-demand errors to 503 AI_SERVICE_UNAVAILABLE', async () => {
    const unavailableError = Object.assign(new Error('UNAVAILABLE: high demand'), {
      status: 503,
    });
    const app = createApp({
      geminiClient: { generateContent: vi.fn().mockRejectedValue(unavailableError) },
    });

    const response = await request(app).post('/api/analyze').send({
      description: 'Passenger collapsed at transit platform.',
      language: 'en',
    });

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('AI_SERVICE_UNAVAILABLE');
  });

  it('handles safety-blocked Gemini responses gracefully with 422 AI_SAFETY_BLOCKED', async () => {
    const app = createApp({
      geminiClient: {
        generateContent: vi.fn().mockResolvedValue({
          text: '',
          candidates: [{ finishReason: 'SAFETY' }],
          promptFeedback: { blockReason: 'SAFETY' },
        }),
      },
    });

    const response = await request(app).post('/api/analyze').send({
      description: 'Sensitive incident report text',
      language: 'en',
    });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('AI_SAFETY_BLOCKED');
    expect(response.body.error.message).toContain('112');
  });

  it('maps Gemini 400 INVALID_ARGUMENT media errors to 400 AI_UNSUPPORTED_INPUT', async () => {
    const invalidArgErr = Object.assign(new Error('Unable to process input image.'), {
      status: 400,
    });
    const app = createApp({
      geminiClient: { generateContent: vi.fn().mockRejectedValue(invalidArgErr) },
    });

    const response = await request(app).post('/api/analyze').send({
      description: 'Image submission with unreadable visual encoding.',
      language: 'en',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('AI_UNSUPPORTED_INPUT');
  });

  it('maps Gemini 401/403 errors to 502 AI_AUTHENTICATION_ERROR and invalid schema payloads to 502 AI_INVALID_RESPONSE', async () => {
    const authErr = Object.assign(new Error('PERMISSION_DENIED'), { status: 403 });
    const appAuthFail = createApp({
      geminiClient: { generateContent: vi.fn().mockRejectedValue(authErr) },
    });

    const authRes = await request(appAuthFail).post('/api/analyze').send({
      description: 'Medical emergency',
      language: 'en',
    });
    expect(authRes.status).toBe(502);
    expect(authRes.body.error.code).toBe('AI_AUTHENTICATION_ERROR');

    const appBadSchema = createApp({
      geminiClient: {
        generateContent: vi.fn().mockResolvedValue({
          text: JSON.stringify({ incidentTitle: 'Incomplete keys only' }),
        }),
      },
    });

    const schemaRes = await request(appBadSchema).post('/api/analyze').send({
      description: 'Flood in street',
      language: 'en',
    });
    expect(schemaRes.status).toBe(502);
    expect(schemaRes.body.error.code).toBe('AI_INVALID_RESPONSE');
  });

  it('supports Hindi output and safetyNotice when language is set to hi', async () => {
    const hindiPayload = buildValidMockGeminiResponse({
      incidentTitle: 'बाढ़ की स्थिति',
      classification: 'Flood',
      urgency: 'Critical',
    });
    const app = createApp({
      geminiClient: { generateContent: vi.fn().mockResolvedValue({ text: hindiPayload }) },
    });

    const res = await request(app).post('/api/analyze').send({
      description: 'नहर गली में जलभराव हो गया है',
      language: 'hi',
      location: 'वाराणसी',
    });

    expect(res.status).toBe(200);
    expect(res.body.language).toBe('hi');
    expect(res.body.safetyNotice).toContain('सुरक्षा सूचना');
  });

  it('rejects too-short descriptions without media attachments with 400 VALIDATION_ERROR', async () => {
    const app = createApp({ geminiClient: { generateContent: vi.fn() } });
    const res = await request(app).post('/api/analyze').send({
      description: 'hi',
      language: 'en',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('supports all six emergency categories and Unknown Emergency cleanly', async () => {
    const categories = [
      'Road Accident',
      'Flood',
      'Medical Emergency',
      'Missing Person',
      'Food Shortage',
      'Public Safety',
      'Unknown Emergency',
    ] as const;

    for (const cat of categories) {
      const payload = buildValidMockGeminiResponse({
        classification: cat,
        urgency: cat === 'Unknown Emergency' ? 'Assessment Incomplete' : 'High',
        assessmentStatus: cat === 'Unknown Emergency' ? 'Assessment Incomplete' : 'Complete',
        structuredReport: {
          incidentTitle: `${cat} Brief`,
          category: cat,
          urgency: cat === 'Unknown Emergency' ? 'Assessment Incomplete' : 'High',
          locationSummary: 'Delhi',
          executiveSummary: 'Summary',
          keyFactsReported: ['Fact'],
          aiInferences: ['Inference'],
          immediateActions: ['Call 112'],
          recommendedServices: ['112 ERSS'],
        },
      });
      const app = createApp({
        geminiClient: { generateContent: vi.fn().mockResolvedValue({ text: payload }) },
      });

      const res = await request(app).post('/api/analyze').send({
        description: `Synthetic emergency scenario covering ${cat} incident details.`,
        language: 'en',
        categoryHint: cat,
      });

      expect(res.status).toBe(200);
      expect(res.body.classification).toBe(cat);
      expect(res.body.matchedVerifiedResources.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('handles primary retry success, MAX_TOKENS truncation, empty text, timeout message, and missing API key', async () => {
    const transientErr = Object.assign(new Error('high demand'), { status: 503 });
    const retryRecoverClient: GeminiContentClient = {
      generateContent: vi
        .fn()
        .mockRejectedValueOnce(transientErr)
        .mockResolvedValueOnce({ text: buildValidMockGeminiResponse() }),
    };
    const retryRes = await request(createApp({ geminiClient: retryRecoverClient }))
      .post('/api/analyze')
      .send({ description: 'Flood water rising fast', language: 'en' });
    expect(retryRes.status).toBe(200);
    expect(retryRes.body.modelUsed).toBe('gemini-2.5-flash');

    const truncatedApp = createApp({
      geminiClient: {
        generateContent: vi.fn().mockResolvedValue({
          text: '{"incidentTitle":"Cut off',
          candidates: [{ finishReason: 'MAX_TOKENS' }],
        }),
      },
    });
    const truncatedRes = await request(truncatedApp)
      .post('/api/analyze')
      .send({ description: 'Long flood description', language: 'en' });
    expect(truncatedRes.status).toBe(502);
    expect(truncatedRes.body.error.message).toContain('truncated');

    const emptyApp = createApp({
      geminiClient: { generateContent: vi.fn().mockResolvedValue({ text: '   ' }) },
    });
    const emptyRes = await request(emptyApp)
      .post('/api/analyze')
      .send({ description: 'Medical emergency at market', language: 'en' });
    expect(emptyRes.status).toBe(502);
    expect(emptyRes.body.error.code).toBe('AI_INVALID_RESPONSE');

    const timeoutMsgApp = createApp({
      geminiClient: { generateContent: vi.fn().mockRejectedValue(new Error('Upstream request timed out')) },
    });
    const timeoutRes = await request(timeoutMsgApp)
      .post('/api/analyze')
      .send({ description: 'Road accident nearby', language: 'en' });
    expect(timeoutRes.status).toBe(504);

    const prevKey = env.GEMINI_API_KEY;
    env.GEMINI_API_KEY = undefined;
    try {
      const noKeyRes = await request(createApp())
        .post('/api/analyze')
        .send({ description: 'Public safety incident', language: 'en' });
      expect(noKeyRes.status).toBe(503);
      expect(noKeyRes.body.error.code).toBe('GEMINI_NOT_CONFIGURED');
    } finally {
      env.GEMINI_API_KEY = prevKey;
    }
  });

  it('validates body field constraints, empty optional fields, audio-only prompts, and oversized Multer uploads', async () => {
    const longTextApp = createApp({ geminiClient: { generateContent: vi.fn() } });
    const badBodyRes = await request(longTextApp).post('/api/analyze').send({
      description: 'Valid',
      language: 'fr',
    });
    expect(badBodyRes.status).toBe(400);
    expect(badBodyRes.body.error.code).toBe('VALIDATION_ERROR');

    // Too many fields in multipart triggers LIMIT_FIELD_COUNT -> UPLOAD_ERROR
    const reqTooManyFields = request(longTextApp).post('/api/analyze');
    for (let i = 0; i < 12; i += 1) {
      reqTooManyFields.field(`f${i}`, 'val');
    }
    const tooManyRes = await reqTooManyFields;
    expect(tooManyRes.status).toBe(400);
    expect(tooManyRes.body.error.code).toBe('UPLOAD_ERROR');

    // Malformed multipart header triggers non-Multer parsing error -> UPLOAD_ERROR
    const brokenMultipart = await request(longTextApp)
      .post('/api/analyze')
      .set('Content-Type', 'multipart/form-data; boundary=broken')
      .send('not-a-valid-multipart-stream');
    expect(brokenMultipart.status).toBe(400);
    expect(brokenMultipart.body.error.code).toBe('UPLOAD_ERROR');

    // Empty optional fields + audio-only input + oversized string clamping normalization
    const longTitle = 'A'.repeat(210);
    const audioOnlyPayload = buildValidMockGeminiResponse({
      incidentTitle: longTitle,
      reportedFacts: ['', '   ', 'Caller speaking in Hindi'],
      recommendedServiceTypes: [
        { serviceType: 'S'.repeat(200), reason: 'R'.repeat(450), priority: 'Immediate' },
      ],
      structuredReport: {
        incidentTitle: longTitle,
        category: 'Road Accident',
        urgency: 'High',
        locationSummary: 'L'.repeat(260),
        executiveSummary: 'E'.repeat(1600),
        keyFactsReported: ['Fact'],
        aiInferences: ['Inf'],
        immediateActions: ['Call 112'],
        recommendedServices: ['EMS'],
      },
    });
    const audioApp = createApp({
      geminiClient: { generateContent: vi.fn().mockResolvedValue({ text: audioOnlyPayload }) },
    });

    const audioOnlyRes = await request(audioApp)
      .post('/api/analyze')
      .field('description', '')
      .field('language', 'en')
      .field('categoryHint', '')
      .field('audioDurationSeconds', '')
      .attach('audio', VALID_WEBM_BUFFER, { filename: 'note.webm', contentType: 'audio/webm' });

    expect(audioOnlyRes.status).toBe(200);
    expect(audioOnlyRes.body.modalitiesUsed).toEqual({
      hasText: false,
      imageCount: 0,
      hasAudio: true,
    });
    expect(audioOnlyRes.body.incidentTitle.length).toBeLessThanOrEqual(180);
    expect(audioOnlyRes.body.reportedFacts).toEqual(['Caller speaking in Hindi']);
  });

  it('maps generic upstream 500/unknown errors cleanly and respects aborted timeout before retry', async () => {
    const nonTransientApp = createApp({
      geminiClient: { generateContent: vi.fn().mockRejectedValue('Unknown upstream failure') },
    });
    const errRes = await request(nonTransientApp)
      .post('/api/analyze')
      .send({ description: 'Fire alarm activated', language: 'en' });
    expect(errRes.status).toBe(502);
    expect(errRes.body.error.code).toBe('AI_SERVICE_ERROR');
  });

  it('aborts retry cleanly when timeout signal fires mid-backoff or remaining deadline < 3000ms', async () => {
    const prevKey = env.GEMINI_API_KEY;
    const prevTimeout = env.GEMINI_TIMEOUT_MS;
    env.GEMINI_API_KEY = 'test-synthetic-key';

    try {
      // 1) Signal aborts during the 450ms backoff sleep
      env.GEMINI_TIMEOUT_MS = 5000;
      const customController = new AbortController();
      vi.spyOn(globalThis, 'AbortController').mockImplementationOnce(function MockAbortController() {
        return customController;
      } as unknown as typeof AbortController);
      const transientErr = Object.assign(new Error('Service unavailable'), { status: 503 });
      const abortingClient: GeminiContentClient = {
        generateContent: vi.fn().mockImplementation(async () => {
          setTimeout(() => customController.abort(), 50);
          throw transientErr;
        }),
      };

      await expect(
        analyzeEmergencyWithGemini(
          { description: 'Road accident', language: 'en', location: '', images: [], audio: null },
          abortingClient,
        ),
      ).rejects.toThrow(/temporarily experiencing high demand/i);
      expect(abortingClient.generateContent).toHaveBeenCalledTimes(1);

      // Also exercise non-record entry inside recommendedServiceTypes during schema validation
      const invalidRecApp = createApp({
        geminiClient: {
          generateContent: vi.fn().mockResolvedValue({
            text: buildValidMockGeminiResponse({
              recommendedServiceTypes: ['invalid-non-record-entry'],
            }),
          }),
        },
      });
      const invalidRecRes = await request(invalidRecApp)
        .post('/api/analyze')
        .send({ description: 'Road accident', language: 'en' });
      expect(invalidRecRes.status).toBe(502);
      expect(invalidRecRes.body.error.code).toBe('AI_INVALID_RESPONSE');

      // 2) Remaining budget < 3000ms after primary retry skips fallback model
      env.GEMINI_TIMEOUT_MS = 3100;
      const exhaustedClient: GeminiContentClient = {
        generateContent: vi.fn().mockRejectedValue(transientErr),
      };

      await expect(
        analyzeEmergencyWithGemini(
          { description: 'Road accident', language: 'en', location: '', images: [], audio: null },
          exhaustedClient,
        ),
      ).rejects.toThrow(/temporarily experiencing high demand/i);
      expect(exhaustedClient.generateContent).toHaveBeenCalledTimes(2);
    } finally {
      env.GEMINI_API_KEY = prevKey;
      env.GEMINI_TIMEOUT_MS = prevTimeout;
      vi.restoreAllMocks();
    }
  });
});
