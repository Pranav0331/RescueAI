import type { GeolocationCoords } from '../hooks/useGeolocation';

export interface MapSearchLink {
  id: string;
  label: string;
  description: string;
  url: string;
}

export function buildNearbyMapLinks(
  locationText?: string | null,
  coords?: GeolocationCoords | null,
): MapSearchLink[] {
  const cleanLocation = locationText?.trim() ?? '';
  const querySuffix = coords
    ? `near ${coords.latitude},${coords.longitude}`
    : cleanLocation
      ? `near ${cleanLocation}`
      : 'near me India';

  const makeUrl = (term: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${term} ${querySuffix}`)}`;

  return [
    {
      id: 'maps-hospital',
      label: 'Hospitals & Trauma Centers',
      description: 'Search nearby emergency hospitals on Google Maps',
      url: makeUrl('emergency hospital'),
    },
    {
      id: 'maps-police',
      label: 'Police Stations',
      description: 'Search nearby police stations on Google Maps',
      url: makeUrl('police station'),
    },
    {
      id: 'maps-fire',
      label: 'Fire Stations',
      description: 'Search nearby fire brigade stations on Google Maps',
      url: makeUrl('fire station'),
    },
    {
      id: 'maps-shelter',
      label: 'Relief Shelters & Community Centers',
      description: 'Search nearby shelters or relief centers on Google Maps',
      url: makeUrl('emergency shelter community hall'),
    },
  ];
}
