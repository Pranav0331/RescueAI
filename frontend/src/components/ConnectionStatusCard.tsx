import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Server } from 'lucide-react';
import type { ConnectionState, HealthStatus } from '../types/health';
import { formatTimestamp, formatUptime } from '../utilities/formatters';

interface ConnectionStatusCardProps {
  connectionState: ConnectionState;
  health: HealthStatus | null;
  errorMessage: string | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

const STATUS_DISPLAY: Record<
  ConnectionState,
  {
    label: string;
    badgeClass: string;
    description: string;
  }
> = {
  checking: {
    label: 'Checking connection',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-900',
    description: 'Verifying connectivity to the Express backend API...',
  },
  connected: {
    label: 'Backend connected',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    description: 'Frontend and backend are communicating cleanly via /api/health.',
  },
  disconnected: {
    label: 'Backend unavailable',
    badgeClass: 'border-red-200 bg-red-50 text-red-900',
    description: 'Could not reach the backend API. Confirm the server is running.',
  },
};

export function ConnectionStatusCard({
  connectionState,
  health,
  errorMessage,
  isRefreshing,
  onRefresh,
}: ConnectionStatusCardProps) {
  const statusInfo = STATUS_DISPLAY[connectionState];

  return (
    <section
      aria-labelledby="connection-status-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Server className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 id="connection-status-heading" className="text-base font-semibold text-slate-900">
            System &amp; Backend Connection Status
          </h2>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRefreshing ? 'Checking...' : 'Refresh status'}</span>
        </button>
      </div>

      <div aria-live="polite" className="mt-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium ${statusInfo.badgeClass}`}
          >
            {connectionState === 'connected' && (
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            )}
            {connectionState === 'disconnected' && (
              <AlertTriangle className="h-4 w-4 text-red-700" aria-hidden="true" />
            )}
            {connectionState === 'checking' && (
              <Loader2 className="h-4 w-4 animate-spin text-sky-700" aria-hidden="true" />
            )}
            <span>{statusInfo.label}</span>
          </span>

          <p className="text-sm text-slate-600">{statusInfo.description}</p>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            Error: {errorMessage}
          </p>
        )}

        {health && (
          <dl className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">Service</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {health.service} (v{health.version})
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Environment
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{health.environment}</dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                API Uptime
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {formatUptime(health.uptimeSeconds)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Gemini Key Status
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {health.geminiConfigured
                  ? `Configured on server${health.geminiModel ? ` (${health.geminiModel})` : ''}`
                  : 'Not configured (GEMINI_API_KEY missing)'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Last Verified
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {formatTimestamp(health.timestamp)}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
