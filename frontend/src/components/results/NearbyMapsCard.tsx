import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { GeolocationCoords } from '../../hooks/useGeolocation';
import { buildNearbyMapLinks } from '../../utilities/locationHelpers';

interface NearbyMapsCardProps {
  locationText?: string | null;
  coords?: GeolocationCoords | null;
}

export function NearbyMapsCard({ locationText, coords }: NearbyMapsCardProps) {
  const links = buildNearbyMapLinks(locationText, coords);
  const scopeLabel = coords
    ? `GPS coordinates (${coords.latitude}, ${coords.longitude})`
    : locationText?.trim()
      ? `"${locationText.trim()}"`
      : 'India (general search — enter city or enable optional GPS for local results)';

  return (
    <section
      aria-labelledby="nearby-maps-heading"
      className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 id="nearby-maps-heading" className="text-base font-bold text-slate-900">
            Nearby Facility Search on Google Maps
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Search scope: <span className="font-semibold text-slate-800">{scopeLabel}</span>
          </p>
        </div>
      </div>

      <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
        <strong className="font-semibold text-slate-900">External Map Search Notice:</strong>{' '}
        These links open live Google Maps queries and are{' '}
        <strong>distinct from RescueAI&apos;s independently verified directory</strong>. RescueAI
        does not fabricate or guarantee distances, bed availability, or travel times.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {links.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-14 flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-slate-300 hover:bg-slate-100"
          >
            <div className="flex items-center justify-between gap-2">
              <Navigation className="h-4 w-4 text-red-700" aria-hidden="true" />
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </div>
            <div className="mt-2">
              <p className="text-xs font-bold text-slate-900">{item.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{item.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
