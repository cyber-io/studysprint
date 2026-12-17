import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  GraduationCap,
  X,
  Timer,
  Download,
  Upload,
} from 'lucide-react';
import { daysSince, isValidDateString, todayISO } from '../utils/storage';

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function BonusesRow({
  exam,
  onSaveExam,
  onClearExam,
  onUseTimerMinutes,
  onExport,
  onImport,
}) {
  const [mode, setMode] = useState(25);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  const [examName, setExamName] = useState(exam?.name || '');
  const [examDate, setExamDate] = useState(exam?.date || '');
  const [examErr, setExamErr] = useState('');

  const fileRef = useRef(null);
  const target = mode * 60;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= target) {
          setRunning(false);
          return target;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, target]);

  const remaining = Math.max(0, target - elapsed);

  const handleExamSubmit = (e) => {
    e.preventDefault();
    const clean = examName.trim();
    if (!clean) return setExamErr('Enter an exam name.');
    if (!isValidDateString(examDate) || examDate < todayISO()) {
      return setExamErr('Choose today or a future date.');
    }
    setExamErr('');
    onSaveExam({ name: clean, date: examDate });
  };

  const daysLeft = exam ? -daysSince(exam.date) : null;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Card 1: Focus timer */}
      <div className="card-surface flex flex-col justify-between bg-white p-5 dark:bg-slate-900">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <Timer className="h-4 w-4" />
              </span>
              <span>Focus timer</span>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold dark:bg-slate-800">
              {[25, 5].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setMode(m);
                    setElapsed(0);
                  }}
                  className={`rounded-md px-2 py-0.5 transition ${
                    mode === m
                      ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-500'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {mode}-minute focus sprint
          </p>
          <p className="font-display mt-2 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatClock(remaining)}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (elapsed >= target) setElapsed(0);
              setRunning((r) => !r);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : elapsed > 0 && elapsed < target ? 'Resume' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsed(0);
            }}
            aria-label="Reset timer"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          {elapsed >= 30 && (
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                onUseTimerMinutes(Math.max(1, Math.round(elapsed / 60)));
              }}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              Use in log
            </button>
          )}
        </div>
      </div>

      {/* Card 2: Exam countdown */}
      <div className="card-surface flex flex-col justify-between bg-white p-5 dark:bg-slate-900">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span>Exam countdown</span>
            </div>
            {exam && (
              <button
                type="button"
                onClick={() => {
                  setExamName('');
                  setExamDate('');
                  setExamErr('');
                  onClearExam();
                }}
                aria-label="Clear exam"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {exam
              ? daysLeft > 0
                ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`
                : daysLeft === 0
                ? 'Today!'
                : 'Passed'
              : 'Set a date'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {exam
              ? `${exam.name} · ${exam.date}`
              : 'Add your next exam to count down to it.'}
          </p>
        </div>

        <form onSubmit={handleExamSubmit} className="mt-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="exam-name" className="mb-1 block text-[11px] font-semibold text-slate-500">
                Exam name
              </label>
              <input
                id="exam-name"
                type="text"
                placeholder="e.g. Science final"
                maxLength={40}
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label htmlFor="exam-date" className="mb-1 block text-[11px] font-semibold text-slate-500">
                Exam date
              </label>
              <input
                id="exam-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            {examErr ? (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                {examErr}
              </p>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="min-h-[34px] rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              Save
            </button>
          </div>
        </form>
      </div>

      {/* Card 3: Backup */}
      <div className="card-surface flex flex-col justify-between bg-white p-5 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Download className="h-4 w-4" />
            </span>
            <span>Backup</span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Your sessions live only in this browser. Export a JSON file to keep a
            copy or move devices.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImport(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </section>
  );
}
