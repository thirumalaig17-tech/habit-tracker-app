# Habit Tracker with Local Storage

A clean, responsive **Habit Tracker** mobile app built with **React Native (Expo SDK 58)**, **TypeScript (strict mode)**, and **AsyncStorage** so every habit, daily check-in, and streak survives app restarts.

---

## Screenshots

> Every screenshot below is captured directly from the compiled Expo production web build (`npx expo export --platform web`) at mobile viewport (`390 × 844`) by GitHub Actions after running automated functional checks.

| Today Screen (Starter Habits & Streaks) | Weekly View (7-Day Completion Matrix) |
| :---: | :---: |
| ![Today Screen](screenshots/01-today-screen.png) | ![Weekly View](screenshots/02-weekly-view.png) |

| Input Validation (Empty & Duplicate Names) | Persisted Across Full App Reload |
| :---: | :---: |
| ![Input Validation](screenshots/03-add-habit-validation.png) | ![Persisted After Reload](screenshots/04-persisted-after-reload.png) |

| Delete Confirmation Dialog | Missed Day Streak Reset |
| :---: | :---: |
| ![Delete Confirmation](screenshots/05-delete-confirmation.png) | ![Missed Day Reset](screenshots/06-missed-day-reset.png) |

---

## How the Data Is Stored

This app uses **`@react-native-async-storage/async-storage`** (local key-value persistence on the device — backed by SQLite/SharedPreferences/UserDefaults on native mobile and `localStorage` on web). All storage logic is isolated in [`src/storage/habitStorage.ts`](src/storage/habitStorage.ts).

### Storage Key & Schema

- **Key:** `@habit_tracker_v1/habits`
- **Schema Version:** `1`
- **Format:** UTF-8 JSON object containing the schema version, last update timestamp, and array of habit records:

```json
{
  "schemaVersion": 1,
  "updatedAt": "2027-01-01T10:30:00.000Z",
  "habits": [
    {
      "id": "starter-drink-water",
      "name": "Drink Water",
      "dailyTarget": 8,
      "unit": "glasses",
      "color": "#2563EB",
      "completedDates": [
        "2026-12-28",
        "2026-12-29",
        "2026-12-30",
        "2026-12-31",
        "2027-01-01"
      ],
      "createdAt": "2027-01-01T08:00:00.000Z"
    }
  ]
}
```

### Persistence Lifecycle

1. **First Launch Seeding:** When `AsyncStorage.getItem('@habit_tracker_v1/habits')` returns `null`, 3 starter habits are seeded (`Drink Water`, `Morning Walk`, `Read Book`) so users can immediately see active streaks, a pending habit, and a missed-day reset. Once saved, deleting all habits stores `[]` so deleted items are never re-seeded.
2. **Safe Hydration & Recovery:** On every app launch, stored JSON is parsed and validated by `sanitizeStoredHabits()` to remove malformed records, deduplicate IDs, verify valid colours, and sort/deduplicate `completedDates`.
3. **Automatic Save on Every Mutation:** Creating, editing, deleting, or toggling any day writes the updated payload immediately to `AsyncStorage`.
4. **Timezone-Safe Date Keys:** Completions are stored as local calendar strings (`YYYY-MM-DD`) via [`src/utils/dates.ts`](src/utils/dates.ts) instead of UTC timestamps, preventing midnight shift bugs across time zones, month ends, year boundaries, and leap years.
5. **Streak & Missed-Day Reset Logic ([`src/utils/streaks.ts`](src/utils/streaks.ts)):**
   - If **today** is completed, consecutive completed days are counted backwards from today.
   - If **today** is not completed yet, yesterday's streak stays alive until midnight.
   - If **neither today nor yesterday** is completed, the streak immediately resets to **`0`**.
   - Reopening the app also refreshes `todayKey` on `AppState` `'active'` events to handle overnight rollover.

---

## Requirements & Checklist

- [x] **Add a habit (name, daily target, colour) and mark it done for today** (`HabitFormModal.tsx`, `HabitCard.tsx`)
- [x] **Store data locally with AsyncStorage** (`src/storage/habitStorage.ts`)
- [x] **Show current streak (and best streak) for each habit** (`src/utils/streaks.ts`)
- [x] **Edit and delete habits with confirmation dialog** (`HabitFormModal.tsx`, `ConfirmDeleteModal.tsx` — custom accessible modal works on Android, iOS, and Web)
- [x] **Weekly view showing 7 days marked done or not done** (`WeeklyScreen.tsx` full grid + compact 7-day strip on each Today card)
- [x] **Validate input: no empty names and no duplicates** (`src/utils/validation.ts` — case-insensitive & whitespace-normalized)
- [x] **Closing and reopening keeps every habit and streak** (verified automatically via Playwright reload test in CI)
- [x] **A missed day resets the streak correctly** (verified via unit tests and live Weekly View toggle test in CI)
- [x] **Deleting asks for confirmation** (Cancel keeps the habit; Delete removes it permanently across reload)

---

## Tech Stack

- **Framework:** [React Native](https://reactnative.dev/) (`0.88.2`) with [Expo SDK 58](https://docs.expo.dev/) (`~58.1.5`)
- **Language:** TypeScript (`~6.0.3`, strict mode)
- **Navigation:** `@react-navigation/native` & `@react-navigation/bottom-tabs` (`Today` & `Weekly` tabs)
- **Local Storage:** `@react-native-async-storage/async-storage` (`^2.1.2`)
- **Icons:** `@expo/vector-icons` (`Ionicons`)
- **Verification & CI:** GitHub Actions, Node.js test runner, Playwright headless Chromium

---

## Project Structure

```text
habit-tracker-app/
├── assets/
│   └── icon.png                        # Custom Habit Tracker app icon
├── screenshots/                        # CI-verified screenshots of every flow
├── scripts/
│   └── verify-and-screenshot.mjs       # Playwright end-to-end checks & screenshots
├── src/
│   ├── components/
│   │   ├── ConfirmDeleteModal.tsx      # Confirmation modal before deleting a habit
│   │   ├── EmptyState.tsx              # Friendly empty state with Add CTA
│   │   ├── HabitCard.tsx               # Card with toggle, streak badge, edit/delete, 7-day dots
│   │   ├── HabitFormModal.tsx          # Add/Edit form with colour picker & inline validation
│   │   └── SummaryBanner.tsx           # Daily completion progress bar & best active streak
│   ├── context/
│   │   └── HabitsContext.tsx           # App state, CRUD, midnight rollover & persistence sync
│   ├── navigation/
│   │   ├── AppNavigator.tsx            # Bottom tab navigation (Today / Weekly)
│   │   └── types.ts                    # Typed route parameters
│   ├── screens/
│   │   ├── TodayScreen.tsx             # Today's habits list & add button
│   │   └── WeeklyScreen.tsx            # 7-day matrix view with interactive day toggles
│   ├── storage/
│   │   └── habitStorage.ts             # AsyncStorage read/write, schema validation & seeding
│   ├── theme/
│   │   └── theme.ts                    # Centralized colours, spacing, typography & shadows
│   ├── types/
│   │   └── habit.ts                    # TypeScript interfaces
│   └── utils/
│       ├── dates.ts                    # Local YYYY-MM-DD helpers (month/leap-year safe)
│       ├── streaks.ts                  # Current/longest streak & 7-day status calculators
│       └── validation.ts               # Empty name, duplicate & daily target validation
├── tests/
│   └── logic.test.mjs                  # Automated unit tests for dates, streaks & validation
├── .github/workflows/ci.yml            # Typecheck, unit tests, Android/Web build & screenshots
├── App.tsx
├── app.json
├── index.ts
├── package.json
└── tsconfig.json
```

---

## How to Run Locally

### Prerequisites

- **Node.js** `>= 22` — [Download Node.js](https://nodejs.org/)
- **Git** — [Download Git](https://git-scm.com/)
- *(Optional)* **Expo Go** app on Android/iOS to scan the QR code and test on your phone

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/thirumalaig17-tech/habit-tracker-app.git
cd habit-tracker-app

# 2. Install dependencies
npm install

# 3. Start the Expo dev server
npx expo start
```

- Press **`w`** to open in the browser
- Press **`a`** to open on an Android Emulator
- Scan the **QR code** with **Expo Go** on your phone

### Verification Commands

```bash
npm run typecheck       # TypeScript strict type checking
npm run export:android  # Verify Android JS bundle compiles cleanly
npm run export:web      # Build static web bundle
```

---

## Recommended YouTube Tutorials

- **Build Your First Mobile App with React Native & Expo (Habit Tracker)** by *RKTech Learn* — end-to-end Habit Tracker (`HabitPulse`) using Expo, streaks, and `AsyncStorage`
- **Expo SQLite Tutorial for Beginners** — alternative relational local storage option using `expo-sqlite`
- **Code with Beto** — React Native & Expo tutorials covering `AsyncStorage`, local-first storage, and `expo-sqlite`
