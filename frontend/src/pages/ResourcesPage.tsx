import {
  AlertCircle,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { EmergencyQuickBar } from '../components/EmergencyQuickBar';
import { NearbyMapsCard } from '../components/results/NearbyMapsCard';
import { VerifiedResourceCard } from '../components/results/VerifiedResourceCard';
import { useGeolocation } from '../hooks/useGeolocation';
import { fetchVerifiedResources } from '../services/resourceService';
import type { ResourceCategory, VerifiedResource } from '../types/emergency';
import type { AppRoute } from '../types/navigation';

const CATEGORY_FILTERS: readonly ('All' | ResourceCategory)[] = [
  'All',
  'Police',
  'Ambulance & Medical',
  'Fire & Rescue',
  'Disaster Management',
  'Women & Child Assistance',
  'Food & Shelter Assistance',
  'Official NGOs & Support',
];

interface ResourcesPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ResourcesPage({ onNavigate }: ResourcesPageProps) {
  const searchId = useId();
  const locationId = useId();

  const [selectedCategory, setSelectedCategory] = useState<'All' | ResourceCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationText, setLocationText] = useState('');
  const [resources, setResources] = useState<VerifiedResource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const geolocation = useGeolocation();

  useEffect(() => {
    if (geolocation.status === 'granted' && geolocation.coords && !locationText.trim()) {
      setLocationText(`${geolocation.coords.latitude}, ${geolocation.coords.longitude}`);
    }
  }, [geolocation.coords, geolocation.status, locationText]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    void fetchVerifiedResources(
      {
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        search: searchQuery,
        location: locationText,
      },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setResources(res.resources);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Unable to load the verified emergency resource directory.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [locationText, searchQuery, selectedCategory]);

  return (
    <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
            Verified Emergency Resource Directory · India
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Official Emergency Contacts &amp; Nearby Facility Search
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Curated from official Government of India and statutory organization portals. Separate
            from AI-generated content—zero unverified numbers or fabricated badges.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/analyze')}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-[#0B1528] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Open Emergency Triage
        </button>
      </div>

      <EmergencyQuickBar />

      {/* Search & Location Filter Controls */}
      <section
        aria-label="Directory search and location controls"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={searchId} className="block text-xs font-semibold text-slate-800">
              Search Verified Services or Helplines
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search 112, ambulance, highway, flood, women, child..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={locationId} className="block text-xs font-semibold text-slate-800">
                City, State, or Highway (Optional)
              </label>
              <button
                type="button"
                onClick={geolocation.requestLocation}
                disabled={geolocation.status === 'requesting'}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline disabled:opacity-60"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {geolocation.status === 'requesting' ? 'Locating...' : 'Use GPS'}
                </span>
              </button>
            </div>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={locationId}
                type="text"
                value={locationText}
                onChange={(event) => setLocationText(event.target.value)}
                placeholder="e.g., Delhi, Mumbai, NH-48 Highway, Bengaluru..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {geolocation.errorMessage && (
          <p
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950"
          >
            {geolocation.errorMessage}
          </p>
        )}

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            Category Filter
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex min-h-10 items-center rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'border-[#0B1528] bg-[#0B1528] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nearby Map Searches */}
      <NearbyMapsCard locationText={locationText} coords={geolocation.coords} />

      {/* Verified Directory Grid */}
      <section aria-labelledby="verified-directory-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 id="verified-directory-heading" className="text-lg font-bold text-slate-900">
              Curated Official Helplines ({resources.length})
            </h2>
          </div>
          {isLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Loading directory...</span>
            </span>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!isLoading && !errorMessage && resources.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No verified directory entries matched your search filter.
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Clear your search filter to view all official pan-India numbers, or call 112 directly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {resources.map((resource) => (
            <VerifiedResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>
    </div>
  );
}
