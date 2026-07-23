<div align="center">

# 🏋️ FitTrack AI

### Your Personalized AI Fitness Coach

**Your whole fitness journey. Finally connected.**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose_AI-4285F4?logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

*Most apps make you juggle one for food, one for workouts, one for weight, one for coaching. FitTrack AI is all of it — finally connected. It asks who you are and what you want, calculates real nutrition and workout targets from validated formulas, generates an actual weekly training plan, watches your reps through AI Vision, tracks progress against that plan — not just a log — and reviews your week with you, adjusting what comes next.*

</div>

---

## ✨ What FitTrack AI Does Now

### 🧭 Onboarding & Fitness Profile
- Guided multi-step setup: goal → body basics → lifestyle & schedule → equipment & environment → health screening
- Select your actual training weekdays (not just "3 days a week" — which three)
- Save-and-resume at any step; nothing is lost if you close the tab mid-setup
- Adults-only automated plan generation, with age-appropriate general guidance for younger users
- Health screening (pregnancy/breastfeeding, disclosed medical conditions, active injuries) gates automated plan generation — this isn't cosmetic, it actually blocks unsafe auto-generation and points you toward professional guidance instead

### 🎯 Personalized Nutrition Targets
- Deterministic BMR (Mifflin-St Jeor) and TDEE calculation from your profile — no AI guessing at your calorie needs
- Goal-based calorie adjustment (fat loss, muscle gain, maintenance, recomposition, general fitness) within safe, configurable limits
- Protein, fat, and carbohydrate targets calculated in a fixed, safety-checked order, always reconciling back to your total calorie target
- Every number is clearly labeled an **estimate** — never presented as an exact biological requirement
- Workout calories are shown as informational context and are **not** silently added back to your eating allowance, so your target never quietly inflates

### 🗓️ Real Workout Plans
- Plans built from reviewed, structured templates (2-day and 3-day full-body, 3-day and 4-day intermediate splits) matched to your experience and schedule
- Equipment, environment, and movement-limitation filtering — exercises you can't or shouldn't do are excluded before the plan ever reaches you
- Every planned day is scheduled to a real, local calendar date in your timezone — not just "Monday" in the abstract
- Reschedule a missed day without breaking your plan's structure; the original schedule stays visible alongside any changes
- Rest days are protected and shown explicitly — the plan never quietly schedules over them

### 🧑‍🏫 Daily Coach Dashboard
- One dashboard, not two: today's plan, nutrition progress, workout completion, weekly adherence, weight trend, and one prioritized insight — all in one place
- A single deterministic "next best action" — log a meal, start today's workout, or check in your weight, based on what's actually missing today
- Setup checklist and clear "not set" states for anyone who hasn't finished onboarding — no fake numbers, ever

### 🤖 AI Vision Trainer — Now Plan-Aware
> The flagship feature — an AI personal trainer that watches your form through your webcam, and now knows what you're actually supposed to be doing today.

- **Real-time pose detection** using Google's MediaPipe PoseLandmarker (33 body landmarks)
- **4 supported exercises**: Squats, Push-ups, Bicep Curls, Lunges
- Automatic rep counting via a finite state machine tracking joint angle thresholds
- Live, exercise-specific form evaluation (knee cave, hip sag/pike, body sway, knee-past-toes, and more)
- Skeleton overlay — green for good form, red for bad form
- Voice coaching with set-aware announcements ("Set 1 complete, 2 to go")
- **Set-level tracking against your plan**: launch a Vision session for a planned exercise and it shows your actual target — 3 sets × 10 reps — not just a running rep count
- **Multiple sessions can contribute to one planned exercise** — do 2 sets now, 1 set later, and it adds up correctly, with no double-counting
- A quick post-workout check-in (Easy / Appropriate / Too Hard) that feeds future plan adjustments — form accuracy informs this, but never silently controls your training volume on its own
- Every save is idempotent — retries, flaky connections, and double-taps never create duplicate sessions or duplicate progress
- **100% client-side AI** — no video data ever leaves your browser

### 📈 Weekly Review
- A deterministic, template-based summary of your week: nutrition adherence, workout completion, weight trend, and Vision performance
- Rule-based recommendations (keep the plan, adjust volume, focus on protein, consider recalculating) — the logic is transparent, not a black box
- Clear "not enough data yet" states instead of a review built on thin air
- Idempotent generation — refreshing or revisiting never creates a duplicate review for the same week

### 🧠 AI-Assisted Language & Adaptive Planning
- Natural-language explanations of *why* your targets and plan look the way they do, and a narrative version of your weekly review
- AI is used strictly for **explaining and summarizing numbers that are already correct** — it never calculates calories, macros, or workout volume, and every AI call has a deterministic fallback if it times out
- Weekly plan adjustments are always **proposed first** — you approve or dismiss them, nothing changes on your plan silently
- Monthly reassessment flow to update your profile and regenerate your plan and targets as your body and schedule change
- Full plan history — every past version of your plan and targets is kept, not overwritten

### 🍎 Nutrition Tracking
- Smart food search with autocomplete from a curated database of 60+ foods
- Automatic calorie & macronutrient calculation from quantity in grams
- Daily meal timeline with running calorie total, now shown against your real personalized target
- Historical food log with configurable date range

### 🏃 Workout Logging
- Smart exercise search with category filtering (cardio, strength, sports, mobility)
- Auto-calculates calories burned using the **MET formula**: `MET × weight × duration × 0.0175`
- Pulls your latest logged body weight for accurate calorie computation — no hardcoded fallback weight
- 60+ exercises with pre-configured MET values, muscle groups, equipment, and difficulty metadata
- Daily workout timeline and weekly activity charts

### ⚖️ Weight Tracking
- Log weight entries with historical trend visualization
- Linear regression-based trend analysis (stable / increasing / decreasing)
- Your latest weight log is the single source of truth for "current weight" everywhere in the app — profile, calorie calculations, and plan recalculation all read from the same place
- Goal progress shown as an estimated, non-guaranteed range — never a promised date

### 🧠 Intelligent Insights
- Workout consistency, calorie balance, and weight trend analysis
- AI Vision-specific insights: form accuracy trends, per-exercise breakdown, personal bests, AI vs. manual workout split, weakest form area, and form improvement over time

### 👤 User Profile
- Account management with fitness stats overview
- Editable fitness profile — update your goal, schedule, equipment, or health info any time, separate from your auth account
- Workout streak & total session tracking, weight progress summary, session security management

---

## 🛠️ Tech Stack

<table>
<tr><td><b>Layer</b></td><td><b>Technology</b></td></tr>
<tr><td>Frontend</td><td>React 18 · Vite 5 · TailwindCSS 3 · Framer Motion</td></tr>
<tr><td>Charts</td><td>Chart.js · react-chartjs-2</td></tr>
<tr><td>AI / Vision</td><td>MediaPipe PoseLandmarker · Web Speech API</td></tr>
<tr><td>AI Language</td><td>Provider-abstracted text generation for explanations & weekly narratives, with deterministic template fallback</td></tr>
<tr><td>Backend</td><td>Node.js · Express 4</td></tr>
<tr><td>Database</td><td>MongoDB · Mongoose 8</td></tr>
<tr><td>Auth</td><td>JWT · bcryptjs</td></tr>
<tr><td>Validation</td><td>express-validator</td></tr>
<tr><td>Testing</td><td>Jest — unit tests for nutrition, plan generation, scheduling, contributions, and safety checks</td></tr>
<tr><td>HTTP Client</td><td>Axios</td></tr>
<tr><td>Routing</td><td>React Router DOM 6</td></tr>
<tr><td>Dev Tools</td><td>Nodemon · Concurrently · Morgan</td></tr>
</table>

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** — [Local install](https://www.mongodb.com/docs/manual/installation/) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)
- A **webcam** (for AI Vision Trainer)
- A modern browser (Chrome or Edge recommended)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/fittrack-ai.git
cd fittrack-ai

# 2. Install all dependencies (root + server + client)
npm install

# 3. Configure environment variables
cp .env.example server/.env
```

Edit `server/.env` with your settings:

```env
MONGO_URI=mongodb://127.0.0.1:27017/fittrack_ai
JWT_SECRET=your_super_secret_random_string_here
CLIENT_ORIGIN=http://localhost:3000
PORT=5200

# Optional — only required once AI-assisted explanations/narratives are enabled
AI_PROVIDER_API_KEY=your_ai_provider_key_here
```

```bash
# 4. Seed the database with food & exercise reference data
cd server && npm run seed && cd ..

# 5. Start the application
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5200

On first login, you'll be guided through onboarding to build your fitness profile before your personalized targets and plan are generated. Existing accounts from before Phase 3 will see a "complete your setup" prompt instead of any fake numbers — all your historical logs remain untouched either way.

### Quick Setup (Alternative)

```bash
# One-command setup (macOS/Linux)
chmod +x setup.sh && ./setup.sh

# Windows
setup.bat
```

---

## 📁 Project Structure

```
fittrack-ai/
├── package.json                 # Monorepo root (concurrently)
├── setup.sh / setup.bat         # One-command setup scripts
├── docs/
│   └── nutrition-policy.md      # TDEE / exercise-calorie accounting policy
│
├── server/                      # Express Backend
│   ├── server.js                # Entry point
│   ├── config/db.js             # MongoDB connection
│   ├── middleware/               # Auth (JWT) + async error handler
│   ├── models/                  # Mongoose schemas (auth, logs, profile, plan, progress, review)
│   ├── controllers/             # Business logic
│   ├── services/                # Deterministic engines: nutrition, plan, safety, dates, progress
│   ├── routes/                  # API route definitions
│   ├── scripts/seed.js          # Database seeder
│   ├── data/                    # foods.json + exerciseLibrary.json + planTemplates.json
│   └── __tests__/               # Jest unit & integration tests
│
├── client/                      # React Frontend
│   ├── src/
│   │   ├── App.jsx              # Router + App Shell
│   │   ├── pages/                # Dashboard, Onboarding, FitnessProfile, WeeklyPlan,
│   │   │                          WeeklyReview, VisionTrainer, FoodLog, WeightTracker, etc.
│   │   ├── components/          # Reusable UI components
│   │   ├── hooks/                # useOnboardingStatus, useTodayPlan, useNutritionProgress
│   │   ├── services/api.js      # Axios + auth helpers
│   │   ├── styles/               # Global CSS + Tailwind
│   │   └── lib/mediapipe/       # AI Vision system
│   │       ├── poseDetector.js      # MediaPipe wrapper
│   │       ├── angleCalculator.js   # 3D joint angle math
│   │       ├── repCounter.js        # FSM-based rep counter
│   │       ├── skeletonRenderer.js  # Canvas overlay
│   │       ├── voiceCoach.js        # Web Speech coaching
│   │       └── exercises/           # 4 exercise validators
│   └── vite.config.js           # Vite + API proxy
│
└── documentation/               # Full technical docs
```

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    React + Vite (Port 3000)                    │
│                                                                │
│  Onboarding ── Daily Coach ── Plan/Review ── MediaPipe AI      │
│  Dashboard      (single page)   Pages         (Client-side)   │
│                                    │                           │
│                        Vite Proxy │  /api → :5200               │
└────────────────────────────────────┼───────────────────────────┘
                                     │
┌────────────────────────────────────┼───────────────────────────┐
│                    Express (Port 5200)                          │
│                                    │                           │
│  Auth Middleware ── Routes ── Controllers ── Service Layer      │
│  (JWT)                                        │                │
│                          ┌─────────────────────┼──────────┐    │
│                          │  nutritionEngine · planEngine   │    │
│                          │  safetyChecks · progressService │    │
│                          │  dateUtils (timezone-aware)      │    │
│                          └─────────────────────┬──────────┘    │
│                                    │           │                │
│                                    ▼           ▼                │
│                              Mongoose ODM  aiService            │
│                                    │      (fallback-safe,       │
│                                    ▼       metadata-only log)   │
│                               MongoDB                            │
│   (users, profiles, targets, plans, schedules, contributions,   │
│    progress, reviews, logs, vision sessions)                    │
└──────────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **Deterministic core, AI at the edges** — every calorie, macro, and workout-volume number comes from validated formulas and reviewed templates. AI is only ever used to explain or summarize numbers that were already calculated deterministically, and always has a template-based fallback.
- **Client-side pose detection** — all Vision AI runs in-browser via MediaPipe WASM/GPU. No video data ever leaves the client.
- **Stable IDs, not array positions** — planned exercises, plan days, and contributions are all referenced by immutable IDs, so rescheduling, exercise substitution, and multi-session progress never silently corrupt historical data.
- **Idempotency by design** — Vision session saves use a client-generated request ID, and every workout contribution is deduplicated by source, so retries and flaky connections never create duplicate sessions, activity logs, or progress records.
- **One source of truth per concept** — onboarding status lives only on the fitness profile, current weight is always read from the latest weight log, and only one nutrition target and one workout plan can ever be active per user, enforced at the database level.
- **Vision → Activity Bridge** — every AI workout still auto-creates an `ActivityLog` entry, unifying manual and AI-tracked data, now idempotently.
- **Vite Dev Proxy** — `/api` requests proxy to Express, avoiding CORS in development.

---

## 🔌 API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Group | Endpoints | Description |
|---|---|---|
| **Auth** | `POST /register` · `POST /login` · `GET /me` | User registration, login, profile |
| **Fitness Profile** | `GET /fitness-profile` · `PATCH /fitness-profile` · `POST /fitness-profile/complete` | Onboarding data collection, partial save & resume |
| **Nutrition** | `GET /nutrition/targets` · `POST /nutrition/recalculate` · `GET /nutrition/today-progress` | Deterministic target calculation & daily tracking |
| **Plan** | `GET /plan/active` · `GET /plan/today` · `GET /plan/week` · `POST /plan/generate` · `POST /plan/reschedule` | Workout plan generation, scheduling, and retrieval |
| **Plan Progress** | `POST /plan/exercise/:plannedExerciseId/complete` · `POST /plan/exercise/:plannedExerciseId/skip` | Manual completion and skip, idempotent contributions |
| **Coach** | `GET /coach/today` | Aggregated daily-coach dashboard payload |
| **Review** | `GET /review/latest` · `GET /review/history` | Deterministic weekly review, generated lazily and idempotently |
| **Food** | `POST /add` · `GET /search` · `GET /today` · `GET /history` | Food logging + database search |
| **Activity** | `POST /add` · `GET /search` · `GET /today` · `GET /history` | Workout logging + exercise search |
| **Weight** | `POST /update` · `GET /history` | Body weight tracking — single source of truth for "current weight" |
| **Insights** | `GET /summary` | Dashboard data (cards, charts, insights) |
| **Vision** | `POST /session` · `GET /history` · `GET /stats` · `GET /insights` | AI workout sessions, now plan-aware and idempotent |
| **Health** | `GET /health` | Server health check |

> 📖 See [Full API Documentation](documentation/FitTrackAI_Documentation.md#9-api-reference) for request/response examples.

---

## 🧪 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start both server and client concurrently |
| `npm run server` | Start only the Express server (nodemon) |
| `npm run client` | Start only the Vite dev server |
| `cd server && npm run seed` | Seed food & exercise reference data |
| `cd server && npm test` | Run the Jest test suite (nutrition, plan engine, scheduling, contributions, safety) |
| `cd server && npm start` | Start server in production mode |
| `cd client && npm run build` | Build client for production |
| `cd client && npm run preview` | Preview production build |

---

## 🎨 Design System

The app uses a **premium dark theme** with neon accents and glassmorphism:

| Element | Details |
|---|---|
| **Background** | Deep dark (`#0B0F1A`) with layered card surfaces |
| **Accents** | Electric Blue (`#4FD1FF`) · Fitness Green (`#22C55E`) · Energy Orange (`#F97316`) · AI Purple (`#A855F7`) · Alert Pink (`#FB7185`) |
| **Typography** | Inter (Google Fonts) |
| **Effects** | Neon glow shadows · Glassmorphism borders · Smooth gradients |
| **Animations** | Framer Motion page transitions · CSS float/shimmer/pop · SVG ring fills |

---

## 🤖 AI Vision Trainer — How It Works

```
1. User opens a planned exercise (or free-trains any of the 4 supported exercises)
2. If plan-linked: shows the actual target — e.g. "3 sets × 10 reps"
3. Browser requests camera access
4. MediaPipe PoseLandmarker model loads (~3 MB from CDN)
5. 3-2-1 countdown starts

6. Detection loop runs at ~60 FPS:
   ├── Detect 33 body landmarks via MediaPipe
   ├── Compute primary joint angles (3D dot product)
   ├── Check exercise-specific form rules
   ├── Update rep counter FSM (angle threshold crossings)
   ├── Track progress against the set/rep target, if plan-linked
   ├── Trigger voice announcements (set completion, form cues, milestones)
   ├── Draw skeleton overlay on canvas (green = good form, red = bad form)
   └── Calculate calories (reps × caloriesPerRep × weight/70)

7. User stops workout, optionally answers a quick difficulty check-in
8. Session summary displayed with stats
9. Results saved idempotently — one VisionSession, one ActivityLog,
   one plan contribution, even on retry or double-submit
```

**Supported Exercises:**

| Exercise | Primary Joint | Down / Up Thresholds | Form Checks |
|---|---|---|---|
| Squats 🦵 | Knee (hip→knee→ankle) | ≤100° / ≥155° | Chest angle, knee cave |
| Push-ups 💪 | Elbow (shoulder→elbow→wrist) | ≤90° / ≥155° | Body alignment, hip sag/pike |
| Bicep Curls 💪 | Elbow (shoulder→elbow→wrist) | ≥155° / ≤50° (inverted) | Upper arm stability, body sway |
| Lunges 🏃 | Knee (hip→knee→ankle, auto-detect front leg) | ≤105° / ≥150° | Torso lean, knee past toes |

---

## ⚠️ A Note on Safety

FitTrack AI's plan and nutrition engines follow deliberately conservative rules: calorie targets are always shown as estimates rather than exact requirements, automated plan generation is restricted to adults, and generation is blocked or restricted for disclosed pregnancy/breastfeeding, certain health conditions, and situations that call for professional guidance instead of an algorithm. FitTrack AI does not diagnose conditions or provide medical advice — it's a coaching tool, not a substitute for a doctor, dietitian, or physical therapist.

---


## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by Anchit Gupta**

*FitTrack AI — Not just tracking your fitness. Coaching it.*

</div>