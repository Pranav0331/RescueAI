# RescueAI — Intelligent Emergency Response System

**Turning Information Into Life-Saving Action.**

**Live Demo:** [https://rescueai-pi.vercel.app/](https://rescueai-pi.vercel.app/)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-rescueai--pi.vercel.app-DC2626?style=flat-square)](https://rescueai-pi.vercel.app/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-0B1528?style=flat-square)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-1E293B?style=flat-square)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-0F172A?style=flat-square)](https://react.dev/)
[![Gemini API](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-B91C1C?style=flat-square)](https://ai.google.dev/)
[![Hosted on Vercel](https://img.shields.io/badge/Hosted%20on-Vercel-000000?style=flat-square)](https://rescueai-pi.vercel.app/)

RescueAI is a multimodal emergency triage, verified resource matching, and structured incident-reporting web application built for the **PromptWars x Nexora Hackathon**. It transforms fragmented crisis messages, scene images, and voice recordings in English, Hindi, or mixed Hinglish into structured insights, prioritized action checklists, official emergency contacts, and shareable incident briefs.

---

## Table of Contents

- [Overview & Problem Statement](#overview--problem-statement)
- [Proposed Solution & Key Features](#proposed-solution--key-features)
- [Real-World Impact](#real-world-impact)
- [Technology Stack](#technology-stack)
- [Gemini API Integration & Multimodal Capabilities](#gemini-api-integration--multimodal-capabilities)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Project Folder Structure](#project-folder-structure)
- [Getting Started Locally](#getting-started-locally)
- [API Endpoint Documentation](#api-endpoint-documentation)
- [Verified Emergency Resource Directory (India)](#verified-emergency-resource-directory-india)
- [Security, Privacy & AI Safety](#security-privacy--ai-safety)
- [Testing, Performance & Accessibility Results](#testing-performance--accessibility-results)
- [Judging Criteria Alignment](#judging-criteria-alignment-promptwars-x-nexora)
- [Screenshots](#screenshots)
- [Vercel & Cloud Run Deployment](#vercel--cloud-run-deployment)
- [Future Improvements](#future-improvements)
- [Developer Information](#developer-information)

---

## Overview & Problem Statement

During road accidents, urban flooding, medical crises, gas leaks, or missing-person alerts, critical details arrive as chaotic, incomplete fragments—panicked voice notes, blurry photos, or multilingual text messages mixed with Hindi and English.

First-hand witnesses and community coordinators often struggle to:
- Separate confirmed facts from rumors or assumptions under high stress.
- Identify secondary hazards (such as electrical sparks in floodwater or ignition risks near fuel leaks).
- Locate verified official emergency numbers instead of unverified social-media contacts.
- Produce a clear, shareable brief for emergency responders or relief teams.

## Proposed Solution & Key Features

RescueAI pairs **Google Gemini (`gemini-2.5-flash`)** multimodal reasoning with deterministic safety guardrails and a **curated, source-verified India emergency directory**:

1. **Immediate Help First (Non-Blocking Safety Design)**: One-tap `tel:` emergency quick-dial controls (`112 National Emergency`, `100 Police`, `108 Ambulance`, `101 Fire`) remain visible before, during, and after AI analysis.
2. **Multimodal Emergency Intake**: Accepts English, Hindi (Devanagari), and mixed Hinglish text alongside drag-and-drop scene photos/screenshots (PNG, JPEG, WebP) and browser-recorded voice notes or uploaded audio files.
3. **Structured AI Triage & Epistemic Separation**: Separates **User-Reported Facts**, **Evidence Observations**, **AI Inferences**, **Missing Information Questions**, and **Unverified Claims & Uncertainties**.
4. **Explicit Uncertainty State**: Sparse or ambiguous inputs are flagged as **`Assessment Incomplete`** instead of being silently downgraded to `Low` urgency.
5. **Intelligent Action Center**: Interactive prioritized action checklist with completion tracking, immediate safety precautions, and location-aware verified resources.
6. **Curated Verified India Emergency Directory**: 11 official Government of India and statutory organization helplines with coverage notes, limitations, official websites, and source URLs—completely separate from AI-generated content.
7. **Location-Based Facility Search**: Manual city/state/highway input and optional browser GPS (gracefully handling denied permission) generate Google Maps search links explicitly labeled as external searches rather than verified directory entries.
8. **Smart Incident Reporting & Redaction**: Session-only reports with sensitive-data redaction (masking phone numbers, emails, IDs, and exact GPS coordinates), Hindi-capable PDF generation, JSON export, plain-text copy, Web Share API support, and print-ready formatting.

## Real-World Impact

- **Faster, Safer Triage**: Organizes unstructured witness accounts into actionable checklists within seconds while directing users to dial `112` first in life-threatening situations.
- **Multilingual Accessibility**: Bridges English, Hindi, and Hinglish reporting so language barriers do not block structured emergency documentation.
- **Misinformation Prevention**: Prevents fabricated helpline numbers, unsafe bystander rescue instructions, and ignition hazards (e.g., blocking flare suggestions near fuel leaks).

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **Backend** | Node.js 22+, Express 4, TypeScript, Multer 2 (`memoryStorage`), Zod 4 |
| **AI Engine** | Official `@google/genai` SDK (`3.9.0`), `gemini-2.5-flash` |
| **Security Middleware** | Helmet (CSP), CORS allowlist, `express-rate-limit`, magic-byte file verification |
| **Testing & Quality** | Vitest 5 (`@vitest/coverage-v8`), Supertest, React Testing Library, `axe-core` (WCAG 2.2 AA), ESLint 9 (`eslint-plugin-jsx-a11y`), TypeScript strict mode |
| **Hosting & Container** | Vercel Serverless Hosting (live at `rescueai-pi.vercel.app`) + multi-stage Alpine `Dockerfile` (Google Cloud Run compatible) |

## Gemini API Integration & Multimodal Capabilities

- **Backend-Only Execution**: All calls to Google Gemini execute in [`backend/src/services/geminiService.ts`](backend/src/services/geminiService.ts) using `GEMINI_API_KEY` loaded exclusively on the server via `v1beta`.
- **Configurable Model, Retry & Automatic Fallback**: Defaults to `gemini-2.5-flash` (`GEMINI_MODEL`) with an `AbortController` timeout (`GEMINI_TIMEOUT_MS=25000`), a `450 ms` retry on transient upstream `5xx`/network errors, and automatic fallback to `gemini-2.5-flash-lite` (`GEMINI_FALLBACK_MODEL`) during high-demand `503` spikes.
- **Schema-Enforced Structured Output**: Uses `responseMimeType: "application/json"` and `responseJsonSchema`, fenced-JSON extraction, safe bounds normalization, safety-block detection (`promptFeedback.blockReason` / `finishReason` mapped to `422 AI_SAFETY_BLOCKED`), and strict Zod runtime validation (`geminiAnalysisPayloadSchema`) before deterministic safety guardrails (`enforceSafetyGuardrails`).
- **Multimodal Inputs Supported**:
  - **Text**: Up to 4,000 characters in English, Hindi, or mixed Hinglish.
  - **Images**: Up to 4 PNG, JPEG, or WebP files (large raster images auto-compressed in the browser; `4 MB` combined media limit on Vercel Serverless), verified by MIME type and binary magic bytes.
  - **Audio**: Browser-recorded voice notes or uploaded WebM, MP4, MP3/MPEG, WAV, or OGG files (within the `4 MB` combined Vercel serverless media limit; up to 15 MB standalone Node/Cloud Run and 300 seconds metadata), verified by binary file signatures.
- **Bilingual Output**: Generates structured analysis prose in either English (`en`) or Hindi Devanagari (`hi`), and exports crisp Hindi/English PDFs via native browser `<canvas>` font shaping ([`pdfExport.ts`](frontend/src/utilities/pdfExport.ts)).

## System Architecture

```mermaid
flowchart TD
    User["User Browser (Desktop / Mobile)"] -->|"HTTPS · Text, Images, Audio, Location"| SPA["React SPA (Vite + Tailwind CSS)"]
    SPA -->|"GET /api/health"| Health["Express Health Route"]
    SPA -->|"GET /api/resources"| Resources["Curated Directory Route"]
    SPA -->|"POST /api/analyze (multipart/form-data)"| Limiter["Rate Limiter & Multer RAM Upload"]

    Limiter -->|"Magic-Byte & Zod Validation"| Service["Gemini Service (backend)"]
    Service -->|"Untrusted-Input Delimiters + JSON Schema"| Gemini["Google Gemini API (gemini-2.5-flash)"]
    Gemini -->|"Structured JSON"| Guard["Deterministic Safety Guardrails"]
    Guard -->|"Category + Location Match"| Directory["Verified India Resource Dataset"]
    Directory -->|"JSON Brief + Matched Contacts"| SPA

    SPA -->|"Client Export"| Export["PDF / JSON / Text / Print / Share (Redaction Optional)"]
```

## Application Workflow

1. **Report**: User opens `/analyze`, optionally selects a category or language (`English` / `हिन्दी`), enters a description, attaches scene images or records/uploads audio, and optionally adds a city/landmark or GPS coordinates.
2. **Analyze**: Backend validates payloads and file signatures in memory, sends multimodal parts to `gemini-2.5-flash` inside `<UNTRUSTED_USER_REPORT>` delimiters, validates the returned JSON schema, and applies safety guardrails (`safetyGuard.ts`).
3. **Match & Act**: Backend pairs the incident classification and location (e.g., National Highway context) with curated verified India contacts (`112`, `1033`, `108`, `101`, etc.). The Action Center displays the interactive checklist, safety precautions, separated facts/evidence/inferences, and nearby Google Maps links.
4. **Export & Clear**: User can inspect reports in `/reports`, mask personal identifiers with the redaction toggle, download as PDF or JSON, copy, share, print, or delete session reports.

## Project Folder Structure

```text
RescueAI/
├── backend/
│   ├── src/
│   │   ├── config/          # Zod env loader (root .env primary, backend/.env fallback)
│   │   ├── data/            # Curated verified India emergency resource dataset
│   │   ├── middleware/      # Helmet CSP, CORS, rate limiting, Multer upload, Zod validation, errors
│   │   ├── routes/          # /api/health, /api/analyze, /api/resources
│   │   ├── services/        # Gemini API integration, safety guardrails, health service
│   │   ├── tests/           # Vitest + Supertest backend test suites (36 tests)
│   │   ├── types/           # TypeScript interfaces & Zod payload schemas
│   │   ├── utilities/       # AppError, redacted logger, binary magic-byte media validators
│   │   ├── app.ts           # Express app factory & production static frontend serving
│   │   └── server.ts        # Graceful HTTP server entrypoint (0.0.0.0:PORT)
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # AppShell, EmergencyQuickBar, ConnectionStatusCard
│   │   │   ├── dashboard/   # EmergencyInputForm, ImageDropzone, VoiceRecorderPanel
│   │   │   └── results/     # AnalysisResultsView, UrgencyBadge, VerifiedResourceCard, NearbyMapsCard, ReportPreviewCard
│   │   ├── hooks/           # useHealthCheck, useRoute, useVoiceRecorder, useGeolocation, useIncidentReports
│   │   ├── pages/           # LandingPage, AnalyzePage, ResourcesPage, ReportsPage, AboutPage
│   │   ├── services/        # apiClient, analyzeService, healthService, resourceService
│   │   ├── tests/           # Vitest + RTL + axe-core frontend test suites (32 tests)
│   │   ├── types/           # Frontend TypeScript types
│   │   └── utilities/       # Formatters, validation, redaction, PDF & report export, location links
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── DEMO_SCRIPT.md       # 90–120 second hackathon demo script
│   ├── SUBMISSION.md        # Hackathon submission overview
│   └── screenshots/         # Screenshot directory and manual capture guide
├── .dockerignore
├── .env.example             # Safe environment template (no credentials)
├── .gitignore
├── Dockerfile               # Multi-stage Cloud Run container build
├── eslint.config.mjs
├── package.json             # Workspace scripts
└── tsconfig.base.json
```

## Getting Started Locally

### Prerequisites
- **Node.js** `>= 20.0.0` (developed and tested on Node `v22.23.1`)
- **npm** `>= 10`
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### Installation

```bash
git clone https://github.com/Pranav0331/RescueAI.git
cd RescueAI
npm install
```

### Environment Variables

Copy the example file to `.env` at the repository root and add your Gemini API key:

```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
| `PORT` | No | `8080` | Express server port (`0.0.0.0:PORT`) |
| `CORS_ORIGIN` | No | `http://localhost:5173` (dev) | Comma-separated CORS allowlist (empty in production for same-origin serving) |
| `GEMINI_API_KEY` | Yes (for `/api/analyze`) | — | Server-side Google Gemini API key (never prefix with `VITE_`) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Primary Gemini model ID supporting multimodal + JSON schema |
| `GEMINI_FALLBACK_MODEL` | No | `gemini-2.5-flash-lite` | Automatic fallback Gemini model used if primary encounters transient `503` unavailability |
| `GEMINI_TIMEOUT_MS` | No | `25000` | Upstream Gemini timeout in milliseconds (`3000`–`120000`) |
| `VITE_API_BASE_URL` | No | `""` | Optional frontend API origin override; defaults to Vite `/api` proxy in dev |

### Run, Build & Test Commands

```bash
# Run Express backend (:8080) and Vite frontend (:5173) together
npm run dev

# Typecheck, lint, and build both workspaces
npm run typecheck
npm run lint
npm run build

# Run all automated unit & integration tests (68 tests total: 36 backend + 32 frontend)
npm test

# Measure V8 code coverage
npx --workspace=backend vitest run --coverage
npx --workspace=frontend vitest run --coverage

# Run compiled production server (serves frontend/dist + /api/* on PORT)
NODE_ENV=production npm start
```

## API Endpoint Documentation

### `GET /api/health`
Returns service health, active Gemini model name, and non-sensitive configuration readiness.

**Response (`200 OK`)**:
```json
{
  "status": "ok",
  "service": "RescueAI API",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-13T07:46:27.459Z",
  "uptimeSeconds": 17.67,
  "geminiConfigured": true,
  "geminiModel": "gemini-2.5-flash"
}
```

### `POST /api/analyze`
Accepts `multipart/form-data` (or JSON for text-only requests) and returns a schema-validated, safety-guarded emergency brief alongside matched verified resources.

- **Form Fields**: `description` (max 4,000 chars), `language` (`en` | `hi`), `location` (optional, max 160 chars), `categoryHint` (optional), `audioDurationSeconds` (optional, max 300s).
- **Files**: `images` (up to 4 PNG/JPEG/WebP files) and `audio` (1 WebM/MP4/MP3/WAV/OGG file), capped at **`4 MB` combined media** in Vercel serverless deployments (`10 MB` image / `15 MB` audio max in standalone Node/Cloud Run).
- **Rate Limit**: 20 requests/minute per IP (`429 RATE_LIMIT_EXCEEDED`).
- **Error Codes**: `400 VALIDATION_ERROR` / `INVALID_IMAGE_TYPE` / `INVALID_IMAGE_SIGNATURE` / `INVALID_AUDIO_TYPE` / `AI_UNSUPPORTED_INPUT`, `413 PAYLOAD_TOO_LARGE` / `FILE_TOO_LARGE`, `422 AI_SAFETY_BLOCKED`, `429 AI_RATE_LIMITED`, `502 AI_INVALID_RESPONSE` / `AI_AUTHENTICATION_ERROR`, `503 GEMINI_NOT_CONFIGURED` / `AI_SERVICE_UNAVAILABLE`, `504 AI_TIMEOUT`.

### `GET /api/resources`
Returns curated verified emergency contacts for India with optional query filters:
- `category`: `Police`, `Ambulance & Medical`, `Fire & Rescue`, `Disaster Management`, `Women & Child Assistance`, `Food & Shelter Assistance`, `Official NGOs & Support`
- `emergencyCategory`: `Road Accident`, `Flood`, `Medical Emergency`, `Missing Person`, `Food Shortage`, `Public Safety`, `Unknown Emergency`
- `search`: keyword filter (max 120 chars)
- `location`: prioritizes highway helpline `1033` for highway/expressway keywords

## Verified Emergency Resource Directory (India)

All entries in [`backend/src/data/verifiedResources.ts`](backend/src/data/verifiedResources.ts) were verified directly against official Government of India and statutory organization portals on **2026-12-13**:

| Service | Category | Contact | Coverage | Official Portal / Source |
| :--- | :--- | :--- | :--- | :--- |
| **ERSS Single Emergency Number** | Unified Police / Fire / EMS | **112** | Pan-India (36 States & UTs) | [112.gov.in](https://112.gov.in/) · [mha.gov.in](https://www.mha.gov.in/) |
| **Police Emergency Control Room** | Police | **100** | Pan-India | [112.gov.in](https://112.gov.in/) · [mha.gov.in](https://www.mha.gov.in/) |
| **NHAI National Highways Helpline** | Ambulance & Medical / Road | **1033** | National Highways | [nhai.gov.in](https://nhai.gov.in/) |
| **Emergency Medical & Ambulance** | Ambulance & Medical | **108** / **102** | Participating States/UTs (NHM) | [nhm.gov.in](https://nhm.gov.in/) |
| **Fire & Rescue Services** | Fire & Rescue | **101** | Municipal & State Fire Brigades | [112.gov.in](https://112.gov.in/) · [mha.gov.in](https://www.mha.gov.in/) |
| **NDMA & SACHET Control Room** | Disaster Management | **011-26701700** (`1078`/`1070`) | Pan-India | [ndma.gov.in](https://ndma.gov.in/) · [sachet.ndma.gov.in](https://sachet.ndma.gov.in/) |
| **NDRF Control Room** | Disaster Management | **+91-9711077372** | Pan-India | [ndrf.gov.in](https://ndrf.gov.in/) |
| **Women Helpline & NCW 24x7** | Women & Child Assistance | **181** (`7827170170`) | Pan-India | [wcd.gov.in](https://wcd.gov.in/) |
| **Child Helpline (Childline)** | Women & Child Assistance | **1098** | Pan-India | [wcd.gov.in](https://wcd.gov.in/) |
| **Food Security & PDS Helpline** | Food & Shelter Assistance | **1967** (`14457`) | Pan-India | [nfsa.gov.in](https://nfsa.gov.in/) · [dfpd.gov.in](https://dfpd.gov.in/) |
| **Indian Red Cross Society HQ** | Official NGOs & Support | **+91-11-23716441** | Pan-India HQ & Branches | [indianredcross.org](https://www.indianredcross.org/) |

## Security, Privacy & AI Safety

- **Zero Exposed Secrets**: `GEMINI_API_KEY` stays strictly server-side; `.gitignore` excludes `.env*` files.
- **Upload Hardening**: Binary magic-byte signature validation for PNG, JPEG, WebP, WebM, MP4, MP3, WAV, and OGG files; all media stays in RAM (`multer.memoryStorage()`) for the single request.
- **HTTP Hardening**: Helmet CSP (`img-src 'self' data: blob:`, `media-src 'self' blob:`, `connect-src 'self'`), strict CORS returning `403 CORS_NOT_ALLOWED`, and multi-tier rate limiting.
- **Prompt Injection & Safety Guardrails**: User text and location are enclosed inside `<UNTRUSTED_USER_REPORT>` tags. Post-processing (`safetyGuard.ts`) removes flare/open-flame suggestions near fuel leaks or crashes, blocks dangerous untrained rescue directives, enforces Step 1 emergency dispatch for High/Critical incidents, and converts sparse/ambiguous inputs into `Assessment Incomplete` instead of `Low`.
- **AI Limitations**: RescueAI is an informational triage aid—not a medical diagnostic tool, emergency dispatch replacement, or guarantee of safety. Reports remain in browser session memory only and can be redacted or deleted before sharing.

## Testing, Performance & Accessibility Results

All automated checks passed (`68 / 68` tests, `0` ESLint/a11y errors, `0` npm vulnerabilities):

| Check | Command | Scope & Measured Result |
| :--- | :--- | :--- |
| **Typecheck** | `npm run typecheck` | Backend, Frontend & `api/tsconfig.json` strict TypeScript: **Passed** |
| **Lint & A11y** | `npm run lint` | ESLint 9 + `eslint-plugin-jsx-a11y` (`recommended`) across entire repo: **Passed (0 errors/warnings)** |
| **Production Build** | `npm run build` | Route-split initial bundle reduced from `336.92 kB` (`99.22 kB` gzip) -> **`257.12 kB` (`79.81 kB` gzip)** (`-19.6%` gzip); lazy chunks load on demand (`AnalyzePage` `30.31 kB`, `AnalysisResultsView` `23.78 kB`, `pdfExport` `5.76 kB`) |
| **Backend Tests & Coverage** | `npx --workspace=backend vitest run --coverage` | 8 files, **36 / 36 passed** — **90.41% statements / 91.76% lines / 83.09% branches / 87.67% functions** |
| **Frontend Tests & Coverage** | `npx --workspace=frontend vitest run --coverage` | 7 files, **32 / 32 passed** — **88.81% statements / 90.89% lines / 76.00% branches / 88.41% functions** |
| **WCAG 2.2 AA Audit** | `frontend/src/tests/a11y.test.tsx` | Automated `axe-core` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) across all 5 pages & `AnalysisResultsView`: **0 violations** |
| **Security Audit** | `npm audit` & secret scan | **0 vulnerabilities** across 541 packages; `git log -S "AIza"` & tracked-file grep clean; tracked files under `1 MB` |
| **Live Production (`https://rescueai-pi.vercel.app/`)** | `GET /api/health`, `GET /api/resources`, `POST /api/analyze` | Verified live HTTP `200 OK` on `/api/health`, `/api/resources` (`11` entries), all SPA routes, and live `POST /api/analyze` across **Road Accident, Flood, Medical Emergency, Missing Person, Food Shortage, Public Safety**, **Hindi**, **Hinglish**, **PNG image**, and **WAV audio** |

## Judging Criteria Alignment (PromptWars x NEXORA)

| Parameter | How RescueAI Addresses It |
| :--- | :--- |
| **1. Code Quality** | Modular React hooks/components/services + Express middleware/routes/services, strict TypeScript (`--noEmit`), zero lint errors, and explicit separation of AI output vs. verified resources. |
| **2. Security** | Server-only `GEMINI_API_KEY`, Helmet CSP, strict CORS (`403`), rate limiting, magic-byte file verification, `<UNTRUSTED_USER_REPORT>` prompt boundaries, deterministic safety guardrails, session-only reports with PII redaction, and `0` npm vulnerabilities. |
| **3. Efficiency** | `React.lazy` route splitting (`-19.6%` gzip initial bundle), browser image compression, cached `/api/resources` queries, and automatic `gemini-2.5-flash` -> `gemini-2.5-flash-lite` fallback during upstream `503` spikes. |
| **4. Testing** | 68 automated tests (`36` backend, `32` frontend) covering all 6 categories, Hindi/Hinglish, multimodal payloads, retries/fallbacks, safety blocks (`422`), rate limits (`429`), PDF/JSON/share exports, with `90.41%` backend / `88.81%` frontend statement coverage (`91.76%` / `90.89%` lines). |
| **5. Accessibility** | Verified with `eslint-plugin-jsx-a11y` and automated `axe-core` WCAG 2.2 AA scans (`0` violations), skip links, semantic landmarks, dialog focus management, keyboard access, high-contrast palettes, and non-color urgency badges. |
| **6. Problem Statement Alignment** | Converts unstructured English/Hindi/Hinglish text, photos, and audio into structured urgency triage, action checklists, epistemic fact/inference separation, and curated verified India resources (`112`, `108`, `101`, `1033`, NDMA, NDRF) without fabricating contacts or analysis. |

## Screenshots

Target screenshot directory: [`docs/screenshots/`](docs/screenshots/README.md)

Automated browser screenshot capture could not run in this environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable (no synthetic or placeholder screenshots were generated). After capturing the 6 views using the instructions in [`docs/screenshots/README.md`](docs/screenshots/README.md), embed them using these relative paths:

- `docs/screenshots/landing-page.png` — Landing Page (`1280x800`)
- `docs/screenshots/analysis-dashboard.png` — Emergency Analysis Dashboard (`1280x800`)
- `docs/screenshots/gemini-results.png` — Intelligent Action Center & Gemini Analysis Results (`1280x800`)
- `docs/screenshots/verified-resources.png` — Verified India Emergency Resources & Map Links (`1280x800`)
- `docs/screenshots/smart-report.png` — Smart Incident Report Preview, Redaction & Export (`1280x800`)
- `docs/screenshots/mobile-responsive.png` — Mobile Responsive View (`390x844`)

## Vercel & Cloud Run Deployment

### Primary Target: Vercel Production Hosting (Hobby Plan Compatible)

RescueAI is configured for zero-split full-stack Vercel deployment via [`vercel.json`](vercel.json) and [`api/index.ts`](api/index.ts):
- **Frontend**: Built with `npm run build` into `frontend/dist` and served directly by Vercel's edge CDN with SPA fallback (`/(.*) -> /index.html`).
- **Backend API**: Express app exported via [`api/index.ts`](api/index.ts) (`maxDuration: 30`s) serving `/api/health`, `/api/analyze`, and `/api/resources`.
- **Serverless Media Handling**: Large raster images are automatically resized/compressed client-side (`imageCompression.ts`), and the backend enforces Vercel's 4 MB combined media budget (`VERCEL=1`).

**Deploy via Vercel CLI (after `vercel login`)**:

```bash
vercel login
vercel link
vercel env add GEMINI_API_KEY production
vercel --prod
```

> **Live Production Deployment**: [https://rescueai-pi.vercel.app/](https://rescueai-pi.vercel.app/) (`GET /api/health` verified `geminiConfigured: true`, `geminiModel: "gemini-2.5-flash"`).

### Alternative Target: Google Cloud Run

RescueAI preserves its multi-stage, non-root [`Dockerfile`](Dockerfile) using `npm ci` that builds both workspaces and serves `frontend/dist` and `/api/*` from a single Express process listening on `0.0.0.0:$PORT` (default `8080`).

```bash
gcloud run deploy rescueai \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,GEMINI_MODEL=gemini-2.5-flash \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

## Future Improvements

- District- and state-level verified NGO and hospital directory expansion with automated link/source verification workflows.
- Optional user-consented cloud report persistence and shareable time-limited responder links.
- Audio duration inspection directly from uploaded audio headers on the backend.

## Developer Information

- **Developer**: Pranav Mathur (`@Pranav0331`)
- **Contact**: pranavmathur36@gmail.com
- **Repository**: [https://github.com/Pranav0331/RescueAI](https://github.com/Pranav0331/RescueAI)
- **Event**: PromptWars x Nexora Hackathon
