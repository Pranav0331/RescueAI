import { AlertCircle, LocateFixed, MapPin } from 'lucide-react';
import type { RefObject } from 'react';
import type { UseGeolocationResult } from '../../hooks/useGeolocation';

interface LocationInputFieldProps {
  inputId: string;
  errorId?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  name?: string;
  label: string;
  optionalTag?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  geolocation: UseGeolocationResult;
  gpsLabel: string;
  gpsLoadingLabel: string;
  validationError?: string;
  compact?: boolean;
}

/**
 * Shared accessible location text input paired with optional browser GPS capture.
 */
export function LocationInputField({
  inputId,
  errorId,
  inputRef,
  name,
  label,
  optionalTag,
  placeholder,
  value,
  onChange,
  geolocation,
  gpsLabel,
  gpsLoadingLabel,
  validationError,
  compact = false,
}: LocationInputFieldProps) {
  const heightClass = compact ? 'min-h-11 py-2 text-sm' : 'min-h-12 py-2.5 text-base sm:text-sm';

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className={`block font-semibold ${compact ? 'text-xs text-slate-800' : 'text-sm text-slate-900'}`}
        >
          {label}{' '}
          {optionalTag && <span className="font-normal text-slate-600">{optionalTag}</span>}
        </label>

        <button
          type="button"
          onClick={geolocation.requestLocation}
          disabled={geolocation.status === 'requesting'}
          className={
            compact
              ? 'inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline disabled:opacity-60'
              : 'inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60'
          }
        >
          <LocateFixed className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
          <span>{geolocation.status === 'requesting' ? gpsLoadingLabel : gpsLabel}</span>
        </button>
      </div>

      <div className="relative">
        <MapPin
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="text"
          value={value}
          aria-invalid={validationError ? 'true' : undefined}
          aria-describedby={validationError && errorId ? errorId : undefined}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`${heightClass} w-full rounded-xl border bg-white pr-4 pl-10 text-slate-900 placeholder:text-slate-500 ${
            validationError ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
          }`}
        />
      </div>

      {geolocation.errorMessage && (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950"
        >
          {geolocation.errorMessage}
        </p>
      )}

      {validationError && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}
    </div>
  );
}
