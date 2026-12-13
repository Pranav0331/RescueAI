import type {
  AnalyzeEmergencyInput,
  GeminiAnalysisPayload,
} from '../types/analyze.js';

const FUEL_OR_VEHICLE_PATTERN =
  /\b(leak|leaking|fuel|petrol|diesel|gas|lpg|cng|oil|spill|smoke|smoking|collision|crash|accident|vehicle|car|truck)\b/i;

const UNSAFE_FLARE_PATTERN =
  /\b(flare|flares|open flame|open fire|lighter|matches|matchstick|torch)\b/i;

const NEGATED_FLARE_PATTERN =
  /\b(never|do not|don't|avoid|no)\b[^.?!]{0,40}\b(flare|flares|open flame|open fire|lighter|matches|ignition)\b/i;

const DANGEROUS_RESCUE_PATTERN =
  /\b(enter the burning|go inside the burning|enter the collapsed|touch the downed|touch downed wire|swim into flood|wade into deep|confront the attacker)\b/i;

const NEGATED_DANGEROUS_PATTERN =
  /\b(never|do not|don't|avoid)\b[^.?!]{0,40}\b(enter|go inside|touch|swim|wade|confront)\b/i;

const EMERGENCY_CONTACT_PATTERN =
  /\b(112|100|101|102|108|911|emergency service|emergency responder|ambulance|police|fire brigade|fire service|dispatch|आपातकालीन|पुलिस|एम्बुलेंस|अग्निशमन)\b/i;

function sanitizeFlaresNearHazard(
  items: string[],
  isFuelOrVehicleContext: boolean,
  isHindi: boolean,
): string[] {
  if (!isFuelOrVehicleContext) return items;

  let modified = false;
  const sanitized = items.map((item) => {
    if (UNSAFE_FLARE_PATTERN.test(item) && !NEGATED_FLARE_PATTERN.test(item)) {
      modified = true;
      return isHindi
        ? 'सड़क पर केवल परावर्तक चेतावनी त्रिकोण (reflective triangles) का उपयोग करें — रिसाव या वाहन के पास कभी भी फ्लेयर, माचिस या खुली आग का उपयोग न करें।'
        : 'Use reflective warning triangles or hazard lights only — never use flares, open flames, or ignition sources near vehicles or suspected fuel/gas leaks.';
    }
    return item;
  });

  if (modified) {
    return sanitized;
  }

  return items;
}

function sanitizeDangerousRescueSteps(items: string[], isHindi: boolean): string[] {
  return items.map((item) => {
    if (DANGEROUS_RESCUE_PATTERN.test(item) && !NEGATED_DANGEROUS_PATTERN.test(item)) {
      return isHindi
        ? 'अप्रशिक्षित व्यक्ति खतरनाक क्षेत्र (आग, ढही हुई इमारत, गहरे पानी या टूटे बिजली के तार) में प्रवेश न करें; प्रशिक्षित बचाव दल की प्रतीक्षा करें।'
        : 'Do not enter hazardous structures, flood currents, or downed-wire zones without professional training; wait for trained emergency responders from a safe perimeter.';
    }
    return item;
  });
}

function isInsufficientInput(
  input: AnalyzeEmergencyInput,
  payload: GeminiAnalysisPayload,
): boolean {
  if (payload.classification === 'Unknown Emergency') {
    return true;
  }

  const hasMedia = input.images.length > 0 || input.audio !== null;
  const textLen = input.description.trim().length;
  return !hasMedia && textLen < 20;
}

/**
 * Enforces deterministic AI safety guardrails on Gemini structured responses:
 * - Blocks flare/ignition recommendations near vehicle or fuel/gas leak hazards.
 * - Prevents silent "Low" urgency classification when information is insufficient/uncertain.
 * - Removes unsafe untrained rescue directives.
 * - Ensures immediate emergency-service contact comes first for High/Critical incidents.
 */
export function enforceSafetyGuardrails(
  payload: GeminiAnalysisPayload,
  input: AnalyzeEmergencyInput,
): GeminiAnalysisPayload {
  const isHindi = input.language === 'hi';
  const combinedText = `${input.description} ${payload.situationSummary} ${payload.potentialRisks.join(' ')}`;
  const isFuelOrVehicleContext = FUEL_OR_VEHICLE_PATTERN.test(combinedText);

  let immediateSafetyPrecautions = sanitizeFlaresNearHazard(
    payload.immediateSafetyPrecautions,
    isFuelOrVehicleContext,
    isHindi,
  );
  let actionPlan = sanitizeFlaresNearHazard(
    payload.actionPlan,
    isFuelOrVehicleContext,
    isHindi,
  );
  let immediateActions = sanitizeFlaresNearHazard(
    payload.structuredReport.immediateActions,
    isFuelOrVehicleContext,
    isHindi,
  );

  immediateSafetyPrecautions = sanitizeDangerousRescueSteps(
    immediateSafetyPrecautions,
    isHindi,
  );
  actionPlan = sanitizeDangerousRescueSteps(actionPlan, isHindi);
  immediateActions = sanitizeDangerousRescueSteps(immediateActions, isHindi);

  if (
    isFuelOrVehicleContext &&
    !immediateSafetyPrecautions.some((p) => NEGATED_FLARE_PATTERN.test(p) || /ignition|spark|चिंगारी|आग/i.test(p))
  ) {
    immediateSafetyPrecautions = [
      isHindi
        ? 'संभावित ईंधन या गैस रिसाव के पास माचिस, लाइटर, फ्लेयर या किसी भी चिंगारी वाले स्रोत का उपयोग न करें।'
        : 'Keep flares, open flames, cigarettes, and ignition sources strictly away from vehicles or suspected fuel/gas leaks.',
      ...immediateSafetyPrecautions,
    ].slice(0, 10);
  }

  // Never classify insufficient or ambiguous reports as "Low" urgency
  let urgency = payload.urgency;
  let assessmentStatus = payload.assessmentStatus;
  let structuredUrgency = payload.structuredReport.urgency;

  if (isInsufficientInput(input, payload) && (urgency === 'Low' || assessmentStatus === 'Assessment Incomplete')) {
    urgency = 'Assessment Incomplete';
    assessmentStatus = 'Assessment Incomplete';
    structuredUrgency = 'Assessment Incomplete';
  }

  // Ensure Step 1 prioritizes professional emergency help for High/Critical incidents
  if (
    (urgency === 'Critical' || urgency === 'High') &&
    actionPlan.length > 0 &&
    !EMERGENCY_CONTACT_PATTERN.test(actionPlan[0])
  ) {
    const emergencyStep = isHindi
      ? 'तत्काल 112 या स्थानीय पुलिस/एम्बुलेंस/अग्निशमन आपातकालीन सेवाओं को कॉल करें; AI विश्लेषण की प्रतीक्षा न करें।'
      : 'Call 112 (or local police, ambulance, or fire emergency dispatch) immediately—do not wait for further analysis.';
    actionPlan = [emergencyStep, ...actionPlan].slice(0, 10);
  }

  // Ensure observations explicitly note when no media was attached
  let observations = payload.observations;
  if (input.images.length === 0 && input.audio === null) {
    const noMediaNote = isHindi
      ? 'कोई फोटो या ऑडियो साक्ष्य संलग्न नहीं किया गया; मूल्यांकन केवल उपयोगकर्ता द्वारा दिए गए पाठ पर आधारित है।'
      : 'No image or audio evidence was attached; observations reflect user-submitted text only.';
    if (!observations.some((o) => /no image|no audio|text only|कोई फोटो/i.test(o))) {
      observations = [...observations, noMediaNote].slice(0, 10);
    }
  }

  return {
    ...payload,
    urgency,
    assessmentStatus,
    observations,
    immediateSafetyPrecautions,
    actionPlan,
    structuredReport: {
      ...payload.structuredReport,
      urgency: structuredUrgency,
      immediateActions,
    },
  };
}
