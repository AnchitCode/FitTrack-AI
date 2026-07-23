# FitTrack AI — Complete Technical Documentation

> **Version:** 0.1.0
> **Last Updated:** July 16, 2026
> **Status:** Phase 1 & 2 Complete ·

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Getting Started](#4-getting-started)
5. [Architecture Overview](#5-architecture-overview)
6. [Backend (Server)](#6-backend-server)
   - 6.1 [Entry Point & Configuration](#61-entry-point--configuration)
   - 6.2 [Database](#62-database)
   - 6.3 [Data Models (Mongoose Schemas)](#63-data-models-mongoose-schemas)
   - 6.4 [Middleware](#64-middleware)
   - 6.5 [API Routes & Controllers](#65-api-routes--controllers)
   - 6.6 [Vision Insight Engine](#66-vision-insight-engine)
   - 6.7 [Seed Data](#67-seed-data)
7. [Frontend (Client)](#7-frontend-client)
   - 7.1 [Build System & Configuration](#71-build-system--configuration)
   - 7.2 [Routing & App Shell](#72-routing--app-shell)
   - 7.3 [API Service Layer](#73-api-service-layer)
   - 7.4 [Pages](#74-pages)
   - 7.5 [Components](#75-components)
   - 7.6 [Design System](#76-design-system)
8. [AI Vision Trainer System](#8-ai-vision-trainer-system)
   - 8.1 [Architecture Overview](#81-architecture-overview)
   - 8.2 [Pose Detection (MediaPipe)](#82-pose-detection-mediapipe)
   - 8.3 [Angle Calculator](#83-angle-calculator)
   - 8.4 [Exercise Validators](#84-exercise-validators)
   - 8.5 [Rep Counter (FSM)](#85-rep-counter-fsm)
   - 8.6 [Skeleton Renderer](#86-skeleton-renderer)
   - 8.7 [Voice Coach](#87-voice-coach)
   - 8.8 [Vision Trainer Page (FSM)](#88-vision-trainer-page-fsm)
9. [API Reference](#9-api-reference)
10. [Deployment](#10-deployment)
11. [Development Phase History](#11-development-phase-history)

---

## 1. Project Overview

**FitTrack AI** is a full-stack fitness tracking web application that combines traditional fitness logging with an AI-powered computer vision workout trainer. The application enables users to:

- **Log food intake** with calorie and macronutrient tracking from a searchable food database
- **Log workouts** with calorie burn calculations using MET (Metabolic Equivalent of Task) values
- **Track body weight** over time with trend analysis
- **Perform AI-guided workouts** using real-time pose detection via a webcam
- **Receive intelligent insights** generated from all logged data (calorie balance, workout consistency, weight trends, form accuracy trends, etc.)

The application is a monorepo with a **React + Vite** frontend and a **Node.js / Express** backend, connected to **MongoDB**.

---

## 2. Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime |
| Express | 4.19.x | HTTP framework |
| MongoDB + Mongoose | 8.8.x | Database + ODM |
| bcryptjs | 2.4.x | Password hashing |
| jsonwebtoken | 9.0.x | JWT authentication |
| express-validator | 7.1.x | Request validation |
| morgan | 1.10.x | HTTP request logging |
| dotenv | 16.4.x | Environment variable management |
| nodemon | 3.1.x | Dev server hot-reload |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3.x | UI framework |
| Vite | 5.4.x | Build tool & dev server |
| React Router DOM | 6.26.x | Client-side routing |
| Axios | 1.7.x | HTTP client |
| TailwindCSS | 3.4.x | Utility-first CSS |
| Framer Motion | 11.x | Animations & transitions |
| Chart.js + react-chartjs-2 | 4.5.x / 5.3.x | Data visualization |
| @mediapipe/tasks-vision | 0.10.x | AI pose detection |

---

## 3. Project Structure

```
fittrack-ai/
├── package.json                    # Root monorepo (concurrently runs both)
├── setup.sh / setup.bat            # One-command setup scripts
├── test-auth.js                    # Auth integration test script
│
├── server/                         # ── Backend ──
│   ├── server.js                   # Express entry point
│   ├── package.json
│   ├── .env / .env.example         # Environment config
│   │
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification middleware
│   │   └── asyncHandler.js         # Async error wrapper
│   │
│   ├── models/
│   │   ├── User.js                 # User schema
│   │   ├── Food.js                 # Food item schema (reference data)
│   │   ├── FoodLog.js              # User food intake log
│   │   ├── Exercise.js             # Exercise schema (reference data)
│   │   ├── ActivityLog.js          # User workout log
│   │   ├── WeightLog.js            # User weight entries
│   │   └── VisionSession.js        # AI vision workout session
│   │
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile
│   │   ├── foodController.js       # Food CRUD + search
│   │   ├── activityController.js   # Activity CRUD + search
│   │   ├── weightController.js     # Weight CRUD
│   │   ├── insightController.js    # Dashboard insights engine
│   │   ├── visionController.js     # Vision session CRUD + stats
│   │   └── visionInsightEngine.js  # Pure-function vision insights
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── foodRoutes.js
│   │   ├── activityRoutes.js
│   │   ├── weightRoutes.js
│   │   ├── insightRoutes.js
│   │   └── visionRoutes.js
│   │
│   ├── scripts/
│   │   └── seed.js                 # Database seeder
│   │
│   └── data/
│       ├── foods.json              # 60+ food items with macros
│       └── exercises.json          # 30+ exercises with MET values
│
├── client/                         # ── Frontend ──
│   ├── index.html                  # SPA entry HTML
│   ├── package.json
│   ├── vite.config.js              # Vite + proxy config
│   ├── tailwind.config.js          # Design system tokens
│   ├── postcss.config.js
│   ├── vercel.json                 # Vercel deployment config
│   │
│   └── src/
│       ├── main.jsx                # React DOM mount
│       ├── App.jsx                 # Router + App Shell
│       │
│       ├── services/
│       │   └── api.js              # Axios instance + auth helpers
│       │
│       ├── styles/
│       │   └── index.css           # Global styles + Tailwind imports
│       │
│       ├── pages/
│       │   ├── Login.jsx           # Login page
│       │   ├── Signup.jsx          # Registration page
│       │   ├── Dashboard.jsx       # Main dashboard
│       │   ├── FoodLog.jsx         # Food logging page
│       │   ├── ActivityLog.jsx     # Workout logging page
│       │   ├── WeightTracker.jsx   # Weight tracking page
│       │   ├── VisionTrainer.jsx   # AI Vision Trainer page
│       │   ├── Insights.jsx        # Insights & analytics page
│       │   └── Profile.jsx         # User profile page
│       │
│       ├── components/
│       │   ├── TopHeader.jsx       # Global header bar
│       │   ├── Sidebar.jsx         # Navigation sidebar
│       │   ├── Navbar.jsx          # Mobile navigation
│       │   ├── Icons.jsx           # SVG icon components
│       │   │
│       │   ├── DashboardCard.jsx           # Metric stat card
│       │   ├── ChartContainer.jsx          # Chart wrapper component
│       │   ├── ProgressRing.jsx            # Circular progress indicator
│       │   ├── ProgressBar.jsx             # Linear progress bar
│       │   ├── StreakBar.jsx               # 7-day streak visualizer
│       │   │
│       │   ├── InsightCard.jsx             # Insight display card
│       │   ├── InsightHighlightCard.jsx    # Featured insight hero
│       │   ├── InsightsHeroBanner.jsx      # Insights page header
│       │   ├── AICoachCard.jsx             # AI coach CTA card
│       │   │
│       │   ├── SmartFoodSearch.jsx         # Food search with autocomplete
│       │   ├── SmartExerciseSearch.jsx      # Exercise search with autocomplete
│       │   ├── NutritionCalculatorCard.jsx # Macro calculator
│       │   ├── NutritionOverviewCard.jsx   # Daily nutrition summary
│       │   ├── MealTimeline.jsx            # Chronological meal display
│       │   ├── DailyCalorieProgress.jsx    # Calorie goal progress
│       │   │
│       │   ├── WorkoutBuilderCard.jsx      # Workout logging form
│       │   ├── WorkoutTimeline.jsx         # Chronological workout display
│       │   ├── WorkoutStreakCard.jsx        # Workout streak display
│       │   ├── WorkoutPerformanceOverview.jsx # Weekly workout stats
│       │   ├── WeeklyActivityChart.jsx     # Activity bar chart
│       │   │
│       │   ├── WeightLoggingCard.jsx       # Weight entry form
│       │   ├── BodyProgressMetrics.jsx     # Body metrics dashboard
│       │   ├── GoalProgressCard.jsx        # Goal tracking display
│       │   ├── MilestoneTracker.jsx        # Achievement milestones
│       │   ├── FitnessSummaryWidget.jsx    # Compact fitness summary
│       │   ├── CheckInStreakWidget.jsx     # Check-in streak display
│       │   │
│       │   ├── VisionQuickStats.jsx        # Dashboard AI stats summary
│       │   ├── VisionStatsCard.jsx         # Detailed vision statistics
│       │   │
│       │   ├── ProfileHeroSection.jsx      # Profile header
│       │   ├── ProfileIdentityCard.jsx     # User identity card
│       │   ├── AccountInfoCard.jsx         # Account details card
│       │   └── SecuritySessionCard.jsx     # Security & session card
│       │
│       ├── components/vision/
│       │   ├── VisionExerciseSelector.jsx  # Exercise picker grid
│       │   ├── VisionCountdown.jsx         # 3-2-1 countdown overlay
│       │   └── VisionSessionSummary.jsx    # Post-workout summary
│       │
│       └── lib/mediapipe/
│           ├── poseDetector.js             # MediaPipe PoseLandmarker wrapper
│           ├── angleCalculator.js          # 3D angle computation
│           ├── repCounter.js               # FSM-based rep counter
│           ├── skeletonRenderer.js         # Canvas skeleton overlay
│           ├── voiceCoach.js               # Web Speech API coaching
│           │
│           └── exercises/
│               ├── index.js                # Exercise registry
│               ├── squat.js                # Squat config + form validator
│               ├── pushup.js               # Push-up config + form validator
│               ├── bicepCurl.js            # Bicep curl config + form validator
│               └── lunge.js                # Lunge config + form validator
│
└── documentation/
    └── FitTrackAI_Documentation.md         # ← You are here
```

---

## 4. Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (local or Atlas cloud)
- A **webcam** (for AI Vision Trainer)

### Quick Setup

```bash
# 1. Clone and enter the project
cd fittrack-ai

# 2. Install all dependencies (root + server + client)
npm install        # triggers postinstall for server & client

# 3. Configure environment variables
cp .env.example server/.env
# Edit server/.env with your MONGO_URI and JWT_SECRET

# 4. Seed the database with food & exercise reference data
cd server && npm run seed && cd ..

# 5. Start both server and client
npm run dev
```

### Environment Variables (`server/.env`)

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/fittrack_ai` |
| `JWT_SECRET` | Secret key for JWT signing | `replace_me_with_a_long_random_string` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |
| `PORT` | Server port | `5200` |

### Running in Development

| Command | What it does |
|---|---|
| `npm run dev` | Starts both server (port 5200) and client (port 3000) concurrently |
| `npm run server` | Starts only the backend (nodemon hot-reload) |
| `npm run client` | Starts only the Vite dev server |
| `cd server && npm run seed` | Seeds Food and Exercise reference data |

---

## 5. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT (React + Vite)                      │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐│
│  │  Pages   │  │Components│  │ Services │  │   MediaPipe (AI)     ││
│  │Dashboard │  │ 36+ UI   │  │  api.js  │  │ poseDetector         ││
│  │FoodLog   │  │components│  │  (axios) │  │ angleCalculator      ││
│  │Activity  │  │          │  │          │  │ repCounter (FSM)     ││
│  │Weight    │  │          │  │          │  │ skeletonRenderer     ││
│  │Vision    │  │          │  │          │  │ voiceCoach           ││
│  │Insights  │  │          │  │          │  │ exercises/ (4 types) ││
│  │Profile   │  │          │  │          │  │                      ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────────┘│
│                              │                                      │
│                    Vite Proxy │ /api → localhost:5200                │
└──────────────────────────────┼──────────────────────────────────────┘
                               │  HTTP (REST JSON)
┌──────────────────────────────┼──────────────────────────────────────┐
│                          SERVER (Express)                           │
│                              │                                      │
│  ┌───────────┐  ┌────────────┴────────────┐  ┌──────────────────┐  │
│  │Middleware  │  │       Routes            │  │   Controllers    │  │
│  │ auth (JWT) │  │ /api/auth               │  │ authController   │  │
│  │ asyncHndlr │  │ /api/food               │  │ foodController   │  │
│  │ cors       │  │ /api/activity           │  │ activityCtrl     │  │
│  │ morgan     │  │ /api/weight             │  │ weightController │  │
│  │            │  │ /api/insights           │  │ insightCtrl      │  │
│  │            │  │ /api/vision             │  │ visionController │  │
│  └───────────┘  └─────────────────────────┘  │ visionInsight    │  │
│                                               │   Engine         │  │
│                                               └──────────────────┘  │
│                              │                                      │
│                    Mongoose  │                                      │
│                              ▼                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                      MongoDB                                 │   │
│  │  Collections: users, foods, foodlogs, exercises,             │   │
│  │               activitylogs, weightlogs, visionsessions       │   │
│  └──────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────-┘
```

### Key Architectural Decisions

1. **Monorepo with Concurrently** — A single `npm run dev` starts both server and client
2. **Vite Dev Proxy** — Client requests to `/api` are proxied to the Express server, avoiding CORS issues in development
3. **JWT Authentication** — Stateless auth with 7-day token expiry, stored in `localStorage`
4. **Client-Side AI Processing** — Pose detection runs entirely in the browser (MediaPipe WASM/GPU), no video streaming to server
5. **Vision-Activity Bridge** — Each AI workout automatically creates an `ActivityLog` entry, unifying manual and AI-tracked workouts
6. **Pure Function Insight Engine** — `visionInsightEngine.js` is separated from Express for testability

---

## 6. Backend (Server)

### 6.1 Entry Point & Configuration

**File:** `server/server.js`

The Express server initialises with:
- `express.json()` with 1 MB body limit
- **CORS** configured to allow any `localhost` port and the configured `CLIENT_ORIGIN`
- **Morgan** for HTTP request logging in `dev` format
- **Health check** endpoint at `GET /api/health`
- **Global error handler** that returns `500` with a generic message
- Graceful startup with clear error messages for `EADDRINUSE` (port conflicts) and MongoDB connection failures

### 6.2 Database

**File:** `server/config/db.js`

- Uses **Mongoose** with `strictQuery: true`
- Requires `MONGO_URI` environment variable
- Called before the Express server starts listening

### 6.3 Data Models (Mongoose Schemas)

#### User (`models/User.js`)
| Field | Type | Constraints |
|---|---|---|
| `name` | String | required, trimmed, max 80 chars |
| `email` | String | required, unique, lowercase, trimmed, max 200 |
| `password` | String | required (bcrypt hash) |
| `createdAt` | Date | auto (timestamps) |
| `updatedAt` | Date | auto (timestamps) |

#### Food (`models/Food.js`) — Reference Data
| Field | Type | Description |
|---|---|---|
| `foodName` | String | Name with text index for search |
| `caloriesPer100g` | Number | Calories per 100 grams |
| `protein` | Number | Protein per 100g |
| `carbs` | Number | Carbs per 100g |
| `fat` | Number | Fat per 100g |

#### FoodLog (`models/FoodLog.js`)
| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId → User | Owner (indexed) |
| `foodId` | ObjectId → Food | Optional reference to food item |
| `foodName` | String | Resolved food name |
| `quantity` | Number | Grams consumed |
| `calories` | Number | Computed calories |
| `macros.protein` | Number | Computed protein |
| `macros.carbs` | Number | Computed carbs |
| `macros.fat` | Number | Computed fat |
| `date` | Date | Meal date (indexed) |

#### Exercise (`models/Exercise.js`) — Reference Data
| Field | Type | Description |
|---|---|---|
| `activityName` | String | Name with text index |
| `met` | Number | MET (Metabolic Equivalent) value |
| `category` | String | Enum: `cardio`, `strength`, `sports`, `mobility`, `other` |

#### ActivityLog (`models/ActivityLog.js`)
| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId → User | Owner (indexed) |
| `exerciseId` | ObjectId → Exercise | Optional reference |
| `activityType` | String | Resolved exercise name |
| `met` | Number | MET value |
| `duration` | Number | Minutes |
| `caloriesBurned` | Number | Computed: `MET × weight × duration × 0.0175` |
| `date` | Date | Workout date (indexed) |
| `source` | String | `"manual"` or `"ai-vision"` |
| `visionSessionId` | ObjectId → VisionSession | Links to AI session |
| `reps` | Number | Rep count (AI workouts) |
| `formAccuracy` | Number | 0–100 (AI workouts) |

#### WeightLog (`models/WeightLog.js`)
| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId → User | Owner (indexed) |
| `weight` | Number | Weight in kg |
| `date` | Date | Weigh-in date (indexed) |

#### VisionSession (`models/VisionSession.js`)
| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId → User | Owner (indexed) |
| `exerciseType` | String | Enum: `squat`, `pushup`, `bicep-curl`, `lunge` |
| `totalReps` | Number | Total repetitions |
| `goodFormReps` | Number | Reps with ≥ 60% good form frames |
| `badFormReps` | Number | Reps with < 60% good form frames |
| `formAccuracy` | Number | 0–100 percentage |
| `durationSeconds` | Number | Workout duration |
| `caloriesBurned` | Number | Computed calories (capped at 2 kcal/rep) |
| `completedAt` | Date | Workout completion timestamp |

**Compound indexes:**
- `(userId, completedAt: -1)` — Efficient history queries
- `(userId, exerciseType, completedAt: -1)` — Per-exercise filtering

### 6.4 Middleware

#### Auth Middleware (`middleware/authMiddleware.js`)
- Extracts `Bearer <token>` from `Authorization` header
- Verifies JWT using `JWT_SECRET`
- Attaches `req.user = { id, email }` for downstream handlers
- Returns `401` for missing, invalid, or expired tokens

#### Async Handler (`middleware/asyncHandler.js`)
- Wraps async route handlers to forward rejected promises to Express's error middleware
- Prevents unhandled promise rejections from crashing the server

### 6.5 API Routes & Controllers

> See [Section 9: API Reference](#9-api-reference) for the full endpoint table.

#### Auth (`authController.js`)
- **Register** — Validates input, checks for duplicate email, hashes password with bcrypt (12 rounds), creates user, returns JWT + user
- **Login** — Validates input, finds user by email, compares password hash, returns JWT + user
- **Get Profile** — Returns user info + computed stats:
  - `workoutStreak` — Consecutive days with ≥ 1 activity from today backwards
  - `totalSessions` — Lifetime activity count
  - `weightProgress` — Weight delta over last 30 days
  - `currentWeight` — Latest weight entry

#### Food (`foodController.js`)
- **Add Food** — Accepts `foodId` (reference) or raw `foodName/calories`. When using `foodId`, computes calories and macros from grams: `quantity / 100 × per100g`
- **Get Today's Food** — Returns today's food logs with total calorie sum
- **Get History** — Returns food logs for configurable date range (1–365 days)
- **Search Foods** — MongoDB text search on food names, returns top 12 matches

#### Activity (`activityController.js`)
- **Add Activity** — Accepts `exerciseId` (reference) or raw `activityType/caloriesBurned`. When using `exerciseId`, computes calories using the MET formula:
  ```
  Calories = MET × weightKg × durationMinutes × 0.0175
  ```
  Uses user's latest weight entry (fallback: 70 kg)
- **Get Today's Activity** — Returns today's activity logs with total burn
- **Get History** — Configurable date range (1–365 days)
- **Search Exercises** — Text search + optional category filter

#### Weight (`weightController.js`)
- **Update Weight** — Creates a new weight log entry
- **Get History** — Returns weight entries for configurable date range (1–3650 days, default 180)

#### Insights (`insightController.js`)
The central intelligence engine. A single `GET /api/insights/summary` call returns:

**Cards** (numeric summaries):
- `caloriesConsumedToday`, `caloriesBurnedToday`
- `currentWeight`, `workoutSessionsThisWeek`
- `distinctWorkoutDays`, `weightTrendKg`
- `aiWorkoutsThisWeek`, `avgFormAccuracy`, `totalAiReps`

**Charts** (time series data):
- `weightSeries` — Last 12 weight entries
- `caloriesSeries` — 7-day consumed vs burned
- `workoutSeries` — 7-day session counts

**Insights** (AI-generated text insights):
- Workout consistency (days exercised this week)
- Calorie balance (consumed vs burned today)
- Weight trend (linear regression: stable / increasing / decreasing)
- Weekly calorie surplus/deficit
- Monthly weight change
- Most active workout day
- Vision Trainer insights (form trends, exercise breakdown, etc.)

**Progress** (goal tracking):
- `dailyCalorieBalance`, `weeklyBalance`, `workoutConsistencyPct`

#### Vision (`visionController.js`)
- **Save Session** — Creates `VisionSession` + auto-bridges to `ActivityLog` with:
  - Exercise-specific MET values: Squats (5.0), Push-ups (3.8), Bicep Curls (3.0), Lunges (4.0)
  - Calorie sanity cap: max 2 kcal per rep
  - Source tagged as `"ai-vision"`
- **Get History** — Paginated session list with optional exercise type filter
- **Get Stats** — MongoDB aggregation pipeline for lifetime totals + per-exercise breakdown
- **Get Insights** — Vision-specific insights from the insight engine

### 6.6 Vision Insight Engine

**File:** `server/controllers/visionInsightEngine.js`

A **pure function module** (no Express dependency) that generates vision-specific insights. Separated for testability. All calculations guard against empty data, zero counts, NaN, and Infinity.

**Safe math helpers:**
- `safeDivide(a, b)` — Returns null on division by zero/NaN/Infinity
- `safeRound(value, decimals)` — Returns null on NaN/Infinity
- `safeAvg(arr)` — Safe average of array, filters invalid values

**Insight Types Generated:**

| # | Insight | Minimum Data Required |
|---|---|---|
| 1 | **Form Accuracy Trend** | ≥ 2 sessions in both current and previous week |
| 2 | **Exercise Breakdown** | ≥ 1 session of any exercise type |
| 3 | **AI Workout Frequency** | ≥ 1 session this week |
| 4 | **Personal Best This Week** | ≥ 1 session this week with reps > 0 |
| 5 | **AI vs Manual Tracking** | ≥ 2 total activity logs + ≥ 1 AI log |
| 6 | **Per-Exercise Form Progress** | ≥ 3 sessions of the same exercise |
| 7 | **Focus Area (Weakest Form)** | ≥ 2 different exercises, each with ≥ 2 sessions, weakest < 80% |

### 6.7 Seed Data

**Script:** `server/scripts/seed.js`

Populates the database with reference data from JSON files:
- **`data/foods.json`** — 60+ food items with per-100g nutritional values (calories, protein, carbs, fat)
- **`data/exercises.json`** — 30+ exercises with MET values and categories

```bash
cd server && npm run seed
```

---

## 7. Frontend (Client)

### 7.1 Build System & Configuration

**Build Tool:** Vite 5.4.x with `@vitejs/plugin-react`

**`vite.config.js` key settings:**
- JSX support in `.js` files via esbuild loader
- Dev server on port **3000**
- **API proxy:** `/api` → `http://localhost:5200` (avoids CORS in development)

**`tailwind.config.js`** — Custom design system (see [Section 7.6](#76-design-system))

**`vercel.json`** — SPA routing rewrites + asset caching headers for production deployment

### 7.2 Routing & App Shell

**File:** `src/App.jsx`

| Route | Page | Auth Required |
|---|---|---|
| `/` | Redirects to `/dashboard` | — |
| `/login` | Login | No |
| `/signup` | Signup | No |
| `/dashboard` | Dashboard | Yes |
| `/food` | Food Log | Yes |
| `/activity` | Activity Log | Yes |
| `/vision` | AI Vision Trainer | Yes |
| `/weight` | Weight Tracker | Yes |
| `/profile` | User Profile | Yes |
| `/insights` | Insights & Analytics | Yes |
| `*` | Redirects to `/dashboard` | — |

**`RequireAuth` wrapper** — Checks for JWT token in localStorage. If missing, redirects to `/login` with the intended path saved in state.

**`AppShell` layout** — Provides the consistent app chrome:
- `TopHeader` — Global header with user info and navigation
- `Sidebar` — Left navigation (280px wide on desktop, hidden on mobile)
- `<main>` — Content area with glassmorphism styling and rounded corners

### 7.3 API Service Layer

**File:** `src/services/api.js`

- **Axios instance** with base URL from `VITE_API_URL` env var (falls back to `/api` for proxy)
- **Token management** via `localStorage` (`ft_token` key):
  - `getToken()` / `setToken(token)` — Read/write JWT
  - `getUser()` / `setUser(user)` — Read/write user object (`ft_user` key)
- **Request interceptor** — Auto-attaches `Authorization: Bearer <token>` header
- **Response interceptor** — On `401` response, clears auth state and redirects to `/login` (unless already on auth pages)

### 7.4 Pages

#### Dashboard (`pages/Dashboard.jsx`)
The main landing page after login. Fetches data from `GET /api/insights/summary` and displays:
- **Greeting** with user's name and current workout streak badge
- **4 metric cards** — Calories consumed, calories burned, current weight, weekly workouts (with day-over-day trends)
- **Quick action grid** — Links to Food Log, Activity Log, Weight Tracker, AI Trainer
- **Progress ring** — Weekly workout consistency percentage
- **AI Vision stats** — Quick stats for AI workouts this week
- **Streak bars** — 7-day calorie tracking and workout consistency streaks
- **Charts** (Chart.js):
  - Weight progress (line chart, last 12 entries)
  - Calories consumed vs burned (grouped bar chart, 7 days)
  - Workout sessions per day (bar chart, 7 days)
- **Insight cards** — Behavioral insights with type-based icons and colors

#### Food Log (`pages/FoodLog.jsx`)
- Smart food search with autocomplete from the database
- Log food entries with quantity in grams
- Auto-calculates calories and macros from food reference data
- Today's food timeline with running calorie total
- Nutrition overview card

#### Activity Log (`pages/ActivityLog.jsx`)
- Smart exercise search with category filtering
- Log workout sessions with duration
- Auto-calculates calories burned using MET formula + user's weight
- Today's workout timeline with running burn total
- Weekly activity chart

#### Weight Tracker (`pages/WeightTracker.jsx`)
- Weight entry form with date picker
- Weight history chart (line chart)
- Body progress metrics (weight delta, trend)
- Goal progress tracking
- Milestone tracker

#### Vision Trainer (`pages/VisionTrainer.jsx`)
Full AI-powered workout page. See [Section 8](#8-ai-vision-trainer-system) for detailed breakdown.

#### Insights (`pages/Insights.jsx`)
- Hero banner with key stats (workout days, calorie balance, weight trend)
- Featured highlight insight card
- Grid of insight cards with staggered animations
- AI Coach card with actionable recommendations

#### Profile (`pages/Profile.jsx`)
- Profile hero section with user avatar
- Account information card (name, email, join date)
- Security & session management card
- Fitness summary with key stats

#### Login / Signup (`pages/Login.jsx`, `pages/Signup.jsx`)
- Clean, centered form with dark theme
- Descriptive error messages for all failure modes
- Redirect to intended page after successful auth
- Cross-linking between login and signup

### 7.5 Components

The application uses **36+ reusable React components** organized by feature area. Key categories:

**Dashboard Components:**
- `DashboardCard` — Stat card with title, value, subtitle, trend, and tone-based coloring
- `ChartContainer` — Glassmorphism wrapper for Chart.js instances
- `ProgressRing` — SVG circular progress indicator with animated fill
- `StreakBar` — 7-day dot-based streak visualization
- `InsightCard` — Type-colored insight card with icon mapping
- `VisionQuickStats` — Compact AI workout summary for dashboard

**Food & Nutrition:**
- `SmartFoodSearch` — Debounced search with dropdown autocomplete
- `NutritionCalculatorCard` — Interactive macro calculator
- `MealTimeline` — Chronological food log display

**Activity & Workout:**
- `SmartExerciseSearch` — Debounced search with category filter
- `WorkoutBuilderCard` — Workout entry form
- `WorkoutTimeline` — Chronological activity display
- `WeeklyActivityChart` — 7-day activity bar chart

**Weight & Progress:**
- `WeightLoggingCard` — Weight entry form
- `BodyProgressMetrics` — Multi-metric body stats dashboard
- `GoalProgressCard` — Goal tracking with progress bars
- `MilestoneTracker` — Achievement milestone display

**Vision Components:**
- `VisionExerciseSelector` — Exercise picker grid with cards
- `VisionCountdown` — 3-2-1 countdown overlay
- `VisionSessionSummary` — Post-workout stats + auto-save to server
- `VisionStatsCard` — Detailed vision statistics

**Profile:**
- `ProfileHeroSection`, `ProfileIdentityCard`, `AccountInfoCard`, `SecuritySessionCard`

**Layout:**
- `TopHeader` — App-wide header
- `Sidebar` — Navigation sidebar with active state highlighting
- `Icons` — SVG icon components (`IconFood`, `IconWorkout`, `IconWeight`, `IconDashboard`, `IconVision`)

### 7.6 Design System

**Theme:** Dark mode with neon accent colors and glassmorphism

**Color Palette** (defined in `tailwind.config.js`):

| Token | Hex | Usage |
|---|---|---|
| `ink-950` | `#0B0F1A` | Page background |
| `ink-900` | `#111827` | Card backgrounds |
| `ink-850` | `#1A233A` | Active states |
| `ink-800` | `#24314A` | Borders, secondary backgrounds |
| `neon-blue` | `#4FD1FF` | Primary accent (Electric Blue) |
| `neon-green` | `#22C55E` | Fitness / success (Green) |
| `neon-orange` | `#F97316` | Energy / warnings (Orange) |
| `neon-purple` | `#A855F7` | AI features accent |
| `neon-pink` | `#FB7185` | Alerts / weight |

**Typography:** Inter font family (loaded from Google Fonts)

**Effects:**
- `shadow-soft` — Deep box shadow for depth
- `shadow-glowBlue/Purple/Green/Orange` — Neon glow effects for hover states
- `bg-hero-radial` — Multi-color radial gradient for hero sections
- `bg-card-glow` — Subtle card glow gradient

**Animations:**
- `floaty` — 6s gentle float up/down (infinite)
- `shimmer` — Loading shimmer effect
- `pop` — Scale-in entrance animation
- `fillRing` — SVG stroke animation for progress rings

---

## 8. AI Vision Trainer System

### 8.1 Architecture Overview

The AI Vision Trainer is a **client-side computer vision system** that uses the webcam to:
1. **Detect body pose** using MediaPipe's PoseLandmarker (33 landmarks)
2. **Compute joint angles** from 3D landmark positions
3. **Count repetitions** using a finite state machine (FSM) tracking angle thresholds
4. **Evaluate form quality** with exercise-specific biomechanical rules
5. **Render skeleton overlay** on the camera feed with color-coded form feedback
6. **Provide voice coaching** using the Web Speech API
7. **Save results** to the server as VisionSession + ActivityLog entries

```
Camera Feed → MediaPipe WASM (GPU) → 33 Landmarks
    │
    ├─→ Angle Calculator → Rep Counter FSM → Rep Count + Form Stats
    │                           │
    │                    Exercise Validator → Form Feedback
    │                           │
    ├─→ Skeleton Renderer → Canvas Overlay (color-coded)
    │
    └─→ Voice Coach → Speech Synthesis API
```

**Key design decision:** All AI processing happens **client-side** in the browser. No video data is ever sent to the server — only the final session summary (reps, accuracy, duration, calories) is saved.

### 8.2 Pose Detection (MediaPipe)

**File:** `src/lib/mediapipe/poseDetector.js`

- Uses `@mediapipe/tasks-vision` Tasks API
- **Model:** `pose_landmarker_lite` (float16, ~3 MB)
- **WASM runtime:** Loaded from CDN (`cdn.jsdelivr.net`)
- **Running mode:** `VIDEO` (continuous frame processing)
- **Delegate:** `GPU` (falls back to CPU)
- **Detection:** Single person (`numPoses: 1`)
- **Output:** 33 normalized landmarks per frame, each with `{x, y, z, visibility}`

**Functions:**
| Function | Description |
|---|---|
| `initPoseDetector()` | Downloads WASM runtime + model weights, returns `PoseLandmarker` instance |
| `detectPose(detector, video, timestamp)` | Processes a video frame, returns 33 landmarks or null |
| `disposePoseDetector(detector)` | Releases GPU/WASM resources |

### 8.3 Angle Calculator

**File:** `src/lib/mediapipe/angleCalculator.js`

Computes joint angles using the **3D vector dot product formula**:

```
cos(θ) = (BA · BC) / (|BA| × |BC|)
```

Where B is the joint vertex, and A/C are the adjacent landmarks.

**Functions:**
| Function | Description |
|---|---|
| `computeAngle(a, b, c)` | Raw 3D angle at vertex B (degrees, 0–180) |
| `computeAngleFromLandmarks(landmarks, iA, iB, iC)` | Angle from landmark array by index |
| `averageAngles(left, right)` | Average bilateral angles, handling invalid sides |
| `landmarksVisible(landmarks, indices, threshold)` | Check landmark visibility confidence |

### 8.4 Exercise Validators

**Directory:** `src/lib/mediapipe/exercises/`

Each exercise defines a **configuration** and a **form checker**:

#### Squat (`squat.js`)
| Property | Value |
|---|---|
| Primary Angle | Hip → Knee → Ankle |
| Down Threshold | ≤ 100° |
| Up Threshold | ≥ 155° |
| Direction | Standard (angle decreases on descent) |
| Calories/Rep | 0.32 |
| MET | 5.0 |

**Form Checks:**
- **Back angle** (shoulder → hip → knee): Warns "Keep your chest up" if < 35°
- **Knee cave** (knee drifting inward past ankle): Warns "Push your knees outward" when knee angle < 130° and lateral drift > 5%

#### Push-up (`pushup.js`)
| Property | Value |
|---|---|
| Primary Angle | Shoulder → Elbow → Wrist |
| Down Threshold | ≤ 90° |
| Up Threshold | ≥ 155° |
| Direction | Standard |
| Calories/Rep | 0.36 |
| MET | 3.8 |

**Form Checks:**
- **Body alignment** (shoulder → hip → ankle): Warns if body angle < 155°
- Distinguishes between **hip sag** ("Don't let your hips sag") and **pike** ("Keep your body straight") by comparing hip Y-position to shoulder-ankle midpoint

#### Bicep Curl (`bicepCurl.js`)
| Property | Value |
|---|---|
| Primary Angle | Shoulder → Elbow → Wrist |
| Down Threshold | ≥ 155° (arm extended = start) |
| Up Threshold | ≤ 50° (arm curled = peak) |
| Direction | **Inverted** (angle is HIGH at rest, LOW at contraction) |
| Calories/Rep | 0.15 |
| MET | 3.0 |

**Form Checks:**
- **Upper arm stability** (hip → shoulder → elbow angle): Warns "Keep your upper arms still" if swing > 45°
- **Body sway** (shoulder-hip lateral drift): Warns "Avoid swinging your body" if sway > 25% of torso height

#### Lunge (`lunge.js`)
| Property | Value |
|---|---|
| Primary Angle | Hip → Knee → Ankle (auto-detects front leg) |
| Down Threshold | ≤ 105° |
| Up Threshold | ≥ 150° |
| Direction | Standard |
| Calories/Rep | 0.28 |
| MET | 4.0 |

**Form Checks:**
- **Torso uprightness**: Warns "Keep your torso upright" if shoulder-hip lateral lean > 30% of torso height
- **Knee past toes**: Warns "Don't let your knee pass your toes" when in deep lunge (< 110°) and knee-ankle horizontal offset > 60% of leg length

**Front leg detection:** The leg with the smaller knee angle is automatically identified as the front (working) leg.

### 8.5 Rep Counter (FSM)

**File:** `src/lib/mediapipe/repCounter.js`

A **Finite State Machine** that counts repetitions by tracking angle threshold crossings:

```
Standard Exercises (squat, pushup, lunge):
  IDLE ──(angle ≤ downThreshold)──→ DOWN
  DOWN ──(angle ≥ upThreshold)────→ IDLE  [+1 rep]

Inverted Exercises (bicep curl):
  IDLE ──(angle ≥ downThreshold)──→ DOWN
  DOWN ──(angle ≤ upThreshold)────→ IDLE  [+1 rep]
```

**Per-rep form quality:** During the `DOWN` phase, each frame's form check result is recorded. If ≥ 60% of frames had good form, the rep counts as "good"; otherwise "bad".

**API:**
| Method | Returns |
|---|---|
| `update(angle, formResult)` | Current state (reps, goodFormReps, badFormReps, formAccuracy, phase) |
| `getState()` | Snapshot of counters |
| `reset()` | Reset all counters |
| `getStats()` | Extended stats including average rep duration |

### 8.6 Skeleton Renderer

**File:** `src/lib/mediapipe/skeletonRenderer.js`

Draws the pose skeleton on a Canvas 2D overlay:
- **12 connections** (torso, arms, legs)
- **12 key joints** (shoulders, elbows, wrists, hips, knees, ankles)
- **Color-coded by form quality:**
  - Good form: `neon-blue` lines + `neon-green` glow
  - Bad form: `neon-pink` lines + `neon-pink` glow
- **Mirrored X-axis** for selfie/front-camera view
- **Visibility filtering:** Landmarks below 45% confidence are not drawn

### 8.7 Voice Coach

**File:** `src/lib/mediapipe/voiceCoach.js`

Uses the **Web Speech API** (`window.speechSynthesis`) for real-time audio feedback:

**Features:**
| Feature | Details |
|---|---|
| Rep announcements | Every 5th rep (configurable) |
| Form correction cues | Debounced with 5-second cooldown per feedback string |
| Milestone celebrations | At 10, 25, 50, 100 reps with random motivational phrases |
| Workout start/complete | Exercise name + completion summary |
| Priority queue | HIGH (interrupts) and MEDIUM (queued) priorities |
| Silent degradation | No-ops on unsupported browsers |

**Configuration:**
- Volume: 0.8, Rate: 1.1, Language: en-US
- Milestones: `[10, 25, 50, 100]`
- Rep announcement interval: every 5 reps

### 8.8 Vision Trainer Page (FSM)

**File:** `src/pages/VisionTrainer.jsx`

The page itself is a **Finite State Machine** with 7 states:

```
IDLE → CAMERA_SETUP → MODEL_LOADING → COUNTDOWN → ACTIVE ⇄ PAUSED → COMPLETED
                                                                ↑        ↓
                                                               ERROR  (save to server)
```

| State | UI | Description |
|---|---|---|
| `IDLE` | Exercise selector grid | User picks an exercise |
| `CAMERA_SETUP` | Spinner | Requesting camera permission |
| `MODEL_LOADING` | Spinner | Downloading MediaPipe model (~3 MB) |
| `COUNTDOWN` | 3-2-1 overlay | Pre-workout countdown |
| `ACTIVE` | Camera + HUD | Real-time pose detection loop running |
| `PAUSED` | Frosted overlay | Timer/detection stopped, resume available |
| `COMPLETED` | Session summary | Stats displayed, auto-saved to server |
| `ERROR` | Error message | Camera/model failure with retry option |

**Active HUD elements:**
- Top center: Exercise name + timer
- Top left: Rep counter (large text)
- Top right: Form indicator (✓ green / ✗ red)
- Bottom center: Form correction banner (only shown on bad form)
- Bottom controls: Voice toggle, Pause, Stop

**Detection Loop (`tick` function):**
Runs at `requestAnimationFrame` rate (~60 FPS):
1. Detect pose landmarks
2. Compute primary joint angles
3. Check exercise form
4. Update rep counter FSM
5. Trigger voice announcements
6. Calculate calories
7. Update React state
8. Draw skeleton overlay

---

## 9. API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Create new account |
| `POST` | `/api/auth/login` | No | Sign in |
| `GET` | `/api/auth/me` | Yes | Get profile + stats |

**POST /api/auth/register**
```json
// Request
{ "name": "Anchit", "email": "anchit@example.com", "password": "secret123" }

// Response 201
{ "token": "eyJ...", "user": { "id": "...", "name": "Anchit", "email": "...", "createdAt": "..." } }
```

**POST /api/auth/login**
```json
// Request
{ "email": "anchit@example.com", "password": "secret123" }

// Response 200
{ "token": "eyJ...", "user": { "id": "...", "name": "Anchit", "email": "...", "createdAt": "..." } }
```

---

### Food

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/food/add` | Yes | Log a food entry |
| `GET` | `/api/food/search?q=` | Yes | Search food database |
| `GET` | `/api/food/today` | Yes | Today's food logs |
| `GET` | `/api/food/history?days=30` | Yes | Food log history |

**POST /api/food/add**
```json
// Using food reference
{ "foodId": "65abc...", "quantity": 250, "date": "2026-07-16T00:00:00Z" }

// Manual entry
{ "foodName": "Custom Meal", "quantity": 1, "calories": 500 }
```

---

### Activity

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/activity/add` | Yes | Log a workout |
| `GET` | `/api/activity/search?q=&category=` | Yes | Search exercise database |
| `GET` | `/api/activity/today` | Yes | Today's activity logs |
| `GET` | `/api/activity/history?days=30` | Yes | Activity log history |

**POST /api/activity/add**
```json
// Using exercise reference (auto-computes calories)
{ "exerciseId": "65abc...", "duration": 30 }

// Manual entry
{ "activityType": "Swimming", "duration": 45, "caloriesBurned": 300 }
```

---

### Weight

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/weight/update` | Yes | Log a weight entry |
| `GET` | `/api/weight/history?days=180` | Yes | Weight history |

---

### Insights

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/insights/summary` | Yes | Full dashboard summary with cards, charts, insights, progress |

---

### Vision (AI Trainer)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/vision/session` | Yes | Save completed AI workout |
| `GET` | `/api/vision/history?exerciseType=&days=` | Yes | AI session history |
| `GET` | `/api/vision/stats` | Yes | Lifetime AI stats (aggregated) |
| `GET` | `/api/vision/insights` | Yes | Vision-specific insights |

**POST /api/vision/session**
```json
// Request
{
  "exerciseType": "squat",
  "totalReps": 25,
  "goodFormReps": 22,
  "badFormReps": 3,
  "formAccuracy": 88,
  "durationSeconds": 180,
  "caloriesBurned": 8.0
}

// Response 201 — Returns VisionSession + auto-created ActivityLog
{
  "session": { ... },
  "activityLog": { ... }
}
```

---

### Health Check

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | Server health check |

---

## 10. Deployment

### Client (Vercel)

The client includes a `vercel.json` configuration:
- **SPA routing:** All routes rewrite to `/index.html`
- **Asset caching:** Static assets get `Cache-Control: public, max-age=31536000, immutable`

Set the `VITE_API_URL` environment variable to point to the deployed server URL.

### Server

The server can be deployed to any Node.js hosting (Railway, Render, Fly.io, etc.):

1. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `PORT`
2. Run `npm start` (production) or `npm run dev` (development)
3. Ensure MongoDB Atlas or equivalent is accessible

---

## 11. Development Phase History

### Phase 1 — Core Platform ✅
- User authentication (JWT)
- Food logging with searchable database
- Activity logging with MET-based calorie calculations
- Weight tracking with history
- Dashboard with charts and insights
- Profile page
- Premium dark theme with neon accents

### Phase 2 — AI Vision Trainer ✅
- MediaPipe PoseLandmarker integration
- 4 exercises: Squats, Push-ups, Bicep Curls, Lunges
- Real-time rep counting (FSM-based)
- Exercise-specific form validation with biomechanical rules
- Canvas skeleton overlay with color-coded feedback
- Voice coaching via Web Speech API
- VisionSession model + auto-bridge to ActivityLog
- Vision insights engine (7 insight types)
- Dashboard integration with AI stats

---
