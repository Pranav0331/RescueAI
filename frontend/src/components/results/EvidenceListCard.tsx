import type { LucideIcon } from 'lucide-react';
import type { SupportedLanguage } from '../../types/emergency';

export type EvidenceCardVariant = 'neutral' | 'inference' | 'risk' | 'warning';

interface EvidenceListCardProps {
  headingId: string;
  title: string;
  items: readonly string[];
  language: SupportedLanguage;
  icon: LucideIcon;
  variant?: EvidenceCardVariant;
}

const VARIANT_STYLES: Record<
  EvidenceCardVariant,
  {
    section: string;
    icon: string;
    heading: string;
    list: string;
    item: string;
    dot?: string;
  }
> = {
  neutral: {
    section: 'border-slate-200 bg-white shadow-xs',
    icon: 'text-slate-700',
    heading: 'text-slate-900',
    list: 'text-slate-700',
    item: 'rounded-lg border border-slate-100 bg-slate-50 p-2.5',
  },
  inference: {
    section: 'border-slate-200 bg-white shadow-xs',
    icon: 'text-amber-700',
    heading: 'text-slate-900',
    list: 'text-slate-700',
    item: 'rounded-lg border border-amber-100 bg-amber-50/60 p-2.5',
  },
  risk: {
    section: 'border-slate-200 bg-white shadow-xs',
    icon: 'text-red-600',
    heading: 'text-slate-900',
    list: 'text-slate-800',
    item: 'rounded-lg border border-red-100 bg-red-50/50 p-2.5',
  },
  warning: {
    section: 'border-amber-200 bg-amber-50/70',
    icon: 'text-amber-800',
    heading: 'text-amber-950',
    list: 'text-amber-950',
    item: 'flex items-start gap-2',
    dot: 'bg-amber-700',
  },
};

/**
 * Reusable accessible card for structured triage bullet lists (facts, observations, inferences, risks, uncertainties).
 */
export function EvidenceListCard({
  headingId,
  title,
  items,
  language,
  icon: Icon,
  variant = 'neutral',
}: EvidenceListCardProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <section aria-labelledby={headingId} className={`rounded-2xl border p-5 ${style.section}`}>
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${style.icon}`} aria-hidden="true" />
        <h3 id={headingId} className={`text-sm font-bold ${style.heading}`}>
          {title}
        </h3>
      </div>

      <ul lang={language} className={`mt-3 space-y-2 text-xs leading-relaxed ${style.list}`}>
        {items.map((item, index) => (
          <li key={index} className={style.item}>
            {style.dot && (
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
