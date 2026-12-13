import { useCallback, useEffect, useRef, useState } from 'react';

export interface GeolocationCoords {
  latitude: number;
  longitude: number;
}

export interface UseGeolocationResult {
  status: 'idle' | 'requesting' | 'granted' | 'denied' | 'error';
  coords: GeolocationCoords | null;
  errorMessage: string | null;
  requestLocation: () => void;
  clearLocation: () => void;
}

/**
 * Formats coordinates cleanly for text input fields.
 */
export function formatGeolocationCoords(coords: GeolocationCoords): string {
  return `${coords.latitude}, ${coords.longitude}`;
}

export function useGeolocation(onLocated?: (formattedCoords: string) => void): UseGeolocationResult {
  const [status, setStatus] = useState<UseGeolocationResult['status']>('idle');
  const [coords, setCoords] = useState<GeolocationCoords | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const onLocatedRef = useRef(onLocated);

  useEffect(() => {
    onLocatedRef.current = onLocated;
  }, [onLocated]);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setErrorMessage(
        'Browser location services are unavailable. Enter your city, landmark, or state manually instead.',
      );
      return;
    }

    setStatus('requesting');
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          latitude: Number(position.coords.latitude.toFixed(5)),
          longitude: Number(position.coords.longitude.toFixed(5)),
        };
        setCoords(nextCoords);
        setStatus('granted');
        onLocatedRef.current?.(formatGeolocationCoords(nextCoords));
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setStatus('denied');
          setErrorMessage(
            'Location permission was denied. You can continue using RescueAI normally by typing a city or landmark manually.',
          );
          return;
        }
        if (error.code === error.TIMEOUT) {
          setStatus('error');
          setErrorMessage(
            'Location lookup timed out. Please enter your city or area manually.',
          );
          return;
        }
        setStatus('error');
        setErrorMessage(
          'Unable to determine device location. Please enter your city or area manually.',
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  }, []);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setErrorMessage(null);
    setStatus('idle');
  }, []);

  return {
    status,
    coords,
    errorMessage,
    requestLocation,
    clearLocation,
  };
}
