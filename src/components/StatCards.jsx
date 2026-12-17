import { useEffect, useState } from 'react';
import { Clock, Target, Activity, ListChecks, Flame } from 'lucide-react';
import { formatMinutes } from '../utils/storage';

function useCountUp(target, duration = 350) {
  const [val, setVal] = useState(target);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const from = val;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(from + (target - from) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return val;
}

export default function StatCards({ analytics, goalHoursPerWeek }) {
  const {
    weekMinutes,
    progressPct,
    remainingMinutes,
    weakestSubject,
    weekSessions,
    streak,
  } = analytics;

  const animatedWeekMins = useCountUp(weekMinutes);
  const animatedPct = useCountUp(progressPct);
  const animatedCount = useCountUp(weekSessions.length);

  return (
    <section
      aria-label="Key study metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Card 1: Total hours · last 7 days */}
      <div className="card-surface card-hover bg-white p-5 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <Clock className="h-3.5 w-3.5" />
          </span>
          <span>Total hours · last 7 days</span>
        </div>
        <p className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {formatMinutes(animatedWeekMins)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Today and the 6 days before
        </p>
      </div>

      {/* Card 2: Weekly goal progress */}
      <div className="card-surface card-hover bg-white p-5 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <Target className="h-3.5 w-3.5" />
          </span>
          <span>Weekly goal progress</span>
        </div>
        <p className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {animatedPct}%
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#10B981] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {remainingMinutes === 0
            ? `Goal reached (${goalHoursPerWeek}h) 🎉`
            : `${formatMinutes(remainingMinutes)} remaining of ${goalHoursPerWeek}h`}
        </p>
      </div>

      {/* Card 3: Weakest subject */}
      <div className="card-surface card-hover bg-white p-5 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <Activity className="h-3.5 w-3.5" />
          </span>
          <span>Weakest subject</span>
        </div>
        {weakestSubject ? (
          <>
            <p className="font-display mt-3 truncate text-2xl font-bold tracking-tight text-[#E11D48] dark:text-rose-400 sm:text-[26px]">
              {weakestSubject.name}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Avg confidence {Number(weakestSubject.avgConf.toFixed(1))}/5
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try a 20-min revision today
            </p>
          </>
        ) : (
          <>
            <p className="font-display mt-3 text-2xl font-bold text-slate-400">—</p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Log a session to detect weak spots
            </p>
          </>
        )}
      </div>

      {/* Card 4: Sessions this week */}
      <div className="card-surface card-hover bg-white p-5 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <ListChecks className="h-3.5 w-3.5" />
          </span>
          <span>Sessions this week</span>
        </div>
        <p className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {animatedCount}
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Flame className="h-3.5 w-3.5 text-amber-500" />
          <span>{streak}-day study streak</span>
        </p>
      </div>
    </section>
  );
}
