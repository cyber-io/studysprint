import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { daysAgoISO, formatMinutes, getSubjectColor, todayISO } from '../utils/storage';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const horizontalValuePlugin = {
  id: 'horizontalValueLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    if (!meta?.data?.length) return;
    ctx.save();
    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = chart.options.plugins?.horizontalValueLabels?.color || '#475569';
    ctx.textBaseline = 'middle';
    meta.data.forEach((bar, i) => {
      const val = chart.data.datasets[0].data[i];
      ctx.fillText(`${val}m`, bar.x + 6, bar.y);
    });
    ctx.restore();
  },
};

const verticalValuePlugin = {
  id: 'verticalValueLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    if (!meta?.data?.length) return;
    ctx.save();
    ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = chart.options.plugins?.verticalValueLabels?.color || '#64748B';
    ctx.textAlign = 'center';
    meta.data.forEach((bar, i) => {
      const val = chart.data.datasets[0].data[i];
      if (val > 0) {
        ctx.fillText(String(val), bar.x, bar.y - 6);
      }
    });
    ctx.restore();
  },
};

export default function ChartsRow({
  sessions,
  analytics,
  goalHoursPerWeek,
  onGoalChange,
  goalInputRef,
  darkMode,
}) {
  const [period, setPeriod] = useState('7d');
  const [goalDraft, setGoalDraft] = useState(String(goalHoursPerWeek));

  if (Number(goalDraft) !== goalHoursPerWeek && document.activeElement !== goalInputRef?.current) {
    setGoalDraft(String(goalHoursPerWeek));
  }

  const start7d = daysAgoISO(6);
  const today = todayISO();
  const filtered =
    period === '7d'
      ? sessions.filter((s) => s.date >= start7d && s.date <= today)
      : sessions;

  const map = new Map();
  for (const s of filtered) {
    map.set(s.subject, (map.get(s.subject) || 0) + s.minutes);
  }
  const subjectEntries = [...map.entries()].sort((a, b) => b[1] - a[1]);

  const tickColor = darkMode ? '#94A3B8' : '#64748B';
  const valueLabelColor = darkMode ? '#CBD5E1' : '#334155';
  const maxSubjectMins = subjectEntries[0]?.[1] || 60;

  const subjectChartData = {
    labels: subjectEntries.map(([name]) => name),
    datasets: [
      {
        label: 'Minutes',
        data: subjectEntries.map(([, mins]) => mins),
        backgroundColor: subjectEntries.map(([name]) => getSubjectColor(name)),
        borderRadius: 8,
        borderSkipped: false,
        barThickness: 20,
      },
    ],
  };

  const subjectChartOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { right: 42 } },
    plugins: {
      legend: { display: false },
      horizontalValueLabels: { color: valueLabelColor },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.raw} min (${formatMinutes(ctx.raw)})`,
        },
      },
    },
    scales: {
      x: {
        display: false,
        suggestedMax: Math.ceil(maxSubjectMins * 1.15),
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: tickColor, font: { size: 12, weight: '500' } },
      },
    },
  };

  const maxDaily = Math.max(60, ...analytics.daily7d.map((d) => d.mins));

  const dailyChartData = {
    labels: analytics.daily7d.map((d) => d.label),
    datasets: [
      {
        label: 'Minutes',
        data: analytics.daily7d.map((d) => d.mins),
        backgroundColor: analytics.daily7d.map((d, idx) =>
          d.mins > 0
            ? '#4F46E5'
            : idx === 6
            ? '#10B981'
            : darkMode
            ? '#1E293B'
            : '#E2E8F0'
        ),
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const dailyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 18 } },
    plugins: {
      legend: { display: false },
      verticalValueLabels: { color: tickColor },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.raw} min (${formatMinutes(ctx.raw)})`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: tickColor, font: { size: 11 } },
      },
      y: {
        display: false,
        beginAtZero: true,
        suggestedMax: Math.ceil(maxDaily * 1.15),
      },
    },
  };

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const num = Number(goalDraft);
    if (num >= 1 && num <= 100) {
      onGoalChange(num);
    }
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Left: Time per subject */}
      <div className="card-surface bg-white p-5 sm:p-6 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Time per subject
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Minutes studied · {period === '7d' ? 'last 7 days' : 'all time'}
            </p>
          </div>
          <div className="inline-flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setPeriod('7d')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                period === '7d'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Last 7 days
            </button>
            <button
              type="button"
              onClick={() => setPeriod('all')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                period === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              All time
            </button>
          </div>
        </div>

        {subjectEntries.length > 0 ? (
          <div className="h-56 w-full">
            <Bar
              data={subjectChartData}
              options={subjectChartOptions}
              plugins={[horizontalValuePlugin]}
            />
          </div>
        ) : (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-400 dark:border-slate-800">
            No study sessions in this period yet.
          </div>
        )}
      </div>

      {/* Right: Weekly progress (goal logic preserved) */}
      <div className="card-surface flex flex-col justify-between bg-white p-5 sm:p-6 dark:bg-slate-900">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Weekly progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMinutes(analytics.weekMinutes)} of {goalHoursPerWeek}h goal
              </p>
            </div>
            <span className="font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {analytics.progressPct}%
            </span>
          </div>

          {/* Gradient progress bar */}
          <div className="mt-4">
            <div
              role="progressbar"
              aria-label="Weekly study goal progress"
              aria-valuenow={analytics.progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#10B981] transition-all duration-500 ease-out"
                style={{ width: `${analytics.progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {analytics.remainingMinutes === 0
                ? 'Goal reached 🎉'
                : `${formatMinutes(analytics.remainingMinutes)} remaining`}
            </p>
          </div>

          <form onSubmit={handleGoalSubmit} className="mt-3">
            <label
              htmlFor="goal-hours"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Weekly study goal (hours)
            </label>
            <input
              ref={goalInputRef}
              id="goal-hours"
              type="number"
              min="1"
              max="100"
              step="0.5"
              value={goalDraft}
              onChange={(e) => {
                setGoalDraft(e.target.value);
                const n = Number(e.target.value);
                if (n >= 1 && n <= 100) onGoalChange(n);
              }}
              className="min-h-[40px] w-28 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </form>
        </div>

        {/* 7-day daily mini bar chart */}
        <div className="mt-5">
          <p className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily study time · last 7 days
          </p>
          <div className="h-28 w-full">
            <Bar
              data={dailyChartData}
              options={dailyChartOptions}
              plugins={[verticalValuePlugin]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
