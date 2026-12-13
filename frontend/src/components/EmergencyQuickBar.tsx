import { PhoneCall } from 'lucide-react';

interface EmergencyQuickBarProps {
  compact?: boolean;
}

const QUICK_NUMBERS = [
  { label: '112 National Emergency', tel: '112', primary: true },
  { label: '100 Police', tel: '100', primary: false },
  { label: '108 Ambulance', tel: '108', primary: false },
  { label: '101 Fire', tel: '101', primary: false },
] as const;

/**
 * Displays immediate one-tap official India emergency numbers before and during AI analysis.
 */
export function EmergencyQuickBar({ compact = false }: EmergencyQuickBarProps) {
  return (
    <section
      aria-label="Immediate Emergency Contacts"
      className={`no-print rounded-2xl border border-red-200 bg-red-50/90 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-2.5">
          <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-red-950">
              Immediate Danger? Call Official Emergency Services Now
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-red-900">
              Do not wait for AI analysis. Verified pan-India numbers (ERSS / MHA):
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_NUMBERS.map((item) => (
            <a
              key={item.tel}
              href={`tel:${item.tel}`}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                item.primary
                  ? 'bg-red-700 text-white shadow-xs hover:bg-red-800'
                  : 'border border-red-300 bg-white text-red-900 hover:bg-red-100'
              }`}
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
