# FitLife Pro

A cross-platform (iOS + Android) React Native fitness companion built with [Expo](https://expo.dev/). Tracks workouts, hydration, calories, and sleep — all stored locally with AsyncStorage. Dark mode included.

## Features

| Tab | What it does |
| --- | --- |
| 🏋️ **Workout** | Create custom workout templates (name, sets, reps, weight). Log sessions in one tap. View history and a 7-day volume progress chart. |
| 💧 **Water** | Set a daily liter goal, log glasses (configurable size), see a live progress bar, and toggle hourly push reminders. |
| 🥗 **Calories** | Search foods via the [Open Food Facts](https://world.openfoodfacts.org/) API, log them under breakfast/lunch/dinner/snack, view a daily calorie goal tracker and a macro pie chart. |
| 😴 **Sleep** | Log bed/wake times with a date-time picker, rate quality (1–5), see total hours and a 7-day sleep bar chart. |

Plus:

- Bottom-tab navigation across all four sections
- Dark / light / system theme toggle (top-right corner)
- 100% local data — nothing leaves the device (food search is the only network call)

## Tech stack

| Concern | Library |
| --- | --- |
| Framework | React Native + Expo SDK 54 (TypeScript) |
| Navigation | `@react-navigation/native` + `@react-navigation/bottom-tabs` |
| Storage | `@react-native-async-storage/async-storage` |
| Charts | `react-native-chart-kit` (+ `react-native-svg`) |
| Notifications | `expo-notifications` |
| Date pickers | `@react-native-community/datetimepicker` |
| Food data | Open Food Facts public API |

> **Note on charts:** the original brief mentioned Victory Native. We use `react-native-chart-kit` instead — it's MIT-licensed, works on Expo Go without Skia, and has a smaller install footprint. The chart code is isolated in each screen, so swapping libraries later is a small change.

## Getting started

```bash
npm install
npm run start    # Expo dev server
npm run android  # open in Android emulator / Expo Go
npm run ios      # open in iOS simulator (macOS only)
npm run web      # open in browser (notifications & native pickers degrade gracefully)
```

## Project layout

```
fitlife-pro/
├── App.tsx                 # Providers (theme, gesture, safe area) + nav root
├── app.json                # Expo config (plugins, theme)
├── src/
│   ├── Navigation.tsx      # Bottom tab navigator + theme integration
│   ├── theme/              # Theme context, colors, dark-mode toggle
│   ├── components/         # Reusable UI primitives (Card, Button, Input, …)
│   ├── screens/            # WorkoutScreen, WaterScreen, CaloriesScreen, SleepScreen
│   ├── storage/            # AsyncStorage-backed repositories per feature
│   └── utils/              # Date helpers, notifications, food API client
└── README.md
```

## Notes

- Food search uses Open Food Facts (free, no key, rate-limited). Results vary by region. Swap the implementation in `src/utils/foodApi.ts` to point at another provider if needed.
- Hourly water reminders use `expo-notifications` and are not supported on Web. Permissions are requested the first time the toggle is enabled.
- All persistence lives behind small modules in `src/storage/` — each one exposes a typed API so screens never touch AsyncStorage directly.
