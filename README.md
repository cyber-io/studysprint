# StudySprint ⚡ — Smart Study Planner

**IAIB 2026 · Problem statement: StudySprint — Smart Study Planner**

StudySprint is a personal study tracker that runs entirely in the browser. Students log daily study sessions and instantly see where their time goes, which subject is weakest or neglected, and how close they are to a weekly study-hours goal. No login, no server — everything is saved in the browser.

**Live app:** _add the published link here_

## Screenshots

| Laptop | Phone | Phone — add session | Phone — history |
| --- | --- | --- | --- |
| ![Dashboard on a laptop](docs/screenshots/dashboard-desktop.png) | ![Dashboard on a phone](docs/screenshots/phone-dashboard.png) | ![Add session bottom sheet](docs/screenshots/phone-add-session.png) | ![History cards on a phone](docs/screenshots/phone-history.png) |

## Features

| # | Requirement | How StudySprint does it |
| --- | --- | --- |
| **F1** | Add an entry | Form with date, subject (list + "Other" custom), minutes, 1–5 confidence and an optional note. Blank fields, zero/negative/decimal minutes, more than 600 minutes, future dates, dates before 2020 and impossible dates are rejected with a red message under the field. |
| **F2** | Saved history | All sessions listed newest first (by date, then time added). Saved in `localStorage` under `studysprint_v1`, so they survive refresh and reopening. Six fictional sample sessions are added only on the very first visit. |
| **F3** | Edit and delete | Edit opens the same form pre-filled. Delete asks inline "Delete? Yes / Cancel". Totals, charts, progress bar and alerts update immediately. |
| **F4** | Filter / search | Subject dropdown, From/To date range and a search box (matches subject or note), with an "N of M sessions" count and a Clear filters button. |
| **F5** | Goal and dashboard | Editable weekly goal in hours (default 10). Cards for total hours in the last 7 days, goal progress, weakest subject (lowest average confidence, ties broken by fewest minutes) and sessions this week. Bar chart of time per subject, 7-day daily chart, and a gradient progress bar with time remaining. |
| **F6** | Smart alerts | **Neglected subject (date-based):** "You haven't studied Science for 4 days. Time to revise it!" for any subject not studied in 3+ days — disappears when a new session is logged. **Goal shortfall:** "You're 5h 30m short of this week's target." or "🎉 Weekly goal reached!". **Low confidence:** shown when a subject's average confidence is 2 or lower. |

"This week" always means today plus the previous 6 days.

### Bonus features

- Study streak (consecutive days with at least one session)
- Exam countdown
- Focus timer (25-minute sprint / 5-minute break) that pre-fills the add form
- Export / import all data as a JSON file
- Dark mode

### Works on phones

Tested at 375px, 768px and 1280px with no sideways scrolling. On phones a fixed "＋ Add Session" button opens a bottom sheet, history becomes cards, and every button is at least 44px tall.

## Data format

```json
{
  "sessions": [
    { "id": "uuid", "date": "2026-12-15", "subject": "Science", "minutes": 45, "confidence": 3, "note": "Photosynthesis", "createdAt": 1765800000000 }
  ],
  "goalHoursPerWeek": 10,
  "examName": "",
  "examDate": ""
}
```

Only sample/fictional data is included. There are no passwords, API keys or secrets in this repository.

## Run it locally

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev      # open the address it prints
npm test         # runs the rule tests
npm run build    # production build
```

## Project structure

```
src/utils/storage.js           study rules: validation, totals, weakest subject, alerts, storage
src/components/                Navbar, StatCards, ChartsRow, AlertsFeed, BonusesRow, SessionForm, HistoryPanel
src/App.jsx                    main page, state management, mobile bottom sheet, toasts
src/test/study.test.js         Vitest tests for the rules above
```

## Tools & libraries used

- **React 19** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Chart.js** + **react-chartjs-2** — charts
- **lucide-react** — icons
- **Vitest** — tests
- **Google Fonts** — Plus Jakarta Sans and Sora
- **Antigravity (Gemini 4 Hydrogen)** — AI coding assistant
