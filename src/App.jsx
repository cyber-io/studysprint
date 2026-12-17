import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, X, CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import StatCards from './components/StatCards';
import ChartsRow from './components/ChartsRow';
import AlertsFeed from './components/AlertsFeed';
import BonusesRow from './components/BonusesRow';
import SessionForm from './components/SessionForm';
import HistoryPanel from './components/HistoryPanel';
import {
  THEME_KEY,
  computeAlerts,
  computeAnalytics,
  loadState,
  saveState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [editingSession, setEditingSession] = useState(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [prefillMinutes, setPrefillMinutes] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  const goalInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3000);
  };

  const analytics = useMemo(
    () => computeAnalytics(state.sessions, state.goalHoursPerWeek),
    [state.sessions, state.goalHoursPerWeek]
  );

  const exam = useMemo(
    () =>
      state.examName && state.examDate
        ? { name: state.examName, date: state.examDate }
        : null,
    [state.examName, state.examDate]
  );

  const alerts = useMemo(
    () => computeAlerts(state.sessions, state.goalHoursPerWeek, exam),
    [state.sessions, state.goalHoursPerWeek, exam]
  );

  const existingSubjects = useMemo(
    () => [...new Set(state.sessions.map((s) => s.subject))],
    [state.sessions]
  );

  const handleSaveSession = (fields) => {
    if (editingSession) {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === editingSession.id ? { ...s, ...fields } : s
        ),
      }));
      setEditingSession(null);
      setMobileSheetOpen(false);
      showToast('Session updated ✓');
    } else {
      const newSession = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
        ...fields,
      };
      setState((prev) => ({
        ...prev,
        sessions: [newSession, ...prev.sessions],
      }));
      setMobileSheetOpen(false);
      showToast('Session saved ✓');
    }
  };

  const handleDeleteSession = (id) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
    if (editingSession?.id === id) setEditingSession(null);
    showToast('Session deleted ✓');
  };

  const handleEditSession = (session) => {
    setEditingSession(session);
    if (window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  };

  const handleGoalChange = (hours) => {
    setState((prev) => ({ ...prev, goalHoursPerWeek: hours }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studysprint-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON ✓');
  };

  const handleImport = async (file) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed?.sessions)) {
        showToast('Invalid backup file');
        return;
      }
      setState({
        sessions: parsed.sessions,
        goalHoursPerWeek: Number(parsed.goalHoursPerWeek) || 10,
        examName: parsed.examName || parsed.exam?.name || '',
        examDate: parsed.examDate || parsed.exam?.date || '',
      });
      showToast('Imported backup ✓');
    } catch {
      showToast('Could not read JSON file');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:pb-12">
      <Navbar
        goalHoursPerWeek={state.goalHoursPerWeek}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onFocusGoal={() => {
          goalInputRef.current?.focus();
          goalInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[28px]">
            Your study week at a glance
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Log sessions, spot neglected subjects and stay on track for your weekly goal.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton h-32 rounded-2xl" />
            ))}
          </div>
        ) : (
          <StatCards analytics={analytics} goalHoursPerWeek={state.goalHoursPerWeek} />
        )}

        <ChartsRow
          sessions={state.sessions}
          analytics={analytics}
          goalHoursPerWeek={state.goalHoursPerWeek}
          onGoalChange={handleGoalChange}
          goalInputRef={goalInputRef}
          darkMode={darkMode}
        />

        <AlertsFeed alerts={alerts} />

        <BonusesRow
          exam={exam}
          onSaveExam={(nextExam) => {
            setState((prev) => ({
              ...prev,
              examName: nextExam.name,
              examDate: nextExam.date,
            }));
            showToast('Exam saved ✓');
          }}
          onClearExam={() => {
            setState((prev) => ({ ...prev, examName: '', examDate: '' }));
            showToast('Exam cleared ✓');
          }}
          onUseTimerMinutes={(mins) => {
            setPrefillMinutes(mins);
            if (window.innerWidth < 1024) setMobileSheetOpen(true);
            showToast(`Timer (${mins}m) added to form ✓`);
          }}
          onExport={handleExport}
          onImport={handleImport}
        />

        {/* Desktop side-by-side Log Form + History; Mobile stacked History + FAB sheet */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="hidden lg:col-span-4 lg:block">
            <div className="card-surface sticky top-20 bg-white p-6 dark:bg-slate-900">
              <SessionForm
                editingSession={editingSession}
                existingSubjects={existingSubjects}
                prefillMinutes={prefillMinutes}
                onClearPrefill={() => setPrefillMinutes(null)}
                onSave={handleSaveSession}
                onCancelEdit={() => setEditingSession(null)}
              />
            </div>
          </div>

          <div className="lg:col-span-8">
            <HistoryPanel
              sessions={state.sessions}
              onEdit={handleEditSession}
              onDelete={handleDeleteSession}
            />
          </div>
        </section>
      </main>

      {/* Mobile Bottom-Fixed FAB */}
      <button
        type="button"
        onClick={() => {
          setEditingSession(null);
          setMobileSheetOpen(true);
        }}
        className="fixed right-5 bottom-5 z-40 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition active:scale-95 lg:hidden"
      >
        <Plus className="h-5 w-5" />
        Add Session
      </button>

      {/* Mobile Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/50 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Study session form"
        >
          <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMobileSheetOpen(false);
                  setEditingSession(null);
                }}
                aria-label="Close form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SessionForm
              editingSession={editingSession}
              existingSubjects={existingSubjects}
              prefillMinutes={prefillMinutes}
              onClearPrefill={() => setPrefillMinutes(null)}
              onSave={handleSaveSession}
              onCancelEdit={() => {
                setEditingSession(null);
                setMobileSheetOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-indigo-600 lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 dark:text-white" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
