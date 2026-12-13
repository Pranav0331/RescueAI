import { Cloud, Cpu, Lock, ShieldCheck } from 'lucide-react';
import { ConnectionStatusCard } from '../components/ConnectionStatusCard';
import { useHealthCheck } from '../hooks/useHealthCheck';
import type { AppRoute } from '../types/navigation';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

const ARCHITECTURE_PILLARS = [
  {
    title: 'Privacy-First & Minimal Data',
    description:
      'RescueAI avoids collecting unnecessary personal identifiers such as government IDs, passwords, or private account profiles during emergency intake.',
    icon: Lock,
  },
  {
    title: 'Server-Side Credential Isolation',
    description:
      'All Gemini API calls execute exclusively through the Express backend and serverless API handler using server-side environment variables—never exposed in browser bundles.',
    icon: ShieldCheck,
  },
  {
    title: 'Multimodal Triage Pipeline',
    description:
      'Combines unstructured English, Hindi, and Hinglish text, scene photos, and voice audio into transparent urgency levels, safety warnings, action checklists, and shareable briefs.',
    icon: Cpu,
  },
  {
    title: 'Serverless & Container Portable',
    description:
      'Built as a lean TypeScript workspace deployed on Vercel Serverless Functions alongside a Cloud Run-compatible multi-stage Dockerfile.',
    icon: Cloud,
  },
] as const;

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { connectionState, health, errorMessage, isRefreshing, refresh } = useHealthCheck();

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
          About RescueAI
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Architecture, Safety Principles &amp; Roadmap
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Built for the PromptWars x Nexora Hackathon, RescueAI bridges the gap between chaotic
          real-world emergency reports and structured, shareable coordination briefs.
        </p>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {ARCHITECTURE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-slate-900">{pillar.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pillar.description}</p>
            </article>
          );
        })}
      </div>

      {/* Architecture Milestones */}
      <section
        aria-labelledby="roadmap-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 id="roadmap-heading" className="text-lg font-bold text-slate-900">
          System Capabilities
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <li className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <span className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
              Active · Foundation &amp; Security
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900">Hardened Full-Stack API</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              React + Vite + Express + TypeScript workspace, `/api/health`, Helmet/CORS/rate limiting,
              Zod validation, magic-byte file verification, and Cloud Run + Vercel parity.
            </p>
          </li>

          <li className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <span className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
              Active · Multimodal AI
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900">Gemini Analysis &amp; Guardrails</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Server-side Google Gemini analysis with model fallback, prompt-injection defense, safety
              guardrails, and explicit separation of reported facts vs. AI inferences.
            </p>
          </li>

          <li className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <span className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
              Active · Response &amp; Export
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900">Action Center &amp; Verified Directory</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Curated India emergency contacts (112 ERSS), optional location-based map search,
              interactive checklists, redaction, and Hindi-capable PDF/JSON/share exports.
            </p>
          </li>
        </ol>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => onNavigate('/analyze')}
            className="inline-flex min-h-10 items-center rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            Try the Emergency Analysis Dashboard
          </button>
        </div>
      </section>

      <ConnectionStatusCard
        connectionState={connectionState}
        health={health}
        errorMessage={errorMessage}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />
    </div>
  );
}
