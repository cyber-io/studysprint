import { useMemo, useState } from 'react';
import { Pencil, Trash2, Search, RotateCcw, Star } from 'lucide-react';
import { getSubjectColor } from '../utils/storage';

function formatDisplayDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function ConfidenceStars({ level }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      title={`Confidence ${level}/5`}
      aria-label={`Confidence ${level} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= level
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-100 text-slate-200 dark:fill-slate-800 dark:text-slate-700'
          }`}
        />
      ))}
    </div>
  );
}

function SubjectPill({ subject }) {
  const color = getSubjectColor(subject);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{
        backgroundColor: `${color}18`,
        color,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {subject}
    </span>
  );
}

function EmptyIllustration() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <svg
        width="88"
        height="88"
        viewBox="0 0 88 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-3 text-indigo-200 dark:text-slate-700"
        aria-hidden="true"
      >
        <rect x="14" y="18" width="60" height="52" rx="12" fill="currentColor" fillOpacity="0.45" />
        <rect x="24" y="30" width="28" height="6" rx="3" fill="#4F46E5" fillOpacity="0.6" />
        <rect x="24" y="42" width="40" height="6" rx="3" fill="#10B981" fillOpacity="0.6" />
        <rect x="24" y="54" width="20" height="6" rx="3" fill="#F59E0B" fillOpacity="0.6" />
      </svg>
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
        No study sessions yet
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Log your first session to see your history, charts, and smart alerts.
      </p>
    </div>
  );
}

export default function HistoryPanel({ sessions, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const subjects = useMemo(
    () => [...new Set(sessions.map((s) => s.subject))].sort(),
    [sessions]
  );

  const dateRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const filtered = useMemo(() => {
    if (dateRangeInvalid) return [];
    const q = search.trim().toLowerCase();
    return [...sessions]
      .filter((s) => {
        if (subjectFilter && s.subject !== subjectFilter) return false;
        if (fromDate && s.date < fromDate) return false;
        if (toDate && s.date > toDate) return false;
        if (q) {
          const hay = `${s.subject} ${s.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)
      );
  }, [sessions, subjectFilter, fromDate, toDate, search, dateRangeInvalid]);

  const hasFilters = Boolean(search || subjectFilter || fromDate || toDate);

  const clearFilters = () => {
    setSearch('');
    setSubjectFilter('');
    setFromDate('');
    setToDate('');
  };

  const renderActions = (s) => {
    if (confirmDeleteId === s.id) {
      return (
        <div className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2 py-1 dark:bg-rose-950/50">
          <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
            Delete?
          </span>
          <button
            type="button"
            onClick={() => {
              setConfirmDeleteId(null);
              onDelete(s.id);
            }}
            className="min-h-[30px] rounded-lg bg-rose-600 px-2 text-[11px] font-semibold text-white hover:bg-rose-700"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="min-h-[30px] rounded-lg px-2 text-[11px] font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(s)}
          aria-label={`Edit ${s.subject} session on ${s.date}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setConfirmDeleteId(s.id)}
          aria-label={`Delete ${s.subject} session on ${s.date}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="card-surface bg-white p-5 sm:p-6 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Study history
        </h2>
        <div className="flex items-center gap-2.5">
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Clear filters
            </button>
          )}
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {filtered.length} of {sessions.length} session
            {sessions.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search sessions"
              placeholder="Subject or note"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Subject filter
          </label>
          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All subjects</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            From
          </label>
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            To
          </label>
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {dateRangeInvalid && (
        <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          “From” date must be on or before “To” date.
        </p>
      )}

      {sessions.length === 0 ? (
        <EmptyIllustration />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No sessions match your current filters.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 dark:border-slate-800">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Time</th>
                  <th className="py-2.5 pr-3">Confidence</th>
                  <th className="py-2.5 pr-3">Note</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap py-3 pr-3 font-medium text-slate-600 dark:text-slate-300">
                      {formatDisplayDate(s.date)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <SubjectPill subject={s.subject} />
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                      {s.minutes} min
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <ConfidenceStars level={s.confidence} />
                    </td>
                    <td className="max-w-[200px] truncate py-3 pr-3 text-slate-500 dark:text-slate-400">
                      {s.note || '—'}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right">
                      {renderActions(s)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SubjectPill subject={s.subject} />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {s.minutes} min
                    </span>
                    <span className="text-xs text-slate-400">
                      · {formatDisplayDate(s.date)}
                    </span>
                  </div>
                  {s.note && (
                    <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                      {s.note}
                    </p>
                  )}
                  <ConfidenceStars level={s.confidence} />
                </div>
                <div className="shrink-0">{renderActions(s)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
