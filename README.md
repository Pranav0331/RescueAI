# RescueAI – Intelligent Emergency Response System

Gemini-powered web application for the PromptWars x Nexora Hackathon that transforms unstructured emergency information into structured insights, safety recommendations, verified resource connections, and shareable reports.

## Architecture Overview (Phase 1 Foundation)

- **Frontend (`frontend/`)**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React
- **Backend (`backend/`)**: Node.js, Express, TypeScript, Zod validation, Helmet, CORS, rate limiting
- **Deployment Target**: Docker + Google Cloud Run (single-container production build serving `/api/*` and `frontend/dist`)

## Project Structure

```text
RescueAI/
├── backend/
│   ├── src/
│   │   ├── config/        # Environment validation (GEMINI_API_KEY, PORT, CORS_ORIGIN)
│   │   ├── middleware/    # Security, Zod request validation, 404 & global error handling
│   │   ├── routes/        # API route registration (/api/health)
│   │   ├── services/      # Health & domain service layer
│   │   ├── types/         # Shared backend TypeScript types
│   │   ├── utilities/     # AppError & redacted structured logger
│   │   └── tests/         # Backend unit & integration tests (Vitest + Supertest)
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components (Layout, ConnectionStatusCard)
│   │   ├── hooks/         # Custom React hooks (useHealthCheck)
│   │   ├── pages/         # Page views (LandingPage)
│   │   ├── services/      # API client & health service
│   │   ├── types/         # Frontend TypeScript interfaces
│   │   ├── utilities/     # Formatting helpers
│   │   └── tests/         # Frontend tests (Vitest + Testing Library)
├── .env.example           # Safe environment variable template
├── .gitignore             # Excludes secrets, node_modules, build artifacts
├── Dockerfile             # Multi-stage production container for Cloud Run
└── package.json           # Workspace scripts to run frontend & backend together
```

## Quick Start

1. **Copy environment template** (optional for Phase 1; `GEMINI_API_KEY` is used in Phase 2):

   ```bash
   cp .env.example .env
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Run frontend and backend together locally**:

   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8080/api/health`

## Available Scripts

- `npm run dev` — Run backend (`:8080`) and frontend (`:5173`) concurrently
- `npm run build` — Build both backend and frontend for production
- `npm run lint` — Run ESLint across the repository
- `npm run typecheck` — Typecheck both workspaces
- `npm test` — Run backend and frontend test suites
- `npm start` — Run the compiled backend server (serves `frontend/dist` when `NODE_ENV=production`)
