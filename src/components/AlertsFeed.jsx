import { AlertTriangle, Calendar, CheckCircle2, Sparkles } from 'lucide-react';

const TONE_STYLES = {
  amber: {
    wrap: 'border-l-4 border-l-[#F59E0B] bg-white dark:bg-slate-900',
    iconBg: 'bg-amber-50 text-[#F59E0B] dark:bg-amber-950/60',
    icon: Calendar,
  },
  indigo: {
    wrap: 'border-l-4 border-l-[#4F46E5] bg-white dark:bg-slate-900',
    iconBg: 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-400',
    icon: Sparkles,
  },
  green: {
    wrap: 'border-l-4 border-l-[#10B981] bg-white dark:bg-slate-900',
    iconBg: 'bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60',
    icon: CheckCircle2,
  },
  coral: {
    wrap: 'border-l-4 border-l-[#FB7185] bg-white dark:bg-slate-900',
    iconBg: 'bg-rose-50 text-[#FB7185] dark:bg-rose-950/60',
    icon: AlertTriangle,
  },
};

export default function AlertsFeed({ alerts }) {
  return (
    <section aria-label="Smart study alerts" className="space-y-3">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        Smart alerts
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {alerts.map((alert) => {
          const style = TONE_STYLES[alert.tone] || TONE_STYLES.indigo;
          const Icon = style.icon;
          return (
            <div
              key={alert.id}
              className={`flex items-center gap-3 rounded-2xl border border-slate-200/80 px-4 py-3 text-xs font-medium text-slate-700 shadow-2xs dark:border-slate-800 dark:text-slate-200 sm:rounded-full sm:text-sm ${style.wrap}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${style.iconBg}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span>{alert.text}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
