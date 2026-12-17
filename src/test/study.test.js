import { describe, expect, it } from 'vitest';
import {
  computeAlerts,
  computeAnalytics,
  daysAgoISO,
  formatMinutes,
  todayISO,
  validateSession,
} from '../utils/storage';

describe('validateSession', () => {
  it('accepts valid session fields', () => {
    const errors = validateSession({
      date: todayISO(),
      subject: 'Science',
      minutes: 45,
      confidence: 3,
    });
    expect(errors).toEqual({});
  });

  it('rejects blank subject, negative/decimal/over-600 minutes, and future or pre-2020 dates', () => {
    const future = new Date();
    future.setDate(future.getDate() + 2);
    const futureISO = future.toISOString().slice(0, 10);

    const errors = validateSession({
      date: futureISO,
      subject: '   ',
      minutes: -5,
      confidence: 6,
    });
    expect(errors.date).toBeTruthy();
    expect(errors.subject).toBeTruthy();
    expect(errors.minutes).toBeTruthy();
    expect(errors.confidence).toBeTruthy();

    expect(
      validateSession({
        date: '2019-12-31',
        subject: 'Maths',
        minutes: 12.5,
        confidence: 4,
      })
    ).toMatchObject({
      date: expect.any(String),
      minutes: expect.any(String),
    });

    expect(
      validateSession({
        date: todayISO(),
        subject: 'Maths',
        minutes: 601,
        confidence: 4,
      }).minutes
    ).toBeTruthy();
  });
});

describe('computeAnalytics', () => {
  it('calculates 7-day total, goal progress, weakest subject, and streak', () => {
    const sessions = [
      { id: '1', date: daysAgoISO(0), subject: 'Maths', minutes: 60, confidence: 4 },
      { id: '2', date: daysAgoISO(1), subject: 'Science', minutes: 30, confidence: 2 },
      { id: '3', date: daysAgoISO(2), subject: 'History', minutes: 45, confidence: 2 },
      { id: '4', date: daysAgoISO(10), subject: 'English', minutes: 90, confidence: 5 },
    ];

    const stats = computeAnalytics(sessions, 10);
    expect(stats.weekMinutes).toBe(135);
    expect(formatMinutes(stats.weekMinutes)).toBe('2h 15m');
    expect(stats.progressPct).toBe(23);
    expect(stats.remainingMinutes).toBe(465);
    // Science and History both have avgConf 2, tie broken by fewer minutes (Science: 30 < History: 45)
    expect(stats.weakestSubject.name).toBe('Science');
    expect(stats.streak).toBe(3);
  });
});

describe('computeAlerts', () => {
  it('triggers neglected subject (3+ days), goal shortfall, and low confidence alerts', () => {
    const sessions = [
      { id: '1', date: daysAgoISO(4), subject: 'Science', minutes: 45, confidence: 2 },
      { id: '2', date: daysAgoISO(0), subject: 'Maths', minutes: 60, confidence: 4 },
    ];
    const alerts = computeAlerts(sessions, 10, null);
    expect(alerts.some((a) => a.text.includes("haven't studied Science for 4 days"))).toBe(true);
    expect(alerts.some((a) => a.text.includes('short of this week'))).toBe(true);
    expect(alerts.some((a) => a.text.includes('Science confidence is low'))).toBe(true);
  });

  it('removes neglected alert when a new Science session is logged today', () => {
    const sessions = [
      { id: '1', date: daysAgoISO(4), subject: 'Science', minutes: 45, confidence: 3 },
      { id: '2', date: daysAgoISO(0), subject: 'Science', minutes: 30, confidence: 4 },
    ];
    const alerts = computeAlerts(sessions, 1, null);
    expect(alerts.some((a) => a.text.includes("haven't studied Science"))).toBe(false);
    expect(alerts.some((a) => a.tone === 'green')).toBe(true);
  });
});
