<div align="center">

# 🏋️ FitTrack AI

### Your Personalized AI Fitness Coach

### 🚀 Live Demo

**[🌐 Try FitTrack AI](https://fit-track-ai-sooty.vercel.app/)**

## 📸 Application Screenshots

### 🏠 Landing Page

![FitTrack AI Landing Page](documentation/screenshots/landing-page.png)

### 📊 Dashboard

![FitTrack AI Dashboard](documentation/screenshots/dashboard.png)

### 🏋️ AI Vision Trainer

![FitTrack AI Vision Trainer](documentation/screenshots/ai-vision-trainer.png)

### 📅 Weekly Plan

![FitTrack AI Weekly Plan](documentation/screenshots/weekly-plan.png)

### 📈 Weekly Review

![FitTrack AI Weekly Review](documentation/screenshots/weekly-review.png)

> ℹ️ **Note:** The backend is hosted on Render's free tier and may take a few seconds to wake up after a period of inactivity.

> Create an account and experience the complete AI-powered fitness coaching lifecycle — from onboarding and personalized planning to workout tracking, weekly reviews, and adaptive next-week planning.

**Your whole fitness journey. Finally connected.**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose_AI-4285F4?logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Jest](https://img.shields.io/badge/Tests-23_Suites_|_320_Tests-C21325?logo=jest&logoColor=white)](#-testing)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

*Most apps make you juggle one for food, one for workouts, one for weight, one for coaching. FitTrack AI is all of it — finally connected. It asks who you are and what you want, calculates real nutrition and workout targets from validated formulas, generates an actual weekly training plan with per-day active calorie targets, watches your reps through AI Vision, tracks progress against that plan — not just a log — reviews your week with you, and generates the next week's plan with intelligent adaptations.*

</div>

---

## ✨ Highlights

| Feature | What it does |
|---|---|
| 🤖 **AI Vision Trainer** | Real-time pose detection via MediaPipe — counts reps, checks form, overlays a color-coded skeleton, and coaches you by voice. **100% client-side** — no video data ever leaves your browser. |
| 🎯 **Personalized Targets** | Deterministic BMR (Mifflin-St Jeor) → TDEE → calorie & macro targets. No AI guessing — every number is a transparent, safety-checked **estimate**. |
| 🗓️ **Real Workout Plans** | Template-based plans (2–4 day splits) scheduled to actual calendar dates in your timezone, with MET-based active calorie targets per training day. |
| 🔄 **Weekly Lifecycle** | Complete your week → review performance → get adapted next-week plan with micro-progressions. Plans generated one week at a time, not one fixed plan forever. |
| 📈 **Weekly Review** | Nutrition adherence, workout completion, active calorie tracking, weight trend, goal progress, and Vision form analysis — all deterministic with transparent recommendations. |
| 🎯 **Goal Timeline** | Estimated journey duration with conservative weekly rate targets (0.35 kg/wk loss, 0.2 kg/wk gain), dynamically recalculated from observed progress. |
| 🧠 **AI Coach** | Natural-language explanations and plan adjustment proposals powered by Google Gemini — always proposed first, never auto-applied, with template fallback. |
| 🧭 **Zero-Config Onboarding** | 5-step wizard → auto-generates nutrition targets, goal timeline, and Week 1 plan. Dashboard is fully operational on first visit — no manual steps. |

---

## ✨ What FitTrack AI Does

<details>
<summary><strong>🧭 Onboarding & Fitness Profile</strong></summary>

- Guided multi-step setup: goal → body basics → lifestyle & schedule → health screening → review
- Select your actual training weekdays (not just "3 days a week" — which three)
- Save-and-resume at any step; nothing is lost if you close the tab mid-setup
- Adults-only automated plan generation, with age-appropriate general guidance for younger users
- Health screening (pregnancy/breastfeeding, disclosed medical conditions) gates automated plan generation — this isn't cosmetic, it actually blocks unsafe auto-generation and points you toward professional guidance instead

</details>

<details>
<summary><strong>🎯 Personalized Nutrition Targets</strong></summary>

- Deterministic BMR (Mifflin-St Jeor) and TDEE calculation from your profile — no AI guessing at your calorie needs
- Goal-based calorie adjustment (fat loss, muscle gain, endurance, maintenance, general health) within safe, configurable limits
- Protein, fat, and carbohydrate targets calculated in a fixed, safety-checked order, always reconciling back to your total calorie target
- Every number is clearly labeled an **estimate** — never presented as an exact biological requirement
- Workout calories are shown as informational context and are **not** silently added back to your eating allowance, so your target never quietly inflates

</details>

<details>
<summary><strong>🗓️ Real Workout Plans + Active Calorie Targets</strong></summary>

- Plans built from reviewed, structured templates (2-day and 3-day full-body, 3-day and 4-day intermediate splits) matched to your experience and schedule
- Every planned day is scheduled to a real, local calendar date in your timezone — not just "Monday" in the abstract
- **Active calorie targets** calculated per training day using MET values from the exercise library — rest days have no target (displayed as "Rest Day")
- Plans are generated **one week at a time** — the next week is created after you complete a weekly review, with micro-progressions based on your adherence
- Rest days are protected and shown explicitly — the plan never quietly schedules over them
- Vision-supported exercises (squats, push-ups, bicep curls, lunges) are flagged in the plan for direct AI Vision integration
- 200+ exercises in the library with MET values, categories, equipment, and muscle group metadata

</details>

<details>
<summary><strong>🤖 AI Vision Trainer — Plan-Aware</strong></summary>

> The flagship feature — an AI personal trainer that watches your form through your webcam, and now knows what you're actually supposed to be doing today.

- **Real-time pose detection** using Google's MediaPipe PoseLandmarker (33 body landmarks)
- **4 supported exercises**: Squats, Push-ups, Bicep Curls, Lunges
- Automatic rep counting via a finite state machine tracking joint angle thresholds
- Live, exercise-specific form evaluation (knee cave, hip sag/pike, body sway, knee-past-toes, and more)
- Skeleton overlay — green for good form, red for bad form
- Voice coaching with set-aware announcements ("Set 1 complete, 2 to go")
- **Set-level tracking against your plan**: launch a Vision session for a planned exercise and it shows your actual target — 3 sets × 10 reps — not just a running rep count
- **Multiple sessions can contribute to one planned exercise** — do 2 sets now, 1 set later, and it adds up correctly, with no double-counting
- A quick post-workout check-in (Easy / Appropriate / Too Hard) that feeds future plan adjustments
- Every save is idempotent — retries, flaky connections, and double-taps never create duplicate sessions or duplicate progress
- **100% client-side AI** — no video data ever leaves your browser

</details>

<details>
<summary><strong>🧑‍🏫 Daily Coach Dashboard</strong></summary>

- One dashboard, not two: today's plan, nutrition progress, workout completion, active calorie progress, goal timeline, weekly adherence, weight trend, and one prioritized insight — all in one place
- **Exercise-level workout tracking** — shows "2 of 5 completed" per exercise, not just binary workout done/not-done
- **Active calorie progress** — live tracking of calories burned against today's MET-based target
- A single deterministic "next best action" — log a meal, start today's workout, or check in your weight, based on what's actually missing today
- Setup checklist and clear "not set" states for anyone who hasn't finished onboarding — no fake numbers, ever

</details>

<details>
<summary><strong>📈 Weekly Review + Next-Week Generation</strong></summary>

- A deterministic, template-based summary of your week: nutrition adherence, workout completion, active calorie adherence, weight trend, goal progress, and Vision performance
- **Active calorie breakdown**: planned vs. actual per training day, with weekly adherence percentage
- **Goal progress tracking**: current weight vs. target, progress percentage, dynamically recalculated timeline
- Rule-based recommendations (keep the plan, adjust volume, focus on protein, consider recalculating) — the logic is transparent, not a black box
- **Generate Next Week** — one button to create your next week's adapted plan with micro-progressions based on this week's review
- Adaptation engine determines progression type: maintain (fix adherence first), progress (+1 rep/set), deload (reduce volume), or adjust (modify targets)
- Clear "not enough data yet" states instead of a review built on thin air
- Idempotent generation — refreshing or revisiting never creates a duplicate review for the same week

</details>

<details>
<summary><strong>🧠 AI-Assisted Language & Adaptive Planning</strong></summary>

- Natural-language explanations of *why* your targets and plan look the way they do, and a narrative version of your weekly review
- AI is used strictly for **explaining and summarizing numbers that are already correct** — it never calculates calories, macros, or workout volume, and every AI call has a deterministic fallback if it times out
- Weekly plan adjustments are always **proposed first** — you approve or dismiss them, nothing changes on your plan silently
- Full plan history — every past version of your plan and targets is kept, not overwritten

</details>

<details>
<summary><strong>🍎 Nutrition · 🏃 Workout · ⚖️ Weight Tracking</strong></summary>

**Nutrition Tracking**
- Smart food search with autocomplete from a curated database of 60+ foods
- Automatic calorie & macronutrient calculation from quantity in grams
- Daily meal timeline with running calorie total shown against your personalized target
- Historical food log with configurable date range

**Workout Logging**
- Smart exercise search with category filtering (cardio, strength, sports, mobility)
- Auto-calculates calories burned using the **MET formula**: `MET × weight × duration × 0.0175`
- Pulls your latest logged body weight for accurate calorie computation — no hardcoded fallback weight
- 200+ exercises with pre-configured MET values, categories, equipment, and muscle group metadata
- Daily workout timeline and **real** weekly activity chart (actual data, no hardcoded demos)

**Weight Tracking**
- Log weight entries with historical trend visualization
- **30-Day Weight Change** metric based on actual calendar dates (not log entry count)
- Linear regression-based trend analysis (stable / increasing / decreasing)
- Your latest weight log is the single source of truth for "current weight" everywhere in the app

</details>

<details>
<summary><strong>🧠 Insights · 👤 Profile</strong></summary>

**Intelligent Insights**
- Workout consistency, calorie balance, and weight trend analysis
- AI Vision-specific insights: form accuracy trends, per-exercise breakdown, personal bests, AI vs. manual workout split, weakest form area, and form improvement over time

**User Profile**
- Account management with fitness stats overview
- Editable fitness profile — update your goal, schedule, or health info any time, separate from your auth account
- Workout streak & total session tracking, weight progress summary, session security management

</details>

---

## 🛠️ Tech Stack

<table>
<tr><td><b>Layer</b></td><td><b>Technology</b></td></tr>
<tr><td>Frontend</td><td>React 18 · Vite 5 · TailwindCSS 3 · Framer Motion</td></tr>
<tr><td>Charts</td><td>Chart.js · react-chartjs-2</td></tr>
<tr><td>AI / Vision</td><td>MediaPipe PoseLandmarker · Web Speech API</td></tr>
<tr><td>AI Language</td><td>Google Gemini (via @google/generative-ai), with deterministic template fallback</td></tr>
<tr><td>Backend</td><td>Node.js · Express 4</td></tr>
<tr><td>Database</td><td>MongoDB · Mongoose 8</td></tr>
<tr><td>Auth</td><td>JWT · bcryptjs</td></tr>
<tr><td>Validation</td><td>express-validator</td></tr>
<tr><td>Rate Limiting</td><td>ioredis (Redis in prod, in-memory fallback in dev)</td></tr>
<tr><td>Testing</td><td>Jest — 23 test suites, 320 tests covering nutrition, plan generation, scheduling, contributions, safety, AI coach, and more</td></tr>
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
git clone https://github.com/AnchitCode/FitTrack-AI.git
cd FitTrack-AI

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

# Optional — enables AI Coach explanations & proposals
AI_PROVIDER_API_KEY=your_google_gemini_api_key_here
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

### Quick Setup (Alternative)

```bash
# One-command setup (macOS/Linux)
chmod +x setup.sh && ./setup.sh

# Windows
setup.bat
```

### First-Time User Flow

1. Register an account on the signup page
2. Complete the guided 5-step onboarding wizard:
   - **Step 1** — Select your fitness goal (lose weight, build muscle, improve endurance, maintain fitness, general health)
   - **Step 2** — Enter body basics (date of birth, gender, height, weight)
   - **Step 3** — Set activity level and choose your workout weekdays
   - **Step 4** — Health screening (conditions, pregnancy/breastfeeding disclosure)
   - **Step 5** — Review & confirm
3. On completion, the system auto-generates (sequentially, idempotently):
   - 🎯 **Nutrition targets** — BMR → TDEE → calories & macros
   - 📊 **Goal target & timeline** — estimated journey duration with conservative rates
   - 🗓️ **Week 1 workout plan** — full schedule with exercises, sets/reps, and active calorie targets
4. Your Daily Coach Dashboard is fully operational — **no manual "Generate Plan" button needed**

### Weekly Lifecycle

```
Onboarding → Goal Target → Week 1 Plan + Active Calories
    → Daily Tracking → Weekly Review → Adaptation → Next Week Plan → ...
```

Plans are generated **one active week at a time**, with micro-progressions based on adherence.

---

## 📁 Project Structure

```
fittrack-ai/
├── package.json                 # Monorepo root (concurrently)
├── setup.sh / setup.bat         # One-command setup scripts
│
├── server/                      # Express Backend
│   ├── server.js                # Entry point — mounts all 13 route groups
│   ├── config/db.js             # MongoDB connection (Mongoose)
│   ├── middleware/              # Auth (JWT), async handler, AI access control, rate limiter
│   ├── models/                  # 17 Mongoose schemas (auth, profile, plan, progress, review, AI, goals)
│   ├── controllers/             # 14 controllers — business logic layer
│   ├── services/                # 17 services — deterministic engines & AI abstraction
│   │   ├── nutritionEngine.js       # BMR → TDEE → calories → macros
│   │   ├── planEngine.js            # Template selection & plan generation
│   │   ├── goalTargetEngine.js      # Goal timeline & progress calculation
│   │   ├── activeCalorieEngine.js   # MET-based active calorie targets
│   │   ├── adaptationEngine.js      # Week-to-week progression logic
│   │   ├── reviewEngine.js          # Weekly review computation
│   │   └── ...                      # safetyChecks, dateUtils, safeMath, AI providers
│   ├── routes/                  # 13 route files — API endpoint definitions
│   ├── scripts/seed.js          # Database seeder (foods + exercises)
│   ├── data/                    # foods.json · exercises.json · exerciseLibrary.json
│   └── __tests__/               # 23 Jest test suites (320 tests)
│
├── client/                      # React Frontend (Vite)
│   ├── src/
│   │   ├── App.jsx              # Router + App Shell + RequireAuth guard
│   │   ├── pages/               # 14 pages (Dashboard, Onboarding, VisionTrainer, etc.)
│   │   ├── components/          # 39+ reusable components + onboarding/ + ui/ + vision/
│   │   ├── hooks/               # useOnboardingStatus
│   │   ├── services/api.js      # Axios instance + auth helpers
│   │   ├── styles/              # index.css (design tokens) + landing.css
│   │   └── lib/mediapipe/       # AI Vision system
│   │       ├── poseDetector.js      # MediaPipe PoseLandmarker wrapper
│   │       ├── angleCalculator.js   # 3D joint angle math
│   │       ├── repCounter.js        # FSM-based rep counter
│   │       ├── skeletonRenderer.js  # Canvas skeleton overlay
│   │       ├── voiceCoach.js        # Web Speech API coaching
│   │       └── exercises/           # 4 exercise validators (squat, pushup, bicepCurl, lunge)
│   └── vite.config.js           # Vite + API proxy (/api → :5200)
│
└── documentation/               # Full technical docs
    └── FitTrackAI_Documentation.md
```

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    React + Vite (Port 3000)                    │
│                                                                │
│  Onboarding ── Daily Coach ── Plan/Review ── MediaPipe AI      │
│  Wizard        Dashboard      Pages         (Client-side)      │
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
│                          │  goalTargetEngine                │    │
│                          │  activeCalorieEngine             │    │
│                          │  adaptationEngine                │    │
│                          │  reviewEngine · safetyChecks     │    │
│                          │  progressService · dateUtils     │    │
│                          │  planContributionService         │    │
│                          │  aiProvider · aiCoachEngine      │    │
│                          └─────────────────────┬──────────┘    │
│                                    │           │                │
│                                    ▼           ▼                │
│                              Mongoose ODM  aiProvider           │
│                                    │      (fallback-safe,       │
│                                    ▼       rate-limited)        │
│                               MongoDB                            │
│   (users, profiles, targets, plans, schedules, contributions,   │
│    progress, reviews, logs, vision sessions, AI proposals)      │
└──────────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **Deterministic core, AI at the edges** — every calorie, macro, and workout-volume number comes from validated formulas and reviewed templates. AI is only ever used to explain or summarize numbers that were already calculated deterministically, and always has a template-based fallback.
- **Client-side pose detection** — all Vision AI runs in-browser via MediaPipe WASM/GPU. No video data ever leaves the client.
- **Stable IDs, not array positions** — planned exercises, plan days, and contributions are all referenced by immutable IDs, so rescheduling, exercise substitution, and multi-session progress never silently corrupt historical data.
- **Idempotency by design** — Vision session saves use a client-generated request ID, and every workout contribution is deduplicated by source, so retries and flaky connections never create duplicate sessions, activity logs, or progress records.
- **One source of truth per concept** — onboarding status lives only on the fitness profile, current weight is always read from the latest weight log, and only one nutrition target, one workout plan, and one goal target can ever be active per user, enforced at the database level.
- **One week at a time** — plans are generated one active week at a time with MET-based active calorie targets per training day. The next week is created after review, with adaptation engine determining progression type (maintain / progress / deload / adjust).
- **Vision → Activity Bridge** — every AI workout auto-creates an `ActivityLog` entry, unifying manual and AI-tracked data, idempotently.
- **Vite Dev Proxy** — `/api` requests proxy to Express, avoiding CORS in development.

---

## 🔌 API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Group | Endpoints | Description |
|---|---|---|
| **Auth** | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` | User registration, login, profile |
| **Fitness Profile** | `GET /fitness-profile` · `PATCH /fitness-profile` · `POST /fitness-profile/complete` | Onboarding data collection, partial save & resume |
| **Nutrition** | `GET /nutrition/targets` · `POST /nutrition/recalculate` · `GET /nutrition/today-progress` | Deterministic target calculation & daily tracking |
| **Plan** | `GET /plan/active` · `GET /plan/today` · `GET /plan/week` · `POST /plan/generate` · `POST /plan/update-day-status` · `POST /plan/log-exercise` · `POST /plan/restore/:id` | Plan generation (with active calorie targets), scheduling, exercise logging, and plan restoration |
| **Coach** | `GET /coach/today` | Aggregated dashboard payload (workout, nutrition, active calories, goal progress, insights) |
| **Review** | `GET /review/latest` · `GET /review/history` · `POST /review/generate-next-week` | Weekly review + next-week plan generation with adaptations |
| **Goal Target** | `GET /goal-target/active` · `POST /goal-target/generate` · `GET /goal-target/progress` | Goal timeline estimation and dynamic progress tracking |
| **AI Coach** | `GET /coach/ai/status` · `POST /coach/ai/explain` · `POST /coach/ai/proposals/generate` · `GET /coach/ai/proposals` · `POST /coach/ai/proposals/:id/approve` · `POST /coach/ai/proposals/:id/reject` | AI explanations, proposal generation, approval/rejection (rate-limited) |
| **Food** | `POST /food/add` · `GET /food/search` · `GET /food/today` · `GET /food/history` | Food logging + database search |
| **Activity** | `POST /activity/add` · `GET /activity/search` · `GET /activity/today` · `GET /activity/history` | Workout logging + exercise search |
| **Weight** | `POST /weight/update` · `GET /weight/history` | Body weight tracking — single source of truth for "current weight" |
| **Insights** | `GET /insights/summary` | Dashboard analytics (cards, charts, insights) |
| **Vision** | `POST /vision/session` · `GET /vision/history` · `GET /vision/stats` · `GET /vision/insights` | AI workout sessions, plan-aware and idempotent |
| **Health** | `GET /health` | Server health check |

> 📖 See [Full API Documentation](documentation/FitTrackAI_Documentation.md#9-api-reference) for request/response examples.

---

## 🧪 Testing

The server includes **23 Jest test suites** with **320 tests** covering all core engines and services:

```bash
cd server && npm test
```

```
Test Suites: 23 passed, 23 total
Tests:       320 passed, 320 total
```

| Area | Test Suites |
|---|---|
| **Core Engines** | nutritionEngine · planEngine · reviewEngine · safetyChecks |
| **Data Integrity** | planContribution (idempotency) · visionIdempotency · dynamicDates |
| **Utilities** | safeMath · dateUtils · unitConversion |
| **Endpoints** | coachEndpoint · fitnessProfile · reviewController |
| **AI Coach** | aiCoachController · aiCoachEngine · aiAccessControl · aiRateLimiter · proposalValidator · aiProposalSchema · aiProposalIdempotencyClient · aiProposalModalRendering |
| **Integration** | geminiLiveDev · migration |

---

## 🧪 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start both server and client concurrently |
| `npm run server` | Start only the Express server (nodemon) |
| `npm run client` | Start only the Vite dev server |
| `cd server && npm run seed` | Seed food & exercise reference data |
| `cd server && npm test` | Run the Jest test suite |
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
| **Typography** | Inter · Bricolage Grotesque · IBM Plex Mono (Google Fonts) |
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

FitTrack AI's plan and nutrition engines follow deliberately conservative rules: calorie targets are always shown as estimates rather than exact requirements, automated plan generation is restricted to adults (18+), and generation is blocked for disclosed pregnancy/breastfeeding and certain health conditions that call for professional guidance instead of an algorithm. Calorie targets enforce absolute floors (1200 kcal female / 1500 kcal male) and a maximum 25% TDEE deficit. FitTrack AI does not diagnose conditions or provide medical advice — it's a coaching tool, not a substitute for a doctor, dietitian, or physical therapist.

---

## 🔧 Troubleshooting

<details>
<summary><strong>MongoDB connection failure</strong></summary>

```
❌ Failed to connect to MongoDB
```

**Fix:** Make sure MongoDB is installed and running:
```bash
# macOS (Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Or use MongoDB Atlas (cloud) and update MONGO_URI in server/.env
```

</details>

<details>
<summary><strong>Port already in use (EADDRINUSE)</strong></summary>

```
❌ Port 5200 is already in use
```

**Fix:**
```bash
lsof -ti :5200 | xargs kill -9
# Then restart the server
npm run dev
```

</details>

<details>
<summary><strong>MediaPipe model loading is slow</strong></summary>

The PoseLandmarker model (~3 MB) loads from Google's CDN on first use. On slow connections, the initial load can take 5–15 seconds. Subsequent loads use browser cache.

</details>

<details>
<summary><strong>Camera permission denied</strong></summary>

Chrome/Edge: Click the camera icon in the address bar → Allow → Reload the page. The Vision Trainer requires camera access to function.

</details>

<details>
<summary><strong>AI Coach shows "coming soon"</strong></summary>

AI Coach features require:
1. A valid `AI_PROVIDER_API_KEY` in `server/.env` (Google Gemini API key)
2. Your account to be on the AI access allowlist (controlled via `aiAccessService.js`)

The AI Coach is optional — all core features (nutrition targets, plans, reviews) work without it using deterministic engines.

</details>

<details>
<summary><strong>Redis not required for development</strong></summary>

Redis is only required in production (`NODE_ENV=production`) for AI rate limiting. In development, the rate limiter automatically falls back to an in-memory store.

</details>

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Run the test suite (`cd server && npm test`)
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

---

## 🙏 Acknowledgments

- [MediaPipe](https://developers.google.com/mediapipe) — Google's on-device ML framework powering the Vision Trainer
- [Google Gemini](https://ai.google.dev/) — AI language model for coach explanations and proposals
- [Chart.js](https://www.chartjs.org/) — Beautiful, responsive charts
- [Framer Motion](https://www.framer.com/motion/) — Smooth React animations
- [Lucide](https://lucide.dev/) — Clean, consistent icon set
- [TailwindCSS](https://tailwindcss.com/) — Utility-first CSS framework

---

## 📝 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by Anchit Gupta**

*FitTrack AI — Not just tracking your fitness. Coaching it.*

</div>
