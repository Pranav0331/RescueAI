import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { type DragEvent, useId, useRef, useState } from 'react';
import type { UploadedImage } from '../../types/emergency';
import { formatFileSize } from '../../utilities/formatters';
import { optimizeImageForUpload } from '../../utilities/imageCompression';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGES_COUNT,
  MAX_RAW_IMAGE_BEFORE_COMPRESSION_BYTES,
  validateImageFile,
} from '../../utilities/validation';

interface ImageDropzoneProps {
  images: UploadedImage[];
  onAddImages: (newImages: UploadedImage[]) => void;
  onRemoveImage: (id: string) => void;
}

export function ImageDropzone({
  images,
  onAddImages,
  onRemoveImage,
}: ImageDropzoneProps) {
  const inputId = useId();
  const helpId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setUploadError(null);
    const remainingSlots = MAX_IMAGES_COUNT - images.length;
    if (remainingSlots <= 0) {
      setUploadError(`Maximum of ${MAX_IMAGES_COUNT} images can be attached per report.`);
      return;
    }

    const accepted: UploadedImage[] = [];
    const errors: string[] = [];

    for (const rawFile of Array.from(fileList).slice(0, remainingSlots)) {
      if (!ALLOWED_IMAGE_TYPES.includes(rawFile.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
        errors.push(`${rawFile.name}: Only PNG, JPEG, or WebP images are supported.`);
        continue;
      }
      if (rawFile.size <= 0) {
        errors.push(`${rawFile.name}: File is empty.`);
        continue;
      }
      if (rawFile.size > MAX_RAW_IMAGE_BEFORE_COMPRESSION_BYTES) {
        errors.push(`${rawFile.name}: File is too large to process (max 20 MB before compression).`);
        continue;
      }

      const file = await optimizeImageForUpload(rawFile);
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }

      accepted.push({
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (fileList.length > remainingSlots) {
      errors.push(`Only ${remainingSlots} additional image(s) could be added (limit ${MAX_IMAGES_COUNT}).`);
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' '));
    }
    if (accepted.length > 0) {
      onAddImages(accepted);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void processFiles(event.dataTransfer.files);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-sm font-semibold text-slate-900">
          Scene Images &amp; Screenshots (Optional)
        </label>
        <span className="text-xs text-slate-500">
          {images.length} / {MAX_IMAGES_COUNT} attached
        </span>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition ${
          isDragging
            ? 'border-red-500 bg-red-50/70'
            : 'border-slate-300 bg-slate-50 hover:border-slate-400'
        }`}
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          aria-describedby={helpId}
          onChange={(event) => {
            void processFiles(event.target.files);
            event.target.value = '';
          }}
          className="sr-only"
        />

        <div className="mx-auto flex max-w-md flex-col items-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-800">
              Drag and drop scene photos or chat screenshots here
            </p>
            <p id={helpId} className="text-xs text-slate-500">
              PNG, JPEG, or WebP up to 4 MB combined (max {MAX_IMAGES_COUNT} files). Oversized photos are auto-compressed in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={images.length >= MAX_IMAGES_COUNT}
            className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>Choose images</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900"
        >
          {uploadError}
        </p>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((img) => (
            <li
              key={img.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs"
            >
              <img
                src={img.previewUrl}
                alt={`Uploaded preview: ${img.fileName}`}
                className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">{img.fileName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{formatFileSize(img.sizeBytes)}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveImage(img.id)}
                aria-label={`Remove ${img.fileName}`}
                className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
