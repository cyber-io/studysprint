import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { PRESET_SUBJECTS, todayISO, validateSession } from '../utils/storage';

const CONFIDENCE_LABELS = [
  { value: 1, label: '1', hint: 'Lost' },
  { value: 2, label: '2', hint: 'Shaky' },
  { value: 3, label: '3', hint: 'Okay' },
  { value: 4, label: '4', hint: 'Good' },
  { value: 5, label: '5', hint: 'Solid' },
];

export default function SessionForm({
  editingSession,
  existingSubjects,
  prefillMinutes,
  onClearPrefill,
  onSave,
  onCancelEdit,
}) {
  const subjectOptions = [...new Set([...PRESET_SUBJECTS, ...existingSubjects])];

  const [date, setDate] = useState(todayISO());
  const [subjectChoice, setSubjectChoice] = useState('Maths');
  const [customSubject, setCustomSubject] = useState('');
  const [minutes, setMinutes] = useState('');
  const [confidence, setConfidence] = useState(3);
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (editingSession) {
      setDate(editingSession.date);
      if (subjectOptions.includes(editingSession.subject)) {
        setSubjectChoice(editingSession.subject);
        setCustomSubject('');
      } else {
        setSubjectChoice('__other__');
        setCustomSubject(editingSession.subject);
      }
      setMinutes(String(editingSession.minutes));
      setConfidence(editingSession.confidence);
      setNote(editingSession.note || '');
      setTouched({});
    } else {
      setDate(todayISO());
      setSubjectChoice('Maths');
      setCustomSubject('');
      setMinutes('');
      setConfidence(3);
      setNote('');
      setTouched({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingSession]);

  useEffect(() => {
    if (prefillMinutes) {
      setMinutes(String(prefillMinutes));
      setTouched((t) => ({ ...t, minutes: true }));
      onClearPrefill?.();
    }
  }, [prefillMinutes, onClearPrefill]);

  const resolvedSubject =
    subjectChoice === '__other__' ? customSubject.trim() : subjectChoice;

  const errors = validateSession({
    date,
    subject: resolvedSubject,
    minutes,
    confidence,
  });
  const isValid = Object.keys(errors).length === 0;

  const markTouched = (field) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ date: true, subject: true, minutes: true, confidence: true });
    if (!isValid) return;

    onSave({
      date,
      subject: resolvedSubject,
      minutes: Number(minutes),
      confidence: Number(confidence),
      note: note.trim(),
    });

    if (!editingSession) {
      setDate(todayISO());
      setMinutes('');
      setConfidence(3);
      setNote('');
      setCustomSubject('');
      setTouched({});
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {editingSession ? 'Edit session' : 'Log a study session'}
        </h2>
        {editingSession && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Cancel edit
          </button>
        )}
      </div>

      {/* Date & Minutes side-by-side */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label
            htmlFor="session-date"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Date
          </label>
          <input
            id="session-date"
            type="date"
            max={todayISO()}
            min="2020-01-01"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              markTouched('date');
            }}
            onBlur={() => markTouched('date')}
            className="min-h-[42px] w-full rounded-full border border-slate-200 bg-slate-50 px-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {touched.date && errors.date && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="session-minutes"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Minutes studied
          </label>
          <input
            id="session-minutes"
            type="number"
            inputMode="numeric"
            min="1"
            max="600"
            step="1"
            placeholder="e.g. 45"
            value={minutes}
            onChange={(e) => {
              setMinutes(e.target.value);
              markTouched('minutes');
            }}
            onBlur={() => markTouched('minutes')}
            className="min-h-[42px] w-full rounded-full border border-slate-200 bg-slate-50 px-3.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {touched.minutes && errors.minutes && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.minutes}
            </p>
          )}
        </div>
      </div>

      {/* Subject */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Subject
        </span>
        <div
          role="radiogroup"
          aria-label="Subject"
          className="flex flex-wrap gap-1.5"
        >
          {subjectOptions.map((sub) => {
            const active = subjectChoice === sub;
            return (
              <button
                key={sub}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSubjectChoice(sub);
                  markTouched('subject');
                }}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {sub}
              </button>
            );
          })}
          <button
            type="button"
            role="radio"
            aria-checked={subjectChoice === '__other__'}
            onClick={() => {
              setSubjectChoice('__other__');
              markTouched('subject');
            }}
            className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition ${
              subjectChoice === '__other__'
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            + Other
          </button>
        </div>

        {subjectChoice === '__other__' && (
          <input
            type="text"
            placeholder="Enter subject name (e.g. Biology)"
            maxLength={40}
            value={customSubject}
            onChange={(e) => {
              setCustomSubject(e.target.value);
              markTouched('subject');
            }}
            onBlur={() => markTouched('subject')}
            autoFocus
            className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        )}

        {touched.subject && errors.subject && (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errors.subject}
          </p>
        )}
      </div>

      {/* Confidence star pill buttons */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Confidence
        </span>
        <div
          role="radiogroup"
          aria-label="Confidence rating"
          className="grid grid-cols-5 gap-1.5"
        >
          {CONFIDENCE_LABELS.map((item) => {
            const active = Number(confidence) === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setConfidence(item.value);
                  markTouched('confidence');
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full border text-xs font-semibold transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Star className={`h-3 w-3 ${active ? 'fill-white text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        {touched.confidence && errors.confidence && (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errors.confidence}
          </p>
        )}
      </div>

      {/* Note */}
      <div>
        <label
          htmlFor="session-note"
          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Note <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="session-note"
          type="text"
          maxLength={80}
          placeholder="What did you cover?"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="min-h-[42px] w-full rounded-full border border-slate-200 bg-slate-50 px-4 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <button
        type="submit"
        disabled={!isValid}
        className="min-h-[44px] w-full rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {editingSession ? 'Save changes' : 'Add session'}
      </button>
    </form>
  );
}
