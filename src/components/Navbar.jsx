import { Moon, Sun, Target, Zap } from 'lucide-react';

export default function Navbar({
  goalHoursPerWeek,
  darkMode,
  onToggleDark,
  onFocusGoal,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#F7F8FC]/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm">
            <Zap className="h-4 w-4 fill-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            StudySprint
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFocusGoal}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Edit weekly study goal"
          >
            <Target className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{goalHoursPerWeek}h / week goal</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
