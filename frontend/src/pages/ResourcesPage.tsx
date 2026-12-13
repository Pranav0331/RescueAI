import { CheckCircle, Info, LifeBuoy, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { EmergencyCategory } from '../types/emergency';
import type { AppRoute } from '../types/navigation';

interface ResourceDirectoryBlueprint {
  id: string;
  title: string;
  category: EmergencyCategory;
  roleDescription: string;
  dataNeededWhenCalling: string[];
}

const RESOURCE_BLUEPRINTS: readonly ResourceDirectoryBlueprint[] = [
  {
    id: 'bp-ems',
    title: 'Emergency Medical Services & Trauma Dispatch',
    category: 'Medical Emergency',
    roleDescription:
      'Coordinates ambulance transport, pre-hospital stabilization guidance, and hospital trauma readiness.',
    dataNeededWhenCalling: [
      'Exact address, landmark, or highway kilometer marker',
      'Consciousness, breathing status, and visible bleeding',
      'Approximate age group and number of affected individuals',
    ],
  },
  {
    id: 'bp-road',
    title: 'Traffic Police & Highway Emergency Patrol',
    category: 'Road Accident',
    roleDescription:
      'Manages lane closures, crash perimeter safety, vehicle extrication coordination, and ambulance corridor access.',
    dataNeededWhenCalling: [
      'Direction of travel and nearest exit or intersection',
      'Number and type of vehicles involved (fuel leak or fire risk)',
      'Whether occupants are trapped inside vehicles',
    ],
  },
  {
    id: 'bp-flood',
    title: 'Municipal Disaster & Flood Rescue Control',
    category: 'Flood',
    roleDescription:
      'Coordinates water rescue boats, drainage clearance, power-grid shutoff, and municipal relief shelters.',
    dataNeededWhenCalling: [
      'Current water level (ankle, knee, waist, or rising rapidly)',
      'Floor level, headcount, and mobility limitations of residents',
      'Nearby electrical hazards or downed utility poles',
    ],
  },
  {
    id: 'bp-missing',
    title: 'Local Police Missing Persons & Community Desk',
    category: 'Missing Person',
    roleDescription:
      'Initiates official search logs, reviews public CCTV/transit corridors, and coordinates verified community alerts.',
    dataNeededWhenCalling: [
      'Exact last-seen time, location, and direction of travel',
      'Clothing description and recent clear photograph',
      'Urgent medical or communication needs',
    ],
  },
  {
    id: 'bp-food',
    title: 'Civil Supplies & Emergency Relief Distribution',
    category: 'Food Shortage',
    roleDescription:
      'Plans emergency potable water, dry rations, and infant/elderly supply routing to isolated neighborhoods.',
    dataNeededWhenCalling: [
      'Number of households or individuals requiring urgent relief',
      'Road accessibility and safe drop-off landmarks',
      'Special dietary, infant formula, or clean water needs',
    ],
  },
  {
    id: 'bp-safety',
    title: 'Fire, Gas Utility & Public Safety Dispatch',
    category: 'Public Safety',
    roleDescription:
      'Responds to active fires, hazardous gas leaks, downed power lines, and unstable structures.',
    dataNeededWhenCalling: [
      'Nature of hazard (smoke, chemical/gas odor, sparking wires)',
      'Proximity to residences, schools, or crowded venues',
      'Safe upwind access path for emergency crews',
    ],
  },
];

const FILTER_OPTIONS: readonly ('All' | EmergencyCategory)[] = [
  'All',
  'Road Accident',
  'Flood',
  'Medical Emergency',
  'Missing Person',
  'Food Shortage',
  'Public Safety',
];

interface ResourcesPageProps {
  onNavigate: (route: AppRoute, options?: { categoryHint?: EmergencyCategory }) => void;
}

export function ResourcesPage({ onNavigate }: ResourcesPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<'All' | EmergencyCategory>('All');

  const visibleBlueprints =
    selectedFilter === 'All'
      ? RESOURCE_BLUEPRINTS
      : RESOURCE_BLUEPRINTS.filter((item) => item.category === selectedFilter);

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
          Emergency Resources
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Emergency Response Guidance &amp; Directory Architecture
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Prepare essential incident details for official responders and review how RescueAI will
          connect verified regional resources once backend directory integration ships in Phase 3.
        </p>
      </div>

      {/* Explicit Integration Status Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-bold">Live Verified Directory Pending Phase 3 Integration</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            To uphold strict accuracy and safety standards, RescueAI does not display unverified
            or placeholder phone numbers, NGOs, or verification badges. Live location-matched
            official directories will be connected via the backend in Phase 3. In an active
            emergency, always contact your official local emergency number directly.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Filter by Emergency Category
        </p>
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isActive = selectedFilter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedFilter(option)}
                className={`inline-flex min-h-10 items-center rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'border-[#0B1528] bg-[#0B1528] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visibleBlueprints.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">
                  <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.category}</span>
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  Phase 3 Directory Slot
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{item.roleDescription}</p>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <CheckCircle className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  <span>Information Responders Need First</span>
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {item.dataNeededWhenCalling.map((point, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onNavigate('/analyze', { categoryHint: item.category })}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Prepare {item.category} Brief
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Verification Governance Note */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#0B1528]" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            How Phase 3 Resource Verification Will Work
          </h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Before surfacing any hotline, shelter, or relief organization in production, Phase 3 will
          require verified source attribution, regional jurisdiction matching, and explicit
          last-checked timestamps on the backend—never unverified client-side placeholders.
        </p>
      </section>
    </div>
  );
}
