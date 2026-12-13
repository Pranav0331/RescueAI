# RescueAI — Hackathon Submission

## Project Title
**RescueAI — Intelligent Emergency Response System**  
*Turning Information Into Life-Saving Action.*

## Short Project Description
RescueAI is a Gemini-powered multimodal web application that turns unstructured emergency descriptions, scene photos, and voice audio in English, Hindi, or Hinglish into structured triage briefs, interactive action checklists, curated verified India emergency contacts (`112`), and exportable reports.

## Detailed Solution Description
During real-world crises—road crashes, urban flooding, sudden medical distress, gas leaks, or missing-person alerts—bystanders and volunteers often share fragmented, noisy updates across text, images, and audio. RescueAI structures that chaos into an actionable coordination brief without delaying emergency help:

1. **Immediate Help First**: One-tap official India emergency call links (`112`, `100`, `108`, `101`) are prominently displayed before, during, and after AI analysis.
2. **Multimodal Intake**: Users can submit English, Hindi (Devanagari), or mixed Hinglish text, drag-and-drop up to 4 scene images/screenshots, and record browser voice notes or upload audio files, plus optional manual location or browser GPS.
3. **Structured Gemini Triage & Safety Guardrails**: The Express backend invokes `gemini-2.5-flash` via `@google/genai` with JSON schema enforcement (`responseJsonSchema`) and untrusted-data prompt-injection boundaries (`<UNTRUSTED_USER_REPORT>`). Post-generation guardrails (`safetyGuard.ts`) remove unsafe ignition/flare advice near leaks, prevent untrained-rescue hazards, enforce Step 1 dispatch for High/Critical incidents, and convert insufficient inputs into an explicit **`Assessment Incomplete`** state rather than `Low` urgency.
4. **Curated Verified Resource Directory**: Separate from Gemini output, RescueAI matches incidents against 11 source-verified official Government of India and statutory organization helplines (including ERSS `112`, NHAI `1033`, EMS `108`, Fire `101`, NDMA/NDRF, Women `181`, Childline `1098`, NFSA `1967`, and Indian Red Cross), paired with clearly labeled external Google Maps search links.
5. **Smart Incident Reporting**: Session-only reports support sensitive-data redaction, Hindi-capable multi-page PDF export, JSON download, plain-text copy, Web Share API sharing, and print formatting.

## Problem Statement Alignment
RescueAI directly addresses the PromptWars x Nexora Hackathon mission of transforming unstructured emergency information into structured insights, safety recommendations, verified resource connections, and shareable reports—while prioritizing safety, truthfulness, and multilingual accessibility.

## Gemini API Usage
- **SDK & Model**: Official `@google/genai` (`^3.9.0`) calling `gemini-2.5-flash` strictly from the backend (`GEMINI_API_KEY` never exposed to clients).
- **Capabilities Used**:
  - Multimodal `inlineData` analysis across text, PNG/JPEG/WebP images, and WebM/MP4/MP3/WAV/OGG audio.
  - Strict JSON schema enforcement (`responseMimeType: "application/json"`, `responseJsonSchema`) validated at runtime with Zod.
  - Bilingual English and Hindi Devanagari structured generation from English, Hindi, or Hinglish inputs.
  - Timeout (`AbortController`), transient `500`/`503` single retry, and explicit `429`/`502`/`503`/`504` error handling with zero silent mock fallbacks.

## Innovation and Uniqueness
- **Deterministic AI Safety Layer**: Goes beyond prompt engineering with post-generation guardrails (`safetyGuard.ts`) and an explicit **`Assessment Incomplete`** urgency state so ambiguous reports are never labeled safe.
- **Strict Separation of AI vs. Curated Facts**: Emergency contacts come exclusively from a source-attributed dataset (`verifiedResources.ts`) rather than LLM memory, eliminating hallucinated phone numbers.
- **Zero-Dependency Hindi PDF Export**: Renders native browser Devanagari and English typography to multi-page PDF 1.4 without shipping multi-megabyte font files.
- **Privacy by Default**: Media stays in server RAM per request, reports stay in browser session memory only, and users can redact phone numbers, emails, IDs, and GPS coordinates before sharing.

## Real-World Impact
- Reduces triage friction for witnesses, first-aid bystanders, and community volunteers across English- and Hindi-speaking populations in India.
- Prevents secondary hazards (such as ignition near fuel leaks or entering flood currents) and routes users immediately to `112` and specialized helplines like `1033` on National Highways.

## Technology Stack
- **Frontend**: React 19, Vite 7, TypeScript, Tailwind CSS v4, Lucide React
- **Backend**: Node.js 22, Express 4, TypeScript, Multer 2 (`memoryStorage`), Zod 4, Helmet, CORS, `express-rate-limit`
- **AI**: Google Gen AI SDK (`@google/genai`), `gemini-2.5-flash`
- **Testing & Deployment**: Vitest 5, Supertest, React Testing Library, multi-stage `Dockerfile`, Google Cloud Run target

## GitHub Repository URL
[https://github.com/Pranav0331/RescueAI](https://github.com/Pranav0331/RescueAI)

## Demonstration Workflow
1. Open the Landing Page (`/`) to confirm live backend connectivity (`/api/health`) and emergency category entry points.
2. Navigate to the Emergency Analysis Dashboard (`/analyze`), noting the persistent `112` / `100` / `108` / `101` emergency bar.
3. Submit a synthetic multimodal report (e.g., highway crash with a photo or Hindi flood voice/text input).
4. Review the Intelligent Action Center: `UrgencyBadge`, interactive checklist, separated Facts / Observations / AI Inferences, and matched curated India resources (`112`, `1033`).
5. Visit `/resources` to test category filters and optional location-based Google Maps links.
6. Export a redacted, Hindi-capable PDF or JSON brief from Smart Incident Reporting (`/reports` or Action Center).

## Deployment URL
**Live Production URL:** [https://rescueai-pi.vercel.app/](https://rescueai-pi.vercel.app/)  
*(Hosted on Vercel using `vercel.json` + `api/index.ts`, with `Dockerfile` preserved for Google Cloud Run.)*

## Known Limitations
- Curated directory covers pan-India national/statutory helplines rather than unverified district-level NGO rosters.
- Reports are session-scoped in memory by default (no persistent cloud database yet).
- Vercel Serverless functions impose a 4.5 MB request body limit (client image compression and a 4 MB combined media cap handle standard photos and short voice clips; larger audio requires Cloud Run).
- Automated Chrome screenshot capture was unavailable because Chrome remote debugging (`DevToolsActivePort`) was not active on the host.
