import { Check, Copy, ExternalLink, PhoneCall, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { VerifiedResource } from '../../types/emergency';

interface VerifiedResourceCardProps {
  resource: VerifiedResource;
}

export function VerifiedResourceCard({ resource }: VerifiedResourceCardProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyContact = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        const text = resource.secondaryContact
          ? `${resource.serviceName}: ${resource.contactNumber} (Alt: ${resource.secondaryContact})`
          : `${resource.serviceName}: ${resource.contactNumber}`;
        await navigator.clipboard.writeText(text);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        setCopied(true);
        copyTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copyTimerRef.current = null;
        }, 2500);
      }
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            {resource.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>Verified {resource.verificationDate}</span>
          </span>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900">{resource.serviceName}</h3>
          <p className="mt-0.5 text-xs font-medium text-slate-600">
            Coverage: {resource.coverageArea}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <p className="text-xs font-medium text-slate-600">Primary Emergency Contact</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-950">
            {resource.contactNumber}
          </p>
          {resource.secondaryContact && (
            <p className="mt-0.5 text-xs text-slate-600">
              Secondary: {resource.secondaryContact}
            </p>
          )}
        </div>

        <p className="text-xs leading-relaxed text-slate-700">{resource.availabilityNotes}</p>

        <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-950">
          <strong className="font-semibold">Availability &amp; Limitations:</strong>{' '}
          {resource.limitations}
        </p>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
        <div className="no-print flex flex-wrap gap-2">
          <a
            href={`tel:${resource.contactNumber}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Call {resource.contactNumber}</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopyContact()}
            aria-label={`Copy contact for ${resource.serviceName}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Contact</span>
              </>
            )}
          </button>

          <a
            href={resource.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Site</span>
          </a>
        </div>

        <p className="text-[11px] text-slate-600">
          Source:{' '}
          <a
            href={resource.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-900"
          >
            {resource.sourceUrl}
          </a>
        </p>
        <span className="sr-only" aria-live="polite">
          {copied ? `Copied contact number ${resource.contactNumber} to clipboard.` : ''}
        </span>
      </div>
    </article>
  );
}
