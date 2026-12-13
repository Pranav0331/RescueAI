import { AlertCircle, Mic, Square, Trash2 } from 'lucide-react';
import type { UseVoiceRecorderResult } from '../../hooks/useVoiceRecorder';
import { formatDuration, formatFileSize } from '../../utilities/formatters';

interface VoiceRecorderPanelProps {
  recorder: UseVoiceRecorderResult;
}

export function VoiceRecorderPanel({ recorder }: VoiceRecorderPanelProps) {
  const {
    status,
    recording,
    elapsedSeconds,
    errorMessage,
    isSupported,
    startRecording,
    stopRecording,
    clearRecording,
  } = recorder;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Voice Note Capture (Optional)
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Record spoken emergency context directly in your browser. Audio stays local in Phase 2.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status !== 'recording' && (
            <button
              type="button"
              onClick={() => void startRecording()}
              disabled={status === 'requesting' || !isSupported}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Mic className="h-4 w-4 text-red-600" aria-hidden="true" />
              <span>
                {status === 'requesting'
                  ? 'Requesting mic...'
                  : recording
                    ? 'Record again'
                    : 'Start voice note'}
              </span>
            </button>
          )}

          {status === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Stop recording ({formatDuration(elapsedSeconds)})</span>
            </button>
          )}
        </div>
      </div>

      <div aria-live="polite" className="mt-3 space-y-3">
        {status === 'recording' && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" aria-hidden="true" />
            <span>Recording microphone audio... Elapsed: {formatDuration(elapsedSeconds)}</span>
          </div>
        )}

        {!isSupported && (
          <p className="text-xs text-slate-600">
            Microphone recording is unavailable in this browser environment. Please use text or image upload instead.
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {recording && (
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="mb-1.5 text-xs font-medium text-slate-700">
                Recorded audio ({formatDuration(recording.durationSeconds)} ·{' '}
                {formatFileSize(recording.sizeBytes)})
              </p>
              <audio controls src={recording.blobUrl} className="h-9 w-full">
                Your browser does not support audio playback.
              </audio>
            </div>
            <button
              type="button"
              onClick={clearRecording}
              aria-label="Remove voice recording"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
