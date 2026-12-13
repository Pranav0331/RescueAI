import { AlertCircle, Loader2, MapPin, Send, Sparkles } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import {
  DEMO_INPUT_PRESETS,
  EMERGENCY_CATEGORIES,
} from '../../services/demoAnalysisService';
import type {
  EmergencyAnalysisInput,
  EmergencyCategory,
  SupportedLanguage,
  UploadedImage,
} from '../../types/emergency';
import {
  type AnalysisFormErrors,
  MAX_DESCRIPTION_LENGTH,
  validateAnalysisInput,
} from '../../utilities/validation';
import { ImageDropzone } from './ImageDropzone';
import { VoiceRecorderPanel } from './VoiceRecorderPanel';

interface EmergencyInputFormProps {
  initialCategoryHint?: EmergencyCategory;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (input: EmergencyAnalysisInput) => Promise<void>;
}

export function EmergencyInputForm({
  initialCategoryHint,
  isSubmitting,
  submitError,
  onSubmit,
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

  const handleAddImages = (newImages: UploadedImage[]) => {
    setImages((prev) => [...prev, ...newImages]);
    setErrors((prev) => ({ ...prev, description: undefined }));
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

  const handleLoadDemoPreset = (category: EmergencyCategory) => {
    const preset = DEMO_INPUT_PRESETS[category];
    setCategoryHint(category);
    setDescription(preset.description);
    setLocation(preset.location);
    setErrors({});
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
            Provide text, scene images, or a voice recording. Avoid entering sensitive personal IDs or financial data.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
          <span>Demo Preview Engine</span>
        </div>
      </div>

      {/* Optional Demo Preset Loader */}
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Quick Demonstration Scenarios (Optional)
        </p>
        <div className="flex flex-wrap gap-2">
          {EMERGENCY_CATEGORIES.map((category) => {
            const isSelected = categoryHint === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleLoadDemoPreset(category)}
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
          Preferred Report Language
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
          <span className="text-xs text-slate-500 tabular-nums">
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
          placeholder="Describe what happened, immediate hazards, number of people affected, and visible injuries or blockages..."
          onChange={(event) => {
            setDescription(event.target.value);
            if (errors.description) {
              setErrors((prev) => ({ ...prev, description: undefined }));
            }
          }}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 sm:text-sm ${
            errors.description ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
          }`}
        />

        <p id={descriptionHelpId} className="text-xs text-slate-500">
          Minimum 15 characters if submitting text without images or audio. Do not include Aadhaar numbers, passwords, or private medical IDs.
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

      {/* Optional Location */}
      <div className="space-y-2">
        <label htmlFor={locationId} className="block text-sm font-semibold text-slate-900">
          Incident Location <span className="font-normal text-slate-500">(Optional)</span>
        </label>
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
            placeholder="Landmark, highway marker, intersection, or ward name"
            onChange={(event) => {
              setLocation(event.target.value);
              if (errors.location) {
                setErrors((prev) => ({ ...prev, location: undefined }));
              }
            }}
            className={`min-h-12 w-full rounded-xl border bg-white py-2.5 pr-4 pl-10 text-base text-slate-900 placeholder:text-slate-400 sm:text-sm ${
              errors.location ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
            }`}
          />
        </div>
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

      {/* Voice Recorder */}
      <VoiceRecorderPanel recorder={recorder} />

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Phase 2 outputs clearly labeled demonstration analysis. Live Gemini API analysis activates in Phase 3.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Preparing Demonstration Brief...</span>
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
  );
}
