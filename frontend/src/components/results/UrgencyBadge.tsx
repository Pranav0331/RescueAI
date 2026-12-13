import { AlertOctagon, AlertTriangle, HelpCircle, Info, ShieldAlert } from 'lucide-react';
import type { UrgencyLevel } from '../../types/emergency';

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
}

const URGENCY_STYLES: Record<
  UrgencyLevel,
  {
    classes: string;
    label: string;
    icon: typeof AlertOctagon;
  }
> = {
  Low: {
    classes: 'border-slate-300 bg-slate-100 text-slate-800',
    label: 'Low Urgency',
    icon: Info,
  },
  Medium: {
    classes: 'border-amber-300 bg-amber-50 text-amber-900',
    label: 'Medium Urgency',
    icon: AlertTriangle,
  },
  High: {
    classes: 'border-orange-300 bg-orange-50 text-orange-900',
    label: 'High Urgency',
    icon: ShieldAlert,
  },
  Critical: {
    classes: 'border-red-300 bg-red-50 text-red-900',
    label: 'Critical Urgency',
    icon: AlertOctagon,
  },
  'Assessment Incomplete': {
    classes: 'border-slate-400 bg-slate-100 text-slate-900',
    label: 'Assessment Incomplete',
    icon: HelpCircle,
  },
};

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  const style = URGENCY_STYLES[urgency];
  const Icon = style.icon;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-wide uppercase ${style.classes}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{style.label}</span>
    </span>
  );
}
