import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceRecording } from '../types/emergency';
import { validateAudioFile } from '../utilities/validation';

export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'recorded' | 'error';

export interface UseVoiceRecorderResult {
  status: RecorderStatus;
  recording: VoiceRecording | null;
  elapsedSeconds: number;
  errorMessage: string | null;
  isSupported: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  attachAudioFile: (file: File) => void;
  clearRecording: () => void;
}

function getPreferredMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  for (const type of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function mapMediaError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return 'Microphone permission was denied. Enable microphone access in your browser site settings, upload an audio file, or describe the emergency in text above.';
      case 'NotFoundError':
      case 'DevicesNotFoundError':
        return 'No microphone device was detected on this device. You can upload an audio file or submit a written description or images.';
      case 'NotReadableError':
        return 'The microphone is currently in use by another application. Close other audio apps and try again.';
      default:
        return `Unable to start audio capture (${error.message || error.name}).`;
    }
  }
  return 'Voice recording could not be started on this browser.';
}

function extensionFromMime(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'm4a';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('wav')) return 'wav';
  if (mimeType.includes('mpeg')) return 'mp3';
  return 'webm';
}

export function useVoiceRecorder(): UseVoiceRecorderResult {
  const isSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [recording, setRecording] = useState<VoiceRecording | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const recordingUrlRef = useRef<string | null>(null);

  const stopStreamTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const revokeExistingUrl = useCallback(() => {
    if (recordingUrlRef.current) {
      URL.revokeObjectURL(recordingUrlRef.current);
      recordingUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
      clearTimer();
      stopStreamTracks();
      revokeExistingUrl();
    };
  }, [clearTimer, revokeExistingUrl, stopStreamTracks]);

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setStatus('error');
      setErrorMessage(
        'Browser audio recording is not supported here. Please upload an audio file or enter your emergency details in text.',
      );
      return;
    }

    setErrorMessage(null);
    setStatus('requesting');
    revokeExistingUrl();
    setRecording(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = getPreferredMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setElapsedSeconds(0);

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        clearTimer();
        stopStreamTracks();

        const durationSeconds = Math.max(
          1,
          Math.round((Date.now() - startedAtRef.current) / 1000),
        );
        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: finalType });
        const blobUrl = URL.createObjectURL(audioBlob);
        recordingUrlRef.current = blobUrl;

        setRecording({
          blob: audioBlob,
          fileName: `voice-report.${extensionFromMime(finalType)}`,
          blobUrl,
          mimeType: finalType,
          durationSeconds,
          sizeBytes: audioBlob.size,
        });
        setStatus('recorded');
      };

      recorder.onerror = () => {
        clearTimer();
        stopStreamTracks();
        setStatus('error');
        setErrorMessage('Recording interrupted unexpectedly. Please try again or use text input.');
      };

      recorder.start();
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 500);
    } catch (error) {
      clearTimer();
      stopStreamTracks();
      setStatus('error');
      setErrorMessage(mapMediaError(error));
    }
  }, [clearTimer, isSupported, revokeExistingUrl, stopStreamTracks]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }, []);

  const attachAudioFile = useCallback(
    (file: File) => {
      const validationError = validateAudioFile(file);
      if (validationError) {
        setStatus('error');
        setErrorMessage(validationError);
        return;
      }

      clearTimer();
      stopStreamTracks();
      revokeExistingUrl();
      setErrorMessage(null);

      const blobUrl = URL.createObjectURL(file);
      recordingUrlRef.current = blobUrl;

      setRecording({
        blob: file,
        fileName: file.name,
        blobUrl,
        mimeType: file.type || 'audio/webm',
        durationSeconds: 0,
        sizeBytes: file.size,
      });
      setStatus('recorded');
    },
    [clearTimer, revokeExistingUrl, stopStreamTracks],
  );

  const clearRecording = useCallback(() => {
    clearTimer();
    stopStreamTracks();
    revokeExistingUrl();
    setRecording(null);
    setElapsedSeconds(0);
    setErrorMessage(null);
    setStatus('idle');
  }, [clearTimer, revokeExistingUrl, stopStreamTracks]);

  return {
    status,
    recording,
    elapsedSeconds,
    errorMessage,
    isSupported,
    startRecording,
    stopRecording,
    attachAudioFile,
    clearRecording,
  };
}
