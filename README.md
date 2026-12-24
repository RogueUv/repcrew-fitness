# RepCrew — Every Rep Moves You Forward

A polished, mobile-first, zero-equipment beginner fitness companion built with **React 18 + Vite 5 + Tailwind CSS 3 + Framer Motion + Lucide Icons**.

> *"Every rep moves you forward."* — Starting feels easy, progress stays visible, friendships stay supportive, and coming back after a break feels completely normal.

## Installation & Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Key Improvements Implemented

### 1. Today — Personalized Fitness Dashboard
- Personalized greeting, formatted current date, and daily motivational message.
- Interactive **Daily Mood & Energy Check-In** (`Low energy`, `Feeling okay`, `High energy`) that dynamically updates the recommended workout with a brief explanation.
- **Animated Daily Activity Progress Ring** + weekly active minutes card — all metrics derive directly from locally stored activity records (zero hardcoded stats).
- **SQUAD MOMENTUM** contribution strip, friend activity preview, paused-workout **Resume** banner, and quick-access shortcuts (**Walking**, **Stretching**, **Beginner**).

### 2. Squad — Social Fitness Experience
- Signature **SQUAD MOMENTUM** shared weekly goal with animated collective progress bar, individual contribution breakdown (no rankings), and **Crew Cheer** interactions.
- **3-day & 7-day Shared Challenges** with creation flow, **Join / Leave** toggle, and strict duplicate-contribution prevention (`appliedSourceIds`).
- **Activity Invitations & RSVP Attendee Roster** with form validation and duplicate RSVP prevention.
- Honestly labeled as local demo crew data (stored on your device, not a live multi-user backend).

### 3. Activities — Complete Beginner Workout Library & Reliable Player
- **8 Categories**: Quick, Full Body, Core, Lower Body, Upper Body, Stretching, Walking, Recovery.
- Live **search**, **duration filter**, **difficulty filter**, empty states, and **Workout Detail Preview Sheet** (instructions, target muscles, reps/duration, rest period, cue animation).
- Preserved **Activity Feed & Manual Log Upload** (synced with Progress and Squad Momentum).
- **Upgraded Workout Player**:
  - Uses **`Date.now()` elapsed timestamps** rather than trusting background `setInterval` ticks.
  - Safe **in-progress session persistence** in `localStorage` (`activeSession`).
  - Strict **duplicate-completion prevention** via unique `sessionId` and ref lock.
  - Start, pause, resume, skip, previous, 1-tap swap, rest countdown, and detailed completion screen showing actual elapsed time, exercises completed, earned minutes, updated progress, and unlocked badges.

### 4. Progress — Personal Fitness Journey
- **Weekly Activity Bar Chart** derived from real stored records + weekly goal completion bar.
- Total active minutes, completed workout count, comeback count, and dynamic **Activity Level**.
- **Achievement Badge Collection**: *First Move*, *Back Again*, *30 Minutes Strong*, *Squad Player*, and *Consistency Builder*.
- **6-Week Comeback Calendar** (Active `#B7FF00`, Comeback glowing ring, Rest sage, Unlogged outline — zero red/guilt), tap-to-inspect day panel, and intentional Rest Day toggle.
- **Recent Activity History**, **Personal Milestones**, editable daily goal & preferred duration, **Simulate Missed Day**, and **Reset Demo**.

### 5. Transparent Rule-Based Companion & Storage
- **Rule-Based Recommendation Engine** ([recommendationEngine.js](file:///d:/Fitness/src/utils/recommendationEngine.js)): considers energy level, previous workout, preferred duration, inactivity, and comfort level. Clearly labeled as rule-based (not generative AI) and isolated so a secure backend AI endpoint can be integrated later without exposing API keys.
- **Versioned Storage Schema v2** ([storage.js](file:///d:/Fitness/src/utils/storage.js)): safe JSON parsing, automatic migration from v1, schema validation, and fallback defaults.
- **Accessibility & Motion**: Wrapped in `<MotionConfig reducedMotion="user">`, `@media (prefers-reduced-motion: reduce)` CSS rules, keyboard focus-visible outlines, and smooth `layoutId` bottom navigation indicator.

## Known Limitations
- **Local-Only Persistence:** Data is stored in browser `localStorage` on your device. Demo crew profiles, cheers, and demo partner RSVPs are simulated locally rather than synced across a real multi-user backend.
- **Rule-Based Companion:** Recommendations use deterministic client-side rules rather than a live generative AI API (no API keys are exposed in frontend code).
- **No Medical Advice:** All routines are general beginner bodyweight movements; users should adjust or stop if anything feels uncomfortable.

## Exercise Demonstrations & Attribution

- **Asset Source:** Exercise data by [RepDB](https://repdb.co) (`RepDB/exercise-dataset`, **Free Tier License v1.0**).
- **Local Bundled Assets:** 47 verified 512×512 flat-style WebP illustrations are stored locally under `public/exercises/` and mapped cleanly via [exerciseMedia.js](file:///d:/Fitness/src/data/exerciseMedia.js).
  - Moving exercises display authentic **Start** and **Peak** pose pairs; holds, stretches, and single-pose moves show their static reference posture.
  - Note: We intentionally avoided bundling GIFs from `hasaneyldrm/exercises-dataset` because those media files belong to **Gym visual (`gymvisual.com`)** and are not MIT-licensed. We also excluded RepDB's `premium-samples/` folder (evaluation-only).

## Tech Stack
- React 18, Vite 5, Tailwind CSS 3
- Framer Motion (`framer-motion`)
- Lucide React (`lucide-react`)
- Manrope font (Google Fonts)
