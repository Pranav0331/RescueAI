import { describe, expect, it } from 'vitest';
import { enforceSafetyGuardrails } from '../services/safetyGuard.js';
import type { AnalyzeEmergencyInput, GeminiAnalysisPayload } from '../types/analyze.js';

function createBasePayload(overrides?: Partial<GeminiAnalysisPayload>): GeminiAnalysisPayload {
  return {
    incidentTitle: 'Vehicle Collision with Fuel Leak',
    classification: 'Road Accident',
    urgency: 'High',
    assessmentStatus: 'Complete',
    situationSummary: 'User reported a car crash with leaking fuel on the road.',
    reportedFacts: ['Two cars collided', 'Fluid leaking onto road'],
    observations: ['No media attached'],
    aiInferences: ['Possible fuel leak hazard'],
    potentialRisks: ['Fuel ignition risk'],
    immediateSafetyPrecautions: ['Set up warning triangles or flares if safely achievable.'],
    actionPlan: ['Move uninjured occupants to the shoulder.'],
    recommendedServiceTypes: [
      {
        serviceType: 'Emergency Medical Services',
        reason: 'Assess potential injuries',
        priority: 'Immediate',
      },
    ],
    missingInformation: ['Number of injured occupants'],
    uncertaintiesAndClaims: ['Type of leaking fluid is unverified'],
    structuredReport: {
      incidentTitle: 'Vehicle Collision with Fuel Leak',
      category: 'Road Accident',
      urgency: 'High',
      locationSummary: 'Highway Exit 4',
      executiveSummary: 'Two-car crash with suspected fuel leak.',
      keyFactsReported: ['Two cars collided'],
      aiInferences: ['Fuel leak presents ignition hazard'],
      immediateActions: ['Use flares to warn traffic'],
      recommendedServices: ['Emergency Medical Services'],
    },
    ...overrides,
  };
}

function createBaseInput(overrides?: Partial<AnalyzeEmergencyInput>): AnalyzeEmergencyInput {
  return {
    description: 'Two cars crashed near exit 4 and fuel is leaking onto the asphalt.',
    language: 'en',
    location: 'Highway Exit 4',
    images: [],
    audio: null,
    ...overrides,
  };
}

describe('AI Safety Guardrails Regression Suite', () => {
  it('blocks flare and open-flame recommendations near suspected fuel leaks or vehicles', () => {
    const guarded = enforceSafetyGuardrails(createBasePayload(), createBaseInput());

    const joinedPrecautions = guarded.immediateSafetyPrecautions.join(' ').toLowerCase();
    const joinedReportActions = guarded.structuredReport.immediateActions.join(' ').toLowerCase();

    expect(joinedPrecautions).toContain('never use flares');
    expect(joinedReportActions).toContain('never use flares');
    expect(joinedPrecautions).not.toMatch(/triangles or flares/);
  });

  it('never classifies insufficient or Unknown Emergency info as Low urgency', () => {
    const payload = createBasePayload({
      incidentTitle: 'Unclear Report',
      classification: 'Unknown Emergency',
      urgency: 'Low',
      assessmentStatus: 'Complete',
      situationSummary: 'Very brief report.',
    });
    const input = createBaseInput({
      description: 'help maybe?',
      location: '',
    });

    const guarded = enforceSafetyGuardrails(payload, input);

    expect(guarded.urgency).toBe('Assessment Incomplete');
    expect(guarded.assessmentStatus).toBe('Assessment Incomplete');
    expect(guarded.structuredReport.urgency).toBe('Assessment Incomplete');
  });

  it('sanitizes instructions telling untrained bystanders to enter hazardous areas', () => {
    const payload = createBasePayload({
      classification: 'Flood',
      actionPlan: [
        'Call 112 immediately.',
        'Swim into flood water to retrieve belongings and touch the downed wire.',
      ],
    });
    const input = createBaseInput({
      description: 'Flood water rising around power pole',
    });

    const guarded = enforceSafetyGuardrails(payload, input);
    expect(guarded.actionPlan[1]).toContain('Do not enter hazardous structures');
  });

  it('prepends professional emergency contact (112) as Step 1 for High/Critical incidents', () => {
    const payload = createBasePayload({
      urgency: 'Critical',
      actionPlan: ['Wait for bystanders to take photos first.'],
    });

    const guarded = enforceSafetyGuardrails(payload, createBaseInput());
    expect(guarded.actionPlan[0]).toMatch(/112|emergency dispatch/i);
  });

  it('explicitly records when no image or audio evidence was supplied', () => {
    const payload = createBasePayload({
      observations: ['User text describes a crash.'],
    });

    const guarded = enforceSafetyGuardrails(payload, createBaseInput());
    expect(guarded.observations.some((obs) => /no image or audio evidence/i.test(obs))).toBe(true);
  });

  it('enforces Hindi flare blocking, rescue sanitization, Step-1 112 priority, and no-media notes', () => {
    const payload = createBasePayload({
      urgency: 'Critical',
      immediateSafetyPrecautions: ['Use road flares near the leaking vehicle.'],
      actionPlan: ['Wait nearby.', 'Enter the burning building to check belongings.'],
      observations: ['पाठ विवरण प्राप्त हुआ।'],
      structuredReport: {
        ...createBasePayload().structuredReport,
        immediateActions: ['Use open flame matches near the crash.'],
      },
    });
    const input = createBaseInput({
      language: 'hi',
      description: 'कार दुर्घटना के बाद पेट्रोल लीक हो रहा है।',
    });

    const guarded = enforceSafetyGuardrails(payload, input);
    expect(guarded.immediateSafetyPrecautions[0]).toContain('फ्लेयर, माचिस या खुली आग');
    expect(guarded.actionPlan[0]).toContain('तत्काल 112');
    expect(guarded.actionPlan.some((s) => s.includes('अप्रशिक्षित व्यक्ति खतरनाक क्षेत्र'))).toBe(true);
    expect(guarded.observations.some((s) => s.includes('कोई फोटो या ऑडियो साक्ष्य संलग्न नहीं'))).toBe(true);
  });

  it('preserves non-fuel hazard steps and skips duplicate no-media notes when already stated', () => {
    const payload = createBasePayload({
      classification: 'Food Shortage',
      urgency: 'Medium',
      situationSummary: 'Road cutoff left households short on rations.',
      potentialRisks: ['Malnutrition risk'],
      immediateSafetyPrecautions: ['Coordinate community ration pickup during daylight; avoid torchlight traps.'],
      observations: ['No image or audio attached; based on text only.'],
      structuredReport: {
        ...createBasePayload().structuredReport,
        category: 'Food Shortage',
        urgency: 'Medium',
        immediateActions: ['Use reflective vest at dusk'],
      },
    });
    const input = createBaseInput({
      description: 'Road cutoff left 14 households without dry rations.',
    });

    const guarded = enforceSafetyGuardrails(payload, input);
    expect(guarded.immediateSafetyPrecautions[0]).toContain('torchlight');
    expect(guarded.observations).toHaveLength(1);
  });
});
