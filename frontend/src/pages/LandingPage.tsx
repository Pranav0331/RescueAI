import {
  Activity,
  ArrowRight,
  Car,
  ClipboardList,
  HeartPulse,
  PackageOpen,
  ShieldAlert,
  UserSearch,
  Waves,
} from 'lucide-react';
import { ConnectionStatusCard } from '../components/ConnectionStatusCard';
import { RescueLogo } from '../components/RescueLogo';
import { useHealthCheck } from '../hooks/useHealthCheck';
import type { EmergencyCategory } from '../types/emergency';
import type { AppRoute } from '../types/navigation';

interface LandingPageProps {
  onNavigate: (route: AppRoute, options?: { categoryHint?: EmergencyCategory }) => void;
}

const CATEGORY_CARDS: readonly {
  category: EmergencyCategory;
  description: string;
  icon: typeof Car;
}[] = [
  {
    category: 'Road Accident',
    description: 'Highway collisions, injured motorists, lane obstructions, and vehicle fires.',
    icon: Car,
  },
  {
    category: 'Flood',
    description: 'Rising water levels, stranded households, electrical risks, and evacuation routing.',
    icon: Waves,
  },
  {
    category: 'Medical Emergency',
    description: 'Sudden trauma, breathing distress, burns, or urgent pre-hospital triage.',
    icon: HeartPulse,
  },
  {
    category: 'Missing Person',
    description: 'Last-seen timelines, visual descriptions, and structured local alert briefs.',
    icon: UserSearch,
  },
  {
    category: 'Food Shortage',
    description: 'Isolated communities needing clean drinking water, rations, and supply access.',
    icon: PackageOpen,
  },
  {
    category: 'Public Safety',
    description: 'Gas leaks, downed power lines, structural hazards, and crowd safety incidents.',
    icon: ShieldAlert,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Report',
    description:
      'Capture fragmented emergency updates through text, scene photos, screenshots, or voice notes in English or Hindi.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Analyze',
    description:
      'Structure urgency levels, identify secondary hazards, highlight missing details, and outline step-by-step actions.',
    icon: Activity,
  },
  {
    step: '03',
    title: 'Act',
    description:
      'Review responder guidance and export clean, shareable incident briefs for emergency coordination.',
    icon: ArrowRight,
  },
] as const;

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { connectionState, health, errorMessage, isRefreshing, refresh } = useHealthCheck();

  return (
    <div className="space-y-16 pb-16">
      {/* Deep Navy Hero */}
      <section className="border-b border-slate-800 bg-[#0B1528] text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs font-medium text-slate-200">
                <RescueLogo className="h-5 w-5" />
                <span>RescueAI · PromptWars x Nexora Hackathon</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-tight">
                Turning Information Into Life-Saving Action.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                RescueAI transforms chaotic text messages, field photos, and voice notes into
                structured urgency assessments, safety recommendations, uncertainty warnings, and
                shareable emergency briefs.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/analyze')}
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                >
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  <span>Analyze an Emergency</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/resources')}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
                >
                  <span>Explore Emergency Resources</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-6 lg:col-span-5">
              <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
                Platform Readiness · Phase 4
              </h2>
              <ul className="mt-4 space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>
                    Multimodal Gemini triage (text, images, voice/audio in English, Hindi, and Hinglish) with AI safety guardrails.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>
                    Curated verified India emergency directory (including 112 ERSS) + optional location-based map search.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>
                    Interactive Action Center with redaction and Hindi-capable PDF, JSON, Copy, Share, and Print exports.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Step Explanation: Report, Analyze, Act */}
      <section aria-labelledby="how-it-works-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 id="how-it-works-heading" className="text-2xl font-bold tracking-tight text-slate-900">
            How RescueAI Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Built to turn fragmented crisis updates into clear, accountable decisions under pressure.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-widest text-slate-400">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Emergency Categories */}
      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 id="categories-heading" className="text-2xl font-bold tracking-tight text-slate-900">
              Supported Emergency Categories
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Select any category to open the Emergency Analysis Dashboard with that triage context.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/reports')}
            className="inline-flex min-h-10 items-center gap-1.5 self-start text-sm font-semibold text-red-700 hover:text-red-800 hover:underline sm:self-auto"
          >
            <span>View sample reports</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.category}
                type="button"
                onClick={() => onNavigate('/analyze', { categoryHint: card.category })}
                className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-red-300 hover:shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{card.category}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                  <span>Open triage workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Backend Status + Safety Disclaimer */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <ConnectionStatusCard
          connectionState={connectionState}
          health={health}
          errorMessage={errorMessage}
          isRefreshing={isRefreshing}
          onRefresh={refresh}
        />

        <div
          role="note"
          className="rounded-2xl border border-slate-300 bg-slate-100 p-5 text-sm text-slate-800"
        >
          <p className="font-semibold text-slate-950">Important Safety Disclaimer</p>
          <p className="mt-1 leading-relaxed text-slate-700">
            RescueAI assists with organizing unstructured crisis details and preparing clear briefs.
            It is not a medical device or an emergency dispatch service. In life-threatening
            situations, contact your local official emergency services immediately.
          </p>
        </div>
      </section>
    </div>
  );
}
