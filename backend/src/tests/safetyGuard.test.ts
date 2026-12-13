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
});
