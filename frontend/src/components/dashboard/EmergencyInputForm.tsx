import {
  AlertCircle,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  Send,
  Shield,
  Sparkles,
} from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import type {
  EmergencyAnalysisInput,
  EmergencyCategory,
  SupportedLanguage,
  UploadedImage,
} from '../../types/emergency';
import {
  SAMPLE_SCENARIO_INPUTS,
  SELECTABLE_CATEGORIES,
} from '../../utilities/sampleInputs';
import {
  type AnalysisFormErrors,
  MAX_COMBINED_MEDIA_BYTES,
  MAX_DESCRIPTION_LENGTH,
  getTotalMediaBytes,
  validateAnalysisInput,
} from '../../utilities/validation';
import { formatFileSize } from '../../utilities/formatters';
import { EmergencyQuickBar } from '../EmergencyQuickBar';
import { ImageDropzone } from './ImageDropzone';
import { VoiceRecorderPanel } from './VoiceRecorderPanel';

interface EmergencyInputFormProps {
  initialCategoryHint?: EmergencyCategory;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (input: EmergencyAnalysisInput) => Promise<void>;
  onRetry?: () => Promise<void>;
}

export function EmergencyInputForm({
  initialCategoryHint,
  isSubmitting,
  submitError,
  onSubmit,
  onRetry,
}: EmergencyInputFormProps) {
  const descriptionId = useId();
  const descriptionHelpId = useId();
  const descriptionErrorId = useId();
  const locationId = useId();
  const locationErrorId = useId();

  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
  const locationRef = useRef<HTMLInputElement | null>(null);

  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [location, setLocation] = useState('');
  const [categoryHint, setCategoryHint] = useState<EmergencyCategory | undefined>(
    initialCategoryHint,
  );
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [errors, setErrors] = useState<AnalysisFormErrors>({});

  const recorder = useVoiceRecorder();
  const geolocation = useGeolocation();

  const imagesRef = useRef<UploadedImage[]>([]);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  useEffect(() => {
    if (initialCategoryHint) {
      setCategoryHint(initialCategoryHint);
    }
  }, [initialCategoryHint]);

  useEffect(() => {
    if (geolocation.status === 'granted' && geolocation.coords && !location.trim()) {
      setLocation(`${geolocation.coords.latitude}, ${geolocation.coords.longitude}`);
    }
  }, [geolocation.coords, geolocation.status, location]);

  const handleAddImages = (newImages: UploadedImage[]) => {
    setImages((prev) => [...prev, ...newImages]);
    setErrors((prev) => ({ ...prev, description: undefined, general: undefined }));
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  const handleLoadSample = (
    category: Exclude<EmergencyCategory, 'Unknown Emergency'>,
  ) => {
    const preset = SAMPLE_SCENARIO_INPUTS[category];
    setCategoryHint(category);
    setDescription(preset.description);
    setLocation(preset.location);
    setErrors({});
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const payload: EmergencyAnalysisInput = {
      description,
      language,
      location,
      categoryHint,
      images,
      voiceRecording: recorder.recording,
    };

    const validationErrors = validateAnalysisInput(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.description) {
        descriptionRef.current?.focus();
      } else if (validationErrors.location) {
        locationRef.current?.focus();
      }
      return;
    }

    setErrors({});
    await onSubmit(payload);
  };

  return (
    <div className="space-y-5">
      {/* Always-visible immediate emergency contact options before AI analysis */}
      <EmergencyQuickBar />

      <form
        onSubmit={(event) => void handleFormSubmit(event)}
        noValidate
        aria-labelledby="analysis-form-heading"
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="analysis-form-heading" className="text-lg font-bold text-slate-900">
              Emergency Intake &amp; Multimodal Evidence
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Submit English, Hindi, or mixed Hinglish text alongside photos or audio for structured triage.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            <Sparkles className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>Gemini Multimodal API</span>
          </div>
        </div>

        {/* Optional Sample Input Loader */}
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            Quick Synthetic Test Inputs (Optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {SELECTABLE_CATEGORIES.map((category) => {
              const isSelected = categoryHint === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleLoadSample(category)}
                  className={`inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'border-[#0B1528] bg-[#0B1528] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Selector */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-900">
            Preferred Output Language
          </legend>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 has-checked:border-[#0B1528] has-checked:bg-[#0B1528]/5 has-checked:text-slate-950">
              <input
                type="radio"
                name="report-language"
                value="en"
                checked={language === 'en'}
                onChange={() => setLanguage('en')}
                className="h-4 w-4 accent-red-600"
              />
              <span>English</span>
            </label>

            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 has-checked:border-[#0B1528] has-checked:bg-[#0B1528]/5 has-checked:text-slate-950">
              <input
                type="radio"
                name="report-language"
                value="hi"
                checked={language === 'hi'}
                onChange={() => setLanguage('hi')}
                className="h-4 w-4 accent-red-600"
              />
              <span lang="hi">हिन्दी (Hindi)</span>
            </label>
          </div>
        </fieldset>

        {/* Emergency Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={descriptionId} className="block text-sm font-semibold text-slate-900">
              Emergency Description
            </label>
            <span className="text-xs text-slate-600 tabular-nums">
              {description.length} / {MAX_DESCRIPTION_LENGTH}
            </span>
          </div>

          <textarea
            ref={descriptionRef}
            id={descriptionId}
            name="description"
            rows={5}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            aria-invalid={errors.description ? 'true' : undefined}
            aria-describedby={
              errors.description ? `${descriptionHelpId} ${descriptionErrorId}` : descriptionHelpId
            }
            placeholder="Describe what happened in English, Hindi, or Hinglish—include hazards, people affected, and visible blockages..."
            onChange={(event) => {
              setDescription(event.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 sm:text-sm ${
              errors.description ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
            }`}
          />

          <p id={descriptionHelpId} className="text-xs text-slate-600">
            Avoid entering personal IDs (Aadhaar, passwords, bank numbers). Insufficient details will be flagged as Assessment Incomplete rather than assumed safe.
          </p>

          {errors.description && (
            <p
              id={descriptionErrorId}
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        {/* Optional Location + Optional Browser Geolocation */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={locationId} className="block text-sm font-semibold text-slate-900">
              City, State, or Incident Location{' '}
              <span className="font-normal text-slate-500">(Optional)</span>
            </label>

            <button
              type="button"
              onClick={geolocation.requestLocation}
              disabled={geolocation.status === 'requesting'}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60"
            >
              <LocateFixed className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
              <span>
                {geolocation.status === 'requesting'
                  ? 'Detecting location...'
                  : 'Use current GPS (Optional)'}
              </span>
            </button>
          </div>

          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={locationRef}
              id={locationId}
              name="location"
              type="text"
              value={location}
              aria-invalid={errors.location ? 'true' : undefined}
              aria-describedby={errors.location ? locationErrorId : undefined}
              placeholder="City, state, highway marker (e.g., NH-48), or landmark"
              onChange={(event) => {
                setLocation(event.target.value);
                if (errors.location) {
                  setErrors((prev) => ({ ...prev, location: undefined }));
                }
              }}
              className={`min-h-12 w-full rounded-xl border bg-white py-2.5 pr-4 pl-10 text-base text-slate-900 placeholder:text-slate-500 sm:text-sm ${
                errors.location ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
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

          {errors.location && (
            <p
              id={locationErrorId}
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.location}</span>
            </p>
          )}
        </div>

        {/* Image Upload */}
        <ImageDropzone
          images={images}
          onAddImages={handleAddImages}
          onRemoveImage={handleRemoveImage}
        />

        {/* Voice / Audio Input */}
        <VoiceRecorderPanel recorder={recorder} />

        {(images.length > 0 || recorder.recording !== null) && (
          <p className="text-xs text-slate-600 tabular-nums">
            Total media payload:{' '}
            <span
              className={
                getTotalMediaBytes(images, recorder.recording) > MAX_COMBINED_MEDIA_BYTES
                  ? 'font-semibold text-red-700'
                  : 'font-semibold text-slate-900'
              }
            >
              {formatFileSize(getTotalMediaBytes(images, recorder.recording))}
            </span>{' '}
            / 4 MB combined limit
          </p>
        )}

        {errors.general && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errors.general}</span>
          </div>
        )}

        {/* Clear Privacy Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-900">Privacy &amp; AI Processing:</strong>{' '}
            Submitted text, images, and audio are sent over HTTPS to the RescueAI backend and
            processed by Google Gemini solely to generate your triage brief. Media is processed in
            memory and not stored on disk; reports stay in your active browser session unless you
            export them.
          </p>
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{submitError}</span>
            </div>

            {onRetry && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onRetry()}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50 sm:self-auto"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry Analysis</span>
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-600">
            Location permission is optional. Call 112 above anytime without waiting.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analyzing with Gemini (Call 112 if urgent)...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Analyze Emergency</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
