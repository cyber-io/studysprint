export const STORAGE_KEY = 'studysprint_v1';
export const THEME_KEY = 'studysprint_theme';

export const PRESET_SUBJECTS = [
  'Maths',
  'Science',
  'English',
  'History',
  'Computer Science',
];

const SUBJECT_COLORS = {
  Maths: '#4F46E5',
  Science: '#10B981',
  English: '#F59E0B',
  History: '#EC4899',
  'Computer Science': '#0EA5E9',
};

const FALLBACK_COLORS = ['#8B5CF6', '#14B8A6', '#F97316', '#06B6D4', '#6366F1'];

export function getSubjectColor(subject) {
  if (SUBJECT_COLORS[subject]) return SUBJECT_COLORS[subject];
  let hash = 0;
  for (let i = 0; i < subject.length; i++) {
    hash = subject.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
}

export function daysSince(iso) {
  const todayMs = Date.parse(`${todayISO()}T00:00:00Z`);
  const targetMs = Date.parse(`${iso}T00:00:00Z`);
  return Math.round((todayMs - targetMs) / 86400000);
}

export function isValidDateString(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function formatMinutes(totalMins) {
  const mins = Math.max(0, Math.round(totalMins));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h 0m`;
  return `${h}h ${m}m`;
}

export function createSeedData() {
  const now = Date.now();
  return {
    sessions: [
      {
        id: 'seed-1',
        date: daysAgoISO(0),
        subject: 'Maths',
        minutes: 50,
        confidence: 4,
        note: 'Quadratic equations & practice set',
        createdAt: now - 1000,
      },
      {
        id: 'seed-2',
        date: daysAgoISO(1),
        subject: 'English',
        minutes: 35,
        confidence: 4,
        note: 'Essay structure and thesis drills',
        createdAt: now - 2000,
      },
      {
        id: 'seed-3',
        date: daysAgoISO(2),
        subject: 'Maths',
        minutes: 60,
        confidence: 3,
        note: 'Trigonometry identities',
        createdAt: now - 3000,
      },
      {
        id: 'seed-4',
        date: daysAgoISO(4),
        subject: 'Science',
        minutes: 45,
        confidence: 2,
        note: 'Photosynthesis & cellular respiration',
        createdAt: now - 4000,
      },
      {
        id: 'seed-5',
        date: daysAgoISO(5),
        subject: 'History',
        minutes: 40,
        confidence: 5,
        note: 'Industrial Revolution timeline',
        createdAt: now - 5000,
      },
      {
        id: 'seed-6',
        date: daysAgoISO(6),
        subject: 'Science',
        minutes: 30,
        confidence: 2,
        note: 'Atomic structure review',
        createdAt: now - 6000,
      },
    ],
    goalHoursPerWeek: 10,
    examName: '',
    examDate: '',
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    const sessions = Array.isArray(parsed?.sessions) ? parsed.sessions : [];
    const goal = Number(parsed?.goalHoursPerWeek);
    const goalHoursPerWeek = goal >= 1 && goal <= 100 ? goal : 10;
    const examName =
      typeof parsed?.examName === 'string'
        ? parsed.examName
        : typeof parsed?.exam?.name === 'string'
        ? parsed.exam.name
        : '';
    const rawExamDate = parsed?.examDate || parsed?.exam?.date || '';
    const examDate = isValidDateString(rawExamDate) ? rawExamDate : '';
    return { sessions, goalHoursPerWeek, examName, examDate };
  } catch {
    return createSeedData();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function validateSession({ date, subject, minutes, confidence }) {
  const errors = {};
  const today = todayISO();

  if (!date || !isValidDateString(date)) {
    errors.date = 'Please choose a valid date.';
  } else if (date < '2020-01-01') {
    errors.date = 'Date must be from 2020 onwards.';
  } else if (date > today) {
    errors.date = 'Date cannot be in the future.';
  }

  const cleanSubject = (subject || '').trim();
  if (!cleanSubject) {
    errors.subject = 'Please select or enter a subject.';
  } else if (cleanSubject.length > 40) {
    errors.subject = 'Subject must be 40 characters or fewer.';
  }

  const minsNum = Number(minutes);
  if (minutes === '' || minutes === null || minutes === undefined) {
    errors.minutes = 'Enter minutes studied.';
  } else if (!Number.isInteger(minsNum) || minsNum < 1 || minsNum > 600) {
    errors.minutes = 'Enter a whole number between 1 and 600.';
  }

  const confNum = Number(confidence);
  if (![1, 2, 3, 4, 5].includes(confNum)) {
    errors.confidence = 'Select a confidence rating (1 to 5).';
  }

  return errors;
}

export function computeAnalytics(sessions, goalHoursPerWeek) {
  const start7d = daysAgoISO(6);
  const today = todayISO();

  const weekSessions = sessions.filter(
    (s) => s.date >= start7d && s.date <= today
  );
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);
  const goalMinutes = Math.max(60, goalHoursPerWeek * 60);
  const progressPct = Math.min(100, Math.round((weekMinutes / goalMinutes) * 100));
  const remainingMinutes = Math.max(0, goalMinutes - weekMinutes);

  // Group all sessions by subject
  const subjectMap = new Map();
  for (const s of sessions) {
    if (!subjectMap.has(s.subject)) {
      subjectMap.set(s.subject, []);
    }
    subjectMap.get(s.subject).push(s);
  }

  // Weakest subject: lowest average recorded confidence; ties -> lowest total minutes
  const subjectStats = [...subjectMap.entries()].map(([name, list]) => {
    const totalMins = list.reduce((sum, x) => sum + x.minutes, 0);
    const avgConf =
      list.reduce((sum, x) => sum + x.confidence, 0) / list.length;
    const lastDate = list.reduce(
      (max, x) => (x.date > max ? x.date : max),
      list[0].date
    );
    return { name, totalMins, avgConf, lastDate, count: list.length };
  });

  subjectStats.sort((a, b) => a.avgConf - b.avgConf || a.totalMins - b.totalMins);
  const weakestSubject = subjectStats[0] || null;

  // Study streak: consecutive days with >= 1 session (today can be pending)
  const studyDays = new Set(sessions.map((s) => s.date));
  let streak = 0;
  for (let i = studyDays.has(today) ? 0 : 1; studyDays.has(daysAgoISO(i)); i++) {
    streak++;
  }

  // 7-day daily breakdown (oldest -> today)
  const daily7d = [];
  for (let i = 6; i >= 0; i--) {
    const iso = daysAgoISO(i);
    const mins = weekSessions
      .filter((s) => s.date === iso)
      .reduce((sum, s) => sum + s.minutes, 0);
    const d = new Date(`${iso}T00:00:00`);
    const label = d.toLocaleDateString(undefined, { weekday: 'short' });
    daily7d.push({ iso, label, mins });
  }

  return {
    weekSessions,
    weekMinutes,
    goalMinutes,
    progressPct,
    remainingMinutes,
    subjectStats,
    weakestSubject,
    streak,
    daily7d,
  };
}

export function computeAlerts(sessions, goalHoursPerWeek, exam) {
  const alerts = [];
  const { weekMinutes, goalMinutes, remainingMinutes, subjectStats } =
    computeAnalytics(sessions, goalHoursPerWeek);

  if (sessions.length === 0) {
    alerts.push({
      id: 'empty',
      tone: 'indigo',
      text: 'Log your first study session to unlock smart reminders and subject insights.',
    });
    return alerts;
  }

  // Alert A (date-based): neglected subject (studied before, not in last 3+ days)
  subjectStats.forEach((sub) => {
    const gap = daysSince(sub.lastDate);
    if (gap >= 3) {
      alerts.push({
        id: `neglected-${sub.name}`,
        tone: 'amber',
        text: `You haven't studied ${sub.name} for ${gap} days. Time to revise it!`,
      });
    }
  });

  // Alert B: goal shortfall or reached
  if (weekMinutes < goalMinutes) {
    alerts.push({
      id: 'goal-shortfall',
      tone: 'indigo',
      text: `You're ${formatMinutes(remainingMinutes)} short of this week's target.`,
    });
  } else {
    alerts.push({
      id: 'goal-reached',
      tone: 'green',
      text: `🎉 Weekly goal reached! ${formatMinutes(weekMinutes)} studied.`,
    });
  }

  // Alert C: low average confidence <= 2
  subjectStats
    .filter((sub) => sub.avgConf <= 2)
    .forEach((sub) => {
      alerts.push({
        id: `low-conf-${sub.name}`,
        tone: 'coral',
        text: `${sub.name} confidence is low (${sub.avgConf.toFixed(1)}/5) — schedule a revision session.`,
      });
    });

  // Bonus alert: upcoming exam within 14 days
  if (exam && isValidDateString(exam.date)) {
    const daysLeft = -daysSince(exam.date);
    if (daysLeft === 0) {
      alerts.push({
        id: 'exam-today',
        tone: 'amber',
        text: `📝 ${exam.name} is today! Do a quick light review and stay calm.`,
      });
    } else if (daysLeft > 0 && daysLeft <= 14) {
      alerts.push({
        id: 'exam-soon',
        tone: 'indigo',
        text: `📅 ${exam.name} is in ${daysLeft} day${daysLeft === 1 ? '' : 's'}. Focus on your weakest topics.`,
      });
    }
  }

  return alerts;
}
