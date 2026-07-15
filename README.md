# AuraFocus

A focus-tracking app built with React Native (Expo) that helps you build deep work habits through real-time session monitoring, streak tracking, and personal insights.

## Features

- **Focus / Distraction Timer** — Toggle between focused and distracted states with a single tap. Timer displays elapsed time for the current session.
- **Session History** — View completed days with a bar chart showing the last 7 days of focused time. Each day's sessions, intention, and goal status are displayed.
- **Daily Goal Tracking** — Set a daily focus target (in minutes). A horizontal progress bar shows how close you are to hitting your goal, with a gold indicator when met.
- **Streak System** — Maintain a streak by hitting your daily goal. Includes a grace rule: if no day was recorded between your last goal hit and today, the streak is preserved.
- **Level System** — Level up as you accumulate focused hours:
  - Apprentice (0–5 hrs)
  - Focus Initiate (5–20 hrs)
  - Deep Work Practitioner (20–100 hrs)
  - Zen Master (100+ hrs)
- **Insights** — Discover your peak performance time based on when you stay focused the longest, plus an hourly energy distribution view.
- **Intention Setting** — Set an intention before starting a focus session to anchor your work.
- **Smart Break Reminders** — After 90 minutes of continuous focus, you'll be prompted to take a break.
- **Background Gap Detection** — When the app returns from background, it detects how long you were away and asks whether you were focused or distracted during that gap.
- **Haptic Feedback** — Subtle vibrations on session completions and alerts.
- **Keep Screen Awake** — The screen stays on while a timer is active.
- **Customizable Settings** — Adjust daily goal, focus session length, and break length. Reset your streak from settings.
- **Nocturnal Safety** — Auto-closes unfinished sessions at midnight and detects clock adjustments to maintain timing integrity.

## Screens

| Screen | Description |
|--------|-------------|
| **Home** | Main timer, live status pill, current focus/distraction tracking, progress bar, session arc, session count, streak mini-card, and controls |
| **History** | List of completed days with a 7-day bar chart showing focused time per day |
| **Insights** | Peak performance hour, hourly energy distribution chart, current level with progress, and a tip card |
| **Settings** | Configure daily goal (1–1440 min), focus session length, break length (1–60 min), and streak management |
| **Day Summary** | End-of-day summary showing sessions, intention, goal hit status, and focus time breakdown |

## Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) 0.80+ with [Expo](https://expo.dev/) SDK 54
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Storage**: [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) for persistence
- **Animations**: [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/)
- **Graphics**: [react-native-svg](https://github.com/software-mansion/react-native-svg) for charts and visualizations
- **Fonts**: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) via `@expo-google-fonts/space-grotesk`
- **Haptics**: `expo-haptics`
- **Blur Effects**: `expo-blur`
- **Linear Gradients**: `expo-linear-gradient`
- **Screen Wake Lock**: `expo-keep-awake`
- **Icons**: `@expo/vector-icons` (Ionicons)
- **Build & Deploy**: [EAS Build](https://docs.expo.dev/build/introduction/) + [EAS Update](https://docs.expo.dev/eas-update/)
- **Architecture**: [New Architecture](https://docs.expo.dev/guides/new-architecture/) enabled (`newArchEnabled: true`)

## Project Structure

```
aurafocus/
├── app/                    # Expo Router pages
│   ├── _layout.tsx         # Root layout (fonts, splash, error boundary)
│   ├── index.tsx           # Home screen (timer, progress, controls)
│   ├── history.tsx         # Day history with 7-day chart
│   ├── insights.tsx        # Peak time, energy map, levels
│   ├── settings.tsx        # Goal and timer configuration
│   └── summary/
│       └── [date].tsx      # End-of-day summary
├── components/             # Reusable UI components
│   ├── ActionButton.tsx
│   ├── BackgroundModal.tsx
│   ├── BreakModal.tsx
│   ├── DayCounter.tsx
│   ├── DaySummaryCard.tsx
│   ├── EnergyMap.tsx
│   ├── ErrorBoundary.tsx
│   ├── FocusLevelBadge.tsx
│   ├── HeatmapGrid.tsx
│   ├── HorizontalProgressBar.tsx
│   ├── IntentionCard.tsx
│   ├── IntentionModal.tsx
│   ├── ProgressRing.tsx
│   ├── RanksModal.tsx
│   ├── SessionArc.tsx
│   ├── StreakBadge.tsx
│   └── TimerDisplay.tsx
├── hooks/                  # Custom React hooks
│   ├── useDayStore.ts      # Day CRUD + validation via AsyncStorage
│   ├── useSettings.ts      # Settings persistence
│   ├── useStreak.ts        # Streak calculation with grace rule
│   ├── useTimer.ts         # Core timer logic
│   └── useUserStats.ts     # Level calculations & hourly distribution
├── constants/
│   └── theme.ts            # Theme colors, spacing, fonts, rank config
├── types/
│   └── index.ts            # TypeScript type definitions
├── utils/
│   └── calculate.ts        # Utility functions for duration, formatting, heatmap
├── assets/                 # App icons and splash screen images
├── app.json                # Expo configuration
├── eas.json                # EAS Build profiles
└── tsconfig.json           # TypeScript configuration
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- iOS Simulator (macOS) or Android Emulator (or a physical device with Expo Go)

### Install

```bash
git clone <repo-url>
cd aurafocus
npm install
```

### Run

```bash
npx expo start
```

Then press `i` for iOS, `a` for Android, or `w` for web.

### Build

```bash
# Android
npm run build:android

# iOS
npm run build:ios

# OTA Update
npm run update
```

## How It Works

### Timer Lifecycle

1. **Idle** → Tap play → Set an intention → Session starts in "focused" state
2. **Focused** → Tap pause → Marks current session as ended, opens a "distracted" session
3. **Distracted** → Tap play → Ends the distraction, resumes a "focused" session
4. **End Day** → Finalizes all open sessions, calculates goal hit status, navigates to summary

### Data Model

Each day is stored as a `Day` object containing an array of `Session` entries. Each session has a type (`focused` or `distracted`), a start time, and an end time (or `null` if ongoing). Data is persisted to AsyncStorage with validation on read to prevent corruption from stale or malformed data.

### Streak Rules

- Streak increments each time the daily goal is hit.
- If a day is recorded and the goal is **not** hit, the streak resets to 0.
- If no day is recorded (skip a day), the streak is preserved (grace rule).

### Levels

Progress is calculated from total lifetime focused minutes. The current level is shown on the home screen as a compact badge and on the insights screen with full progress details.

## Theme

The app uses a warm, minimal palette:

| Token | Value |
|-------|-------|
| Background | `#F5F0E8` (cream/beige) |
| Primary | `#2A2420` (dark brown/black) |
| Surface | `#E8E0D0` (light tan) |
| Success / Focused | `#5EBF8A` (emerald green) |
| Distracted | `#EF4444` (red) |
| Gold (goal met) | `#C9A84C` |

All UI text uses the **Space Grotesk** font family.

## Architecture Decisions

- **No external state management** — The app relies on React's built-in `useState` and `useEffect` with AsyncStorage for persistence. This keeps the dependency footprint small.
- **Data validation** — Every `Day` object read from storage is validated against a schema to gracefully handle corrupt or outdated data.
- **Grace rule for streaks** — Users aren't penalized for skipping days, only for failing to meet a goal on a day they actively recorded.
- **Gap detection** — When the app is backgrounded, it captures the time away and prompts the user to categorize the gap as focused or distracted, maintaining session integrity.
- **Clock safety** — Detects manual clock adjustments (both forward and backward) and adjusts session timestamps to prevent negative durations or wildly incorrect data.

## License

Private — All rights reserved.
