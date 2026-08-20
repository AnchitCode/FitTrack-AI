<div align="center">

# 🏋️ FitTrack AI — Full Technical Documentation

### Version 0.2.0 | Last Updated: August 2026

**Author: Anchit Gupta**

</div>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Project Structure](#3-project-structure)
4. [Architecture & Design Principles](#4-architecture--design-principles)
5. [Getting Started](#5-getting-started)
6. [Environment Variables](#6-environment-variables)
7. [Database Schema Reference](#7-database-schema-reference)
8. [Server-Side Services & Engines](#8-server-side-services--engines)
9. [API Reference](#9-api-reference)
10. [Middleware Layer](#10-middleware-layer)
11. [Client Application](#11-client-application)
12. [AI Vision Trainer System](#12-ai-vision-trainer-system)
13. [AI Coach & Proposal System](#13-ai-coach--proposal-system)
14. [Safety & Compliance Policies](#14-safety--compliance-policies)
15. [Testing](#15-testing)
16. [Deployment](#16-deployment)
17. [Available Scripts](#17-available-scripts)
18. [Design System](#18-design-system)
19. [Contributing](#19-contributing)

---

## 1. Project Overview

FitTrack AI is a **full-stack, AI-powered fitness coaching platform** that unifies nutrition tracking, workout planning, body weight monitoring, AI-vision-based exercise form analysis, weekly progress reviews, and adaptive coaching — all within a single connected application.

### Core Philosophy

> *"Most apps make you juggle one for food, one for workouts, one for weight, one for coaching. FitTrack AI is all of it — finally connected."*

### Key Differentiators

| Principle | Description |
|---|---|
| **Deterministic Core, AI at the Edges** | All calorie, macro, and workout-volume calculations use validated formulas (Mifflin-St Jeor, MET). AI is *only* used to explain or summarize already-correct numbers, with template-based fallback. |
| **Client-Side Pose Detection** | All Vision AI runs in-browser via MediaPipe WASM/GPU. No video data ever leaves the client. |
| **Idempotency by Design** | Vision session saves, workout contributions, and weekly reviews are all idempotent — retries never create duplicates. |
| **One Source of Truth per Concept** | Current weight = latest WeightLog. Only one active nutrition target and one active workout plan per user (DB-enforced). |
| **Safety-First Automated Generation** | Age gating (18+), BMI checks, pregnancy/breastfeeding blocking, calorie floors, and conservative defaults. |

---

## 2. Tech Stack & Dependencies

### 2.1 Frontend

| Category | Technology | Version |
|---|---|---|
| UI Framework | React | 18.3 |
| Build Tool | Vite | 5.4 |
| CSS Framework | TailwindCSS | 3.4 |
| Animations | Framer Motion | 11.x |
| Charts | Chart.js + react-chartjs-2 | 4.5 / 5.3 |
| Icons | Lucide React | 1.27 |
| Routing | React Router DOM | 6.26 |
| HTTP Client | Axios | 1.7 |
| AI Vision | @mediapipe/tasks-vision | 0.10.35 |
| Markdown | marked + DOMPurify | 18.x / 3.4 |
| Dev Types | @types/react, @types/react-dom | 18.3 |
| PostCSS | autoprefixer + postcss | 10.4 / 8.4 |

### 2.2 Backend

| Category | Technology | Version |
|---|---|---|
| Runtime | Node.js | ≥ 18 |
| Web Framework | Express | 4.19 |
| Database ORM | Mongoose | 8.8 |
| Authentication | jsonwebtoken (JWT) + bcryptjs | 9.0 / 2.4 |
| Validation | express-validator | 7.1 |
| AI Provider | @google/generative-ai (Gemini) | 0.24 |
| Cache/Rate Limiting | ioredis (Redis) | 5.11 |
| Sanitization | DOMPurify + jsdom | 3.4 / 29.1 |
| Logging | Morgan | 1.10 |
| Environment | dotenv | 16.4 |
| CORS | cors | 2.8 |

### 2.3 Database

| Technology | Details |
|---|---|
| MongoDB | Primary data store — local or Atlas (cloud) |
| Redis | Optional — used for AI rate limiting in production; in-memory fallback for dev |

### 2.4 Dev Dependencies

| Tool | Purpose |
|---|---|
| Jest 30.x | Unit & integration testing (server) |
| Nodemon 3.x | Auto-restart server on file changes |
| Concurrently 9.x | Run server + client dev servers simultaneously |

---

## 3. Project Structure

```
fittrack-ai/
├── package.json                          # Monorepo root (concurrently)
├── .env.example                          # Environment variable template
├── .gitignore
├── setup.sh / setup.bat                  # One-command setup scripts
├── test-auth.js                          # Auth integration test script
│
├── server/                               # ═══ Express Backend ═══
│   ├── server.js                         # Entry point — mounts all routes
│   ├── package.json                      # Server dependencies & scripts
│   ├── .env                              # Server environment config (gitignored)
│   │
│   ├── config/
│   │   └── db.js                         # MongoDB connection (Mongoose)
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js             # JWT Bearer token verification
│   │   ├── asyncHandler.js              # Async error forwarding wrapper
│   │   ├── aiAccessMiddleware.js        # AI feature access control
│   │   └── aiRateLimiter.js             # Rate limiting (Redis/in-memory)
│   │
│   ├── models/                           # ═══ Mongoose Schemas ═══
│   │   ├── User.js                       # Auth account
│   │   ├── UserFitnessProfile.js        # Onboarding data & plan readiness
│   │   ├── NutritionTarget.js           # Personalized calorie/macro targets
│   │   ├── WorkoutPlan.js               # Workout plan template + exercises
│   │   ├── WorkoutPlanWeek.js           # Concrete weekly calendar schedules
│   │   ├── PlanContribution.js          # Exercise completion records
│   │   ├── PlanProgress.js              # Derived exercise-level aggregates
│   │   ├── WeeklyReview.js             # Weekly performance summaries
│   │   ├── VisionSession.js             # AI Vision workout sessions
│   │   ├── ActivityLog.js               # Manual + AI workout logs
│   │   ├── FoodLog.js                   # Daily food intake records
│   │   ├── WeightLog.js                 # Body weight measurements
│   │   ├── Food.js                      # Reference food database
│   │   ├── Exercise.js                  # Reference exercise database
│   │   ├── GoalTarget.js               # Goal targets & estimated timelines
│   │   ├── AIProposal.js               # AI-generated plan change proposals
│   │   └── AIProposalEvent.js           # Audit trail for AI proposals
│   │
│   ├── controllers/                      # ═══ Business Logic ═══
│   │   ├── authController.js            # Register, Login, Get Profile
│   │   ├── fitnessProfileController.js  # Onboarding CRUD
│   │   ├── nutritionController.js       # Nutrition target operations
│   │   ├── planController.js            # Workout plan CRUD & scheduling
│   │   ├── coachController.js           # Daily coach dashboard aggregation
│   │   ├── reviewController.js          # Weekly review generation & next-week lifecycle
│   │   ├── goalTargetController.js      # Goal target CRUD & progress tracking
│   │   ├── visionController.js          # Vision session save & stats
│   │   ├── visionInsightEngine.js       # Vision performance analysis
│   │   ├── aiCoachController.js         # AI explanations & proposals
│   │   ├── foodController.js            # Food logging & search
│   │   ├── activityController.js        # Activity logging & search
│   │   ├── weightController.js          # Weight logging
│   │   └── insightController.js         # Dashboard insights/analytics
│   │
│   ├── services/                         # ═══ Deterministic Engines ═══
│   │   ├── nutritionEngine.js           # BMR → TDEE → calories → macros
│   │   ├── planEngine.js                # Template selection & plan generation
│   │   ├── planContributionService.js   # Idempotent exercise completion
│   │   ├── progressService.js           # Current weight & nutrition totals
│   │   ├── reviewEngine.js             # Weekly review computation
│   │   ├── goalTargetEngine.js          # Goal timeline & progress calculation
│   │   ├── activeCalorieEngine.js       # MET-based active calorie target estimation
│   │   ├── adaptationEngine.js          # Week-to-week progression & adaptation logic
│   │   ├── safetyChecks.js              # Pre-generation safety validation
│   │   ├── dateUtils.js                 # Timezone-aware date utilities
│   │   ├── safeMath.js                  # NaN/Infinity-safe math helpers
│   │   ├── unitConversion.js            # Metric ↔ Imperial conversions
│   │   ├── aiProvider.js               # AI text generation abstraction
│   │   ├── aiCoachEngine.js            # AI proposal generation engine
│   │   ├── aiAccessService.js          # AI feature gating service
│   │   ├── aiResponseSchemas.js        # AI output validation schemas
│   │   └── proposalValidator.js        # AI proposal safety validation
│   │
│   ├── routes/                           # ═══ API Route Definitions ═══
│   │   ├── authRoutes.js                # /api/auth/*
│   │   ├── fitnessProfileRoutes.js      # /api/fitness-profile/*
│   │   ├── nutritionRoutes.js           # /api/nutrition/*
│   │   ├── planRoutes.js                # /api/plan/*
│   │   ├── coachRoutes.js               # /api/coach/*
│   │   ├── reviewRoutes.js              # /api/review/*
│   │   ├── goalTargetRoutes.js          # /api/goal-target/*
│   │   ├── visionRoutes.js              # /api/vision/*
│   │   ├── aiCoachRoutes.js             # /api/coach/ai/*
│   │   ├── foodRoutes.js                # /api/food/*
│   │   ├── activityRoutes.js            # /api/activity/*
│   │   ├── weightRoutes.js              # /api/weight/*
│   │   └── insightRoutes.js             # /api/insights/*
│   │
│   ├── data/                             # ═══ Reference Data ═══
│   │   ├── foods.json                   # 60+ food items (cal/protein/carbs/fat per 100g)
│   │   ├── exercises.json               # 60+ exercises (MET values, categories)
│   │   └── exerciseLibrary.json         # Extended exercise library for plan generation
│   │
│   ├── scripts/
│   │   ├── seed.js                      # Database seeder
│   │   └── verify_real_gemini.js        # AI provider verification script
│   │
│   └── __tests__/                        # ═══ Jest Test Suite ═══
│       ├── setup.js                     # Test configuration
│       ├── nutritionEngine.test.js      # Nutrition calculation tests
│       ├── planEngine.test.js           # Plan generation tests
│       ├── planContribution.test.js     # Contribution idempotency tests
│       ├── safetyChecks.test.js         # Safety validation tests
│       ├── safeMath.test.js             # Math utility tests
│       ├── dateUtils.test.js            # Date utility tests
│       ├── dynamicDates.test.js         # Dynamic scheduling tests
│       ├── unitConversion.test.js       # Unit conversion tests
│       ├── reviewEngine.test.js         # Review computation tests
│       ├── reviewController.test.js     # Review endpoint tests
│       ├── visionIdempotency.test.js    # Vision save idempotency tests
│       ├── coachEndpoint.test.js        # Coach dashboard endpoint tests
│       ├── fitnessProfile.test.js       # Fitness profile tests
│       ├── migration.test.js            # Data migration tests
│       ├── aiAccessControl.test.js      # AI access control tests
│       ├── aiCoachController.test.js    # AI coach endpoint tests
│       ├── aiCoachEngine.test.js        # AI engine tests
│       ├── aiRateLimiter.test.js        # Rate limiter tests
│       ├── aiProposalSchema.test.js     # Proposal validation tests
│       ├── aiProposalIdempotencyClient.test.js  # Client-side idempotency
│       ├── aiProposalModalRendering.test.js     # UI rendering tests
│       ├── proposalValidator.test.js    # Proposal safety tests
│       └── geminiLiveDev.test.js        # Live Gemini integration tests
│
├── client/                               # ═══ React Frontend ═══
│   ├── package.json                      # Client dependencies & scripts
│   ├── index.html                        # HTML entry point
│   ├── vite.config.js                   # Vite + API proxy configuration
│   ├── tailwind.config.js               # TailwindCSS design tokens
│   ├── postcss.config.js               # PostCSS plugins
│   ├── vercel.json                      # Vercel deployment config
│   │
│   ├── public/                           # Static assets
│   │
│   └── src/
│       ├── main.jsx                     # React entry point (BrowserRouter)
│       ├── App.jsx                      # Router + App Shell + Route guards
│       │
│       ├── pages/                        # ═══ Page Components ═══
│       │   ├── LandingPage.jsx          # Public marketing landing page
│       │   ├── Login.jsx                # Login form
│       │   ├── Signup.jsx               # Registration form
│       │   ├── Dashboard.jsx            # Daily Coach Dashboard
│       │   ├── Onboarding.jsx           # Multi-step onboarding wizard
│       │   ├── FitnessProfile.jsx       # Profile editing page
│       │   ├── WeeklyPlan.jsx           # Workout plan & schedule view
│       │   ├── WeeklyReview.jsx         # Weekly performance review
│       │   ├── VisionTrainer.jsx        # AI Vision Trainer interface
│       │   ├── FoodLog.jsx              # Nutrition tracking page
│       │   ├── ActivityLog.jsx          # Workout logging page
│       │   ├── WeightTracker.jsx        # Weight tracking page
│       │   ├── Profile.jsx             # User account profile page
│       │   └── Insights.jsx             # Analytics & insights page
│       │
│       ├── components/                   # ═══ Reusable Components ═══
│       │   ├── Navbar.jsx               # Top navigation bar
│       │   ├── Sidebar.jsx              # Side navigation with status indicators
│       │   ├── TopHeader.jsx            # Header bar with user info
│       │   ├── DashboardCard.jsx        # Dashboard summary cards
│       │   ├── WorkoutPlanCards.jsx      # Plan display components
│       │   ├── WeeklyReviewCard.jsx     # Review display component
│       │   ├── AIProposalModal.jsx      # AI proposal review modal
│       │   ├── AICoachCard.jsx          # AI coach widget
│       │   ├── ... (39 total)
│       │   │
│       │   ├── onboarding/              # Onboarding step components
│       │   │   ├── GoalStep.jsx         # Step 1: Fitness goal selection
│       │   │   ├── BasicInfoStep.jsx    # Step 2: Body measurements
│       │   │   ├── LifestyleStep.jsx    # Step 3: Activity + schedule
│       │   │   ├── HealthStep.jsx       # Step 4: Health screening
│       │   │   ├── ReviewStep.jsx       # Step 5: Confirmation review
│       │   │   └── StepIndicator.jsx    # Progress indicator
│       │   │
│       │   ├── ui/                      # Base UI primitives
│       │   │   ├── AppCard.jsx          # Card container
│       │   │   ├── Button.jsx           # Button variants
│       │   │   ├── EmptyState.jsx       # Empty state placeholder
│       │   │   ├── FormField.jsx        # Form field wrapper
│       │   │   ├── PageHeader.jsx       # Page title header
│       │   │   ├── StatValue.jsx        # Stat display
│       │   │   ├── StatusBadge.jsx      # Status indicator badges
│       │   │   └── index.js             # Barrel export
│       │   │
│       │   └── vision/                  # Vision-specific UI
│       │       ├── VisionCountdown.jsx  # 3-2-1 countdown overlay
│       │       ├── VisionExerciseSelector.jsx # Exercise picker
│       │       └── VisionSessionSummary.jsx   # Post-workout summary
│       │
│       ├── hooks/
│       │   └── useOnboardingStatus.js   # Onboarding status hook
│       │
│       ├── services/
│       │   └── api.js                   # Axios instance + auth helpers
│       │
│       ├── lib/
│       │   ├── unitConversion.js        # Client-side unit conversion
│       │   └── mediapipe/               # ═══ AI Vision System ═══
│       │       ├── poseDetector.js      # MediaPipe PoseLandmarker wrapper
│       │       ├── angleCalculator.js   # 3D joint angle computation
│       │       ├── repCounter.js        # FSM-based rep counting
│       │       ├── skeletonRenderer.js  # Canvas skeleton overlay
│       │       ├── voiceCoach.js        # Web Speech API coaching
│       │       └── exercises/           # Exercise-specific validators
│       │           ├── index.js         # Exercise registry
│       │           ├── squat.js         # Squat form validator
│       │           ├── pushup.js        # Push-up form validator
│       │           ├── bicepCurl.js     # Bicep curl form validator
│       │           └── lunge.js         # Lunge form validator
│       │
│       └── styles/
│           ├── index.css                # Global CSS variables & base styles
│           └── landing.css              # Landing page-specific styles
│
└── documentation/
    └── FitTrackAI_Documentation.md      # 📖 This file
```

---

## 4. Architecture & Design Principles

### 4.1 High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    React + Vite (Port 3000)                      │
│                                                                  │
│  Landing ── Auth ── Onboarding ── Daily Coach ── Plan/Review    │
│  Page       Pages   Wizard        Dashboard     Pages           │
│                                                                  │
│  Food/Activity/Weight Logs ── Vision Trainer ── Insights        │
│                                    │  (MediaPipe — 100% local)  │
│                                    │                             │
│                        Vite Proxy  │  /api → :5200               │
└────────────────────────────────────┼─────────────────────────────┘
                                     │
┌────────────────────────────────────┼─────────────────────────────┐
│                    Express (Port 5200)                           │
│                                    │                             │
│  Auth Middleware ── Routes ── Controllers ── Service Layer       │
│  (JWT Bearer)                                   │               │
│                          ┌──────────────────────┼──────────┐    │
│                          │  nutritionEngine                 │    │
│                          │  planEngine                      │    │
│                          │  planContributionService          │    │
│                          │  reviewEngine                    │    │
│                          │  safetyChecks                    │    │
│                          │  dateUtils (timezone-aware)       │    │
│                          │  safeMath                         │    │
│                          │  unitConversion                   │    │
│                          │  aiProvider (fallback-safe)       │    │
│                          │  aiCoachEngine                    │    │
│                          └──────────────────────┬──────────┘    │
│                                    │            │                │
│                                    ▼            ▼                │
│                              Mongoose ODM   aiProvider           │
│                                    │       (timeout-safe,        │
│                                    ▼        deterministic        │
│                               MongoDB       fallback)            │
│   Collections: users, userfitness profiles, nutritiontargets,   │
│   workoutplans, workoutplanweeks, plancontributions,             │
│   planprogresses, weeklyreviews, visionsessions, activitylogs,  │
│   foodlogs, weightlogs, foods, exercises, aiproposals,          │
│   aiproposalevents                                               │
└──────────────────────────────────────────────────────────────────┘
```

### 4.2 Core Design Principles

#### Deterministic Core, AI at the Edges
Every number — calories, macros, workout volume, weekly adherence percentages — is computed by deterministic, unit-tested formulas. AI (Google Gemini) is only invoked to:
- Generate natural-language explanations of already-calculated targets
- Create narrative summaries of deterministic weekly reviews
- Propose plan adjustments (which are always presented for user approval, never auto-applied)

Every AI call has a **template-based fallback** if the provider times out, fails, or is rate-limited.

#### Stable IDs, Not Array Positions
Planned exercises, plan days, and contributions are referenced by immutable MongoDB `ObjectId`s, not array indices. This means rescheduling, exercise substitution, and multi-session progress tracking never silently corrupt historical data.

#### Idempotency by Design
- **Vision Sessions**: A client-generated `sessionRequestId` (UUID) ensures that retries, double-taps, and flaky connections never create duplicate sessions.
- **Plan Contributions**: Deduplicated by `(userId, sourceType, sourceId)` compound unique index.
- **Activity Log Bridge**: A sparse unique index on `(userId, visionSessionId)` prevents duplicate ActivityLog entries from Vision sessions.
- **Weekly Reviews**: A unique index on `(userId, planId, weekStart)` ensures one review per week.

#### One Source of Truth Per Concept
| Concept | Source of Truth |
|---|---|
| Current weight | Latest `WeightLog` entry (not `UserFitnessProfile.baselineWeightKg`) |
| Onboarding status | `UserFitnessProfile.onboarding.status` |
| Active nutrition target | `NutritionTarget` with `isActive: true` (DB-enforced unique per user) |
| Active workout plan | `WorkoutPlan` with `status: "active"` (DB-enforced unique per user) |
| Exercise completion | `PlanContribution` records (server-derived status, never client-trusted) |

---

## 5. Getting Started

### 5.1 Prerequisites

| Requirement | Details |
|---|---|
| **Node.js** | ≥ 18 |
| **MongoDB** | Local install or MongoDB Atlas (free tier) |
| **Webcam** | Required for AI Vision Trainer |
| **Browser** | Chrome or Edge recommended (MediaPipe WASM support) |
| **Redis** | Optional — only needed for production AI rate limiting |

### 5.2 Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/fittrack-ai.git
cd fittrack-ai

# 2. Install all dependencies (root + server + client)
npm install

# 3. Configure environment variables
cp .env.example server/.env
# Edit server/.env with your settings (see Section 6)

# 4. Seed the database with food & exercise reference data
cd server && npm run seed && cd ..

# 5. Start the application
npm run dev
```

### 5.3 Quick Setup (Alternative)

```bash
# macOS/Linux — one-command setup
chmod +x setup.sh && ./setup.sh

# Windows
setup.bat
```

### 5.4 Access Points

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5200 |
| Health Check | http://localhost:5200/api/health |

### 5.5 First-Time User Flow

1. Register an account on the signup page
2. Guided multi-step onboarding wizard:
   - **Step 1**: Select fitness goal (lose weight, build muscle, etc.)
   - **Step 2**: Enter body basics (age, gender, height, weight)
   - **Step 3**: Set lifestyle & schedule (activity level, workout days)
   - **Step 4**: Health screening (conditions, pregnancy, injuries)
   - **Step 5**: Review & confirm
3. On onboarding completion, the following are generated **sequentially** (idempotent, avoids VersionErrors):
   1. **Nutrition targets** — Mifflin-St Jeor BMR → TDEE → calorie & macro targets
   2. **Goal target & timeline** — estimated journey duration, target date window
   3. **Week 1 workout plan** — complete schedule with exercises, sets/reps, and active calorie targets
4. User is redirected to Dashboard which immediately shows:
   - Today's workout & exercises
   - Nutrition target progress
   - Active calorie target for training days
   - Goal progress summary
5. **No manual "Generate Plan" step required** — the Dashboard is fully operational on first visit

### 5.6 Weekly Lifecycle

```
Onboarding → Goal/Target Timeline → Week 1 Plan + Nutrition + Active Calories
    → Daily Tracking → Weekly Review → Adaptation → Next Week Plan → ...
```

Plans are generated **one active week at a time**, not one fixed plan for the entire journey. Each week includes workout schedule, exercises with sets/reps/rest, active calorie targets per training day (rest days have no target), and micro-progression based on the previous week's adherence data.

---

## 6. Environment Variables

### 6.1 Server Environment (`server/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGO_URI` | ✅ | — | MongoDB connection string |
| `JWT_SECRET` | ✅ | — | Secret key for JWT token signing |
| `CLIENT_ORIGIN` | ❌ | `http://localhost:3000` | Allowed CORS origin |
| `PORT` | ❌ | `5200` | Express server port |
| `AI_PROVIDER_API_KEY` | ❌ | — | Google Gemini API key (enables AI Coach) |
| `REDIS_URL` | ❌ | — | Redis connection URL (production rate limiting) |
| `NODE_ENV` | ❌ | `development` | Environment mode |

### 6.2 AI Rate Limiting Configuration

| Variable | Default | Description |
|---|---|---|
| `AI_RATE_LIMIT_EXPLAIN` | `10` | Max explain requests per user per window |
| `AI_RATE_LIMIT_GENERATE` | `5` | Max proposal generation requests per user per window |
| `AI_GLOBAL_CONCURRENCY` | `3` | Max concurrent AI provider calls globally |
| `AI_SEMAPHORE_TTL` | `60` | Global lock TTL in seconds |
| `AI_RATE_LIMIT_WINDOW` | `3600` | Rate limit window in seconds (1 hour) |
| `AI_TIMEOUT_MS` | `10000` | AI provider timeout in milliseconds |
| `AI_LEASE_MINS` | `5` | Proposal lease duration in minutes |
| `AI_MAX_INPUT_CHARS` | `10000` | Max input characters to AI provider |
| `AI_MAX_OUTPUT_TOKENS` | `800` | Max output tokens from AI provider |

### 6.3 Client Environment (`client/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | ❌ | `/api` | API base URL (overrides Vite proxy) |

---

## 7. Database Schema Reference

### 7.1 User (Authentication)

```javascript
{
  name:      String,   // required, max 80 chars
  email:     String,   // required, unique, lowercase
  password:  String,   // required, bcrypt-hashed
  createdAt: Date,
  updatedAt: Date
}
```

### 7.2 UserFitnessProfile

One-per-user document storing all onboarding questionnaire data.

```javascript
{
  userId:     ObjectId,  // ref: User, unique

  // Timezone
  timezone:   String,    // IANA timezone, default "UTC"

  // Step 1: Goal
  fitnessGoal: String,   // enum: lose_weight | build_muscle | improve_endurance |
                         //       maintain_fitness | general_health

  // Step 2: Basic Info
  dateOfBirth:      Date,
  gender:           String,   // enum: male | female | other | prefer_not_to_say
  heightCm:         Number,   // 50–300
  baselineWeightKg: Number,   // 20–500 (snapshot at onboarding)
  targetWeightKg:   Number,   // 20–500 (optional)

  // Step 3: Lifestyle
  activityLevel: String,      // enum: sedentary | lightly_active | moderately_active |
                               //       very_active | extremely_active
  availableWorkoutDays: [String], // enum: monday–sunday

  // Step 4: Health
  healthConditions: [String],
  healthNotes:      String,   // max 500 chars

  // Onboarding Tracking
  onboarding: {
    status:      String,  // enum: not_started | in_progress | completed
    currentStep: String,  // enum: goal | basic_info | lifestyle | health | review | null
    completedAt: Date
  },

  // Plan Readiness Flags
  planSetup: {
    nutritionTargetReady: Boolean,
    workoutPlanReady:     Boolean
  },

  // Virtuals (computed, not stored)
  age:     Number,  // calculated from dateOfBirth
  isAdult: Boolean  // age >= 18
}
```

### 7.3 NutritionTarget

```javascript
{
  userId:           ObjectId,  // ref: User
  isActive:         Boolean,   // only one active per user (DB-enforced)

  // Calculated Values (all are estimates)
  estimatedBmr:     Number,    // Mifflin-St Jeor BMR
  estimatedTdee:    Number,    // BMR × activity multiplier
  targetCalories:   Number,    // TDEE ± goal adjustment
  proteinG:         Number,
  carbsG:           Number,
  fatG:             Number,

  // Metadata
  goal:                String,
  calculationMethod:   String,  // "mifflin_st_jeor"
  formulaVersion:      String,  // "1.0"
  activityMultiplier:  Number,
  calorieAdjustment:   Number,

  // Input Snapshot (audit trail)
  inputSnapshot: {
    age, sex, heightCm, weightKg, activityLevel, goal
  },

  activatedAt:   Date,
  deactivatedAt: Date
}
// Unique Index: { userId: 1 } WHERE { isActive: true }
```

### 7.4 WorkoutPlan

```javascript
{
  userId:     ObjectId,  // ref: User
  templateId: String,    // which template was used
  planVersion: Number,   // default 1
  status:     String,    // enum: active | superseded | completed
  generationFingerprint: String,
  goal:       String,
  experience: String,
  startDate:  String,    // "YYYY-MM-DD" — Monday of week 1

  days: [{
    // _id = planDayId (stable ObjectId)
    dayLabel:   String,  // "monday", "tuesday", etc.
    title:      String,  // "Full Body A", "Upper Body", etc.
    focus:      String,  // "full_body", "upper", "lower"
    isRestDay:  Boolean,
    exercises: [{
      // _id = plannedExerciseId (stable ObjectId)
      exerciseId:        String,   // exerciseLibrary.json ID
      exerciseName:      String,
      sets:              Number,
      reps:              Number,
      restSeconds:       Number,   // default 60
      order:             Number,
      visionSupported:   Boolean,
      visionExerciseId:  String,   // maps to MediaPipe exercise
      notes:             String
    }]
  }],

  generatedFrom: {
    availableDaysPerWeek: Number,
    availableWorkoutDays: [String]
  },

  activatedAt:   Date,
  deactivatedAt: Date
}
// Unique Index: { userId: 1 } WHERE { status: "active" }
```

### 7.5 WorkoutPlanWeek

Concrete weekly schedule mapping plan days to calendar dates.

```javascript
{
  userId:          ObjectId,
  planId:          ObjectId,  // ref: WorkoutPlan
  planVersion:     Number,
  weekStartDate:   String,   // "YYYY-MM-DD" (Monday)
  planWeekNumber:  Number,

  scheduledDays: [{
    planDayId:           ObjectId,
    scheduledDateLocal:  String,   // "YYYY-MM-DD"
    dayLabel:            String,
    title:               String,
    status:              String,   // enum: scheduled | partial | completed | missed | skipped
    completedExerciseIds: [String]
  }],

  activeCalorieTargets: {
    dailyTargets: [{
      scheduledDateLocal: String,
      dayLabel:            String,
      isRestDay:           Boolean,
      activeCalorieTarget: Number,   // null for rest days
      estimatedDurationMin: Number
    }],
    weeklyTotal: Number              // Sum of training day targets only
  }
}
// Unique Index: { userId: 1, planId: 1, weekStartDate: 1 }
```

### 7.6 GoalTarget

Persists estimated goal timelines and observed progress.

```javascript
{
  userId:         ObjectId,
  isActive:       Boolean,

  // Goal Definition
  goalType:       String,   // enum: lose | gain | maintain
  fitnessGoal:    String,   // Original goal string (e.g. "lose_weight")

  // Weight Targets
  startWeightKg:  Number,
  targetWeightKg: Number,   // null for maintenance goals
  weightDiffKg:   Number,

  // Initial Estimates
  ratePerWeekKg:          Number,   // Conservative: 0.35 kg/wk lose, 0.2 kg/wk gain
  estimatedWeeks:         Number,
  estimatedTargetDate:    String,   // "YYYY-MM-DD"
  startDate:              String,
  hasTimeline:            Boolean,  // false for maintenance goals

  // Dynamic Progress (updated weekly)
  currentWeightKg:        Number,
  observedRatePerWeek:    Number,
  updatedEstimatedWeeks:  Number,
  updatedTargetDate:      String,
  progressPct:            Number,
  goalAchieved:           Boolean,
  lastRecalculatedAt:     Date,

  status: String   // enum: active | achieved | paused | superseded
}
// Unique Index: { userId: 1 } WHERE isActive = true
```

> **Note**: All timeline values are **estimates**. UI must never present them as guaranteed dates.

### 7.7 PlanContribution

Authoritative record of completed exercise volume.

```javascript
{
  userId:             ObjectId,
  planId:             ObjectId,
  planVersion:        Number,
  planDayId:          ObjectId,
  scheduledDateLocal: String,     // "YYYY-MM-DD"
  plannedExerciseId:  String,
  exerciseId:         String,     // exerciseLibrary.json ID
  sourceType:         String,     // enum: vision_verified | self_reported
  sourceId:           String,     // VisionSession._id or UUID
  sessionRequestId:   String,     // HTTP idempotency key (sparse unique)
  completedReps:      Number,     // min: 1
  completedSets:      Number,     // min: 1
  formAccuracy:       Number,     // advisory only, null allowed
  date:               Date
}
// Unique Index: { userId: 1, sourceType: 1, sourceId: 1 }
// Query Index: { userId: 1, scheduledDateLocal: 1, plannedExerciseId: 1 }
```

### 7.8 PlanProgress (Derived)

Recomputed idempotently from PlanContribution records.

```javascript
{
  userId:             ObjectId,
  planId:             ObjectId,
  planDayId:          ObjectId,
  scheduledDateLocal: String,
  plannedExerciseId:  String,
  exerciseId:         String,
  targetSets:         Number,
  targetReps:         Number,
  completedSets:      Number,
  completedReps:      Number,
  isCompleted:        Boolean,  // completedReps >= targetReps
  sources:            [String]
}
// Unique Index: { userId: 1, scheduledDateLocal: 1, plannedExerciseId: 1 }
```

### 7.9 WeeklyReview

```javascript
{
  userId:      ObjectId,
  planId:      ObjectId,
  planVersion: Number,
  weekStart:   String,  // "YYYY-MM-DD"
  weekEnd:     String,

  nutrition: {
    avgDailyCalories, loggedDays, daysWithinTargetRange,
    calorieAdherencePct, proteinAdherencePct, proteinLoggedDays,
    daysReachingProteinTarget, missedLoggingDays,
    dataAvailable: Boolean, sufficientForRecommendation: Boolean
  },

  workouts: {
    plannedDays, eligibleDays, completedDays, partialDays,
    skippedDays, missedDays, pendingDays,
    strictAdherencePct, executionScorePct,
    dataAvailable: Boolean, sufficientForRecommendation: Boolean
  },

  weight: {
    weeklyAverage, previousWeeklyAverage, deltaFromPreviousWeek,
    trend: String,  // increasing | decreasing | stable | insufficient_data
    loggedDays,
    dataAvailable: Boolean, sufficientForRecommendation: Boolean
  },

  vision: {
    totalSessions, totalReps, avgFormAccuracy,
    strongestExercise, needsAttentionExercise,
    dataAvailable: Boolean, sufficientForRecommendation: Boolean
  },

  activeCalories: {
    weeklyPlannedTarget: Number,
    weeklyActualBurned:  Number,
    adherencePct:        Number,
    trainingDaysLogged:  Number,
    dailyBreakdown: [{
      date: String, isRestDay: Boolean,
      planned: Number, actual: Number, adherencePct: Number
    }],
    dataAvailable: Boolean
  },

  goalProgress: {
    goalType:      String,
    startWeightKg: Number,
    targetWeightKg: Number,
    currentWeightKg: Number,
    progressPct:   Number,
    remainingKg:   Number,
    estimatedWeeksRemaining: Number,
    hasTimeline:   Boolean,
    dataAvailable: Boolean
  },

  recommendation: {
    type: String,    // enum: insufficient_data | repeat_week | reduce_workout_days |
                     //       focus_protein | improve_nutrition_consistency |
                     //       consider_target_recalculation | focus_form | keep_plan
    message: String,
    reasonCodes: [String]
  },

  calculationMetadata: {
    calculationVersion, calorieToleranceLowerPct, calorieToleranceUpperPct,
    weightStabilityToleranceKg, partialWorkoutWeight,
    visionMinSessions, visionMinReps, visionFormIssueThreshold
  },

  generatedAt: Date
}
// Unique Index: { userId: 1, planId: 1, weekStart: 1 }
```

### 7.10 VisionSession

```javascript
{
  userId:           ObjectId,
  exerciseType:     String,   // enum: squat | pushup | bicep-curl | lunge
  totalReps:        Number,
  goodFormReps:     Number,
  badFormReps:      Number,
  formAccuracy:     Number,   // 0–100
  sets: [{
    reps, goodFormReps, badFormReps, formAccuracy
  }],
  durationSeconds:  Number,
  caloriesBurned:   Number,
  completedAt:      Date,
  sessionRequestId: String    // client-generated UUID for idempotency
}
// Idempotency Index: { userId: 1, sessionRequestId: 1 } (unique, sparse)
```

### 7.11 ActivityLog

```javascript
{
  userId:          ObjectId,
  exerciseId:      ObjectId,   // ref: Exercise (optional)
  activityType:    String,
  met:             Number,
  duration:        Number,     // minutes
  caloriesBurned:  Number,
  date:            Date,
  source:          String,     // enum: manual | ai-vision
  visionSessionId: ObjectId,   // ref: VisionSession (optional)
  reps:            Number,
  formAccuracy:    Number      // 0–100
}
// Sparse Unique: { userId: 1, visionSessionId: 1 } (prevents duplicate bridge entries)
```

### 7.12 FoodLog

```javascript
{
  userId:   ObjectId,
  foodId:   ObjectId,  // ref: Food
  foodName: String,
  quantity: Number,    // grams
  calories: Number,
  macros: {
    protein: Number,
    carbs:   Number,
    fat:     Number
  },
  date: Date
}
```

### 7.13 WeightLog

```javascript
{
  userId: ObjectId,
  weight: Number,  // kg
  date:   Date
}
```

### 7.14 Food (Reference Data)

```javascript
{
  foodName:       String,  // text-indexed
  caloriesPer100g: Number,
  protein:         Number,
  carbs:           Number,
  fat:             Number
}
```

### 7.15 Exercise (Reference Data)

```javascript
{
  activityName: String,  // text-indexed
  met:          Number,
  category:     String   // enum: cardio | strength | sports | mobility | other
}
```

### 7.16 AIProposal

```javascript
{
  userId:                  ObjectId,
  reviewId:                ObjectId,
  reviewCalculationVersion: String,
  reviewGeneratedAt:       Date,
  workoutPlanId:           ObjectId,
  workoutPlanVersion:      Number,
  nutritionTargetId:       ObjectId,
  nutritionTargetVersion:  Number,
  profileUpdatedAt:        Date,
  generationRequestId:     String,    // idempotency key
  approvalRequestId:       String,
  activeGenerationKey:     String,    // lock for single active generation
  ownerRequestId:          String,    // lease ownership
  leaseExpiresAt:          Date,
  appliedResourceType:     String,    // enum: workoutPlan | nutritionTarget
  appliedResourceId:       ObjectId,
  appliedVersion:          Number,
  expiresAt:               Date,

  proposalType: String,  // enum: workout_adjustment | nutrition_recalculation

  explanation: {
    summary:    String,  // max 500 chars
    positives:  [String], // max 3 items, each max 250 chars
    concerns:   [String], // max 3 items, each max 250 chars
    nextStep:   String,  // max 300 chars
    disclaimer: String   // max 250 chars
  },

  proposedChanges: [{
    operation: String,  // enum: REPLACE_EXERCISE | ADJUST_SETS | ADJUST_REPS |
                        //       MOVE_WORKOUT_DAY | REPEAT_PLAN_WEEK |
                        //       TRIGGER_NUTRITION_RECALCULATION
    payload: Mixed
  }],

  status: String,  // enum: generating | pending | approved | rejected |
                   //       failed_generation | failed_validation | stale |
                   //       expired | superseded

  providerMetadata: {
    requestId, responseHash, latencyMs, tokenUsage, resultStatus
  }
}
// Unique: { userId: 1, generationRequestId: 1 }
// Active Lock: { activeGenerationKey: 1 } WHERE activeGenerationKey is string
```

### 7.17 AIProposalEvent (Audit Trail)

```javascript
{
  proposalId: ObjectId,  // ref: AIProposal (optional for pre-insert failures)
  userId:     ObjectId,
  eventType:  String,    // enum: GENERATION_STARTED | GENERATION_COMPLETED |
                         //       GENERATION_FAILED | VALIDATION_FAILED |
                         //       APPROVED | REJECTED | EXPIRED | STALE | RESTORED
  details:    Mixed,
  createdAt:  Date       // TTL: auto-deleted after 180 days
}
```

---

## 8. Server-Side Services & Engines

### 8.1 Nutrition Engine (`services/nutritionEngine.js`)

Pure, deterministic functions with zero database calls.

#### BMR Calculation (Mifflin-St Jeor)
```
Male:   10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5
Female: 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161
Other:  Average of male and female formulas
```

#### TDEE Calculation
```
TDEE = BMR × Activity Multiplier
```

| Activity Level | Multiplier |
|---|---|
| Sedentary | 1.2 |
| Lightly Active | 1.375 |
| Moderately Active | 1.55 |
| Very Active | 1.725 |
| Extremely Active | 1.9 |

#### Goal-Based Calorie Adjustment

| Goal | Type | Range (kcal) |
|---|---|---|
| Lose Weight | Deficit | 300–500 |
| Build Muscle | Surplus | 200–400 |
| Improve Endurance | Surplus | 100–200 |
| Maintain Fitness | None | 0 |
| General Health | None | 0 |

The engine uses the **midpoint** of the adjustment range as the initial target.

#### Macro Calculation Order
1. **Protein first**: Goal-based g/kg body weight (1.4–2.2 g/kg)
2. **Fat second**: Goal-based g/kg body weight (0.8 g/kg, absolute minimum 0.5 g/kg)
3. **Carbs last**: Remaining calories ÷ 4 (minimum 50g for brain function)

If carbs fall below 50g, discretionary fat is reduced first. If still below 50g after fat reduction, an error is returned.

#### Exported Functions
| Function | Purpose |
|---|---|
| `calculateBmr(weightKg, heightCm, age, sex)` | Mifflin-St Jeor BMR |
| `calculateTdee(bmr, activityLevel)` | TDEE from BMR |
| `calculateTargetCalories(tdee, goal, sex)` | Goal-adjusted calories with safety checks |
| `calculateMacros(targetCalories, weightKg, goal)` | Protein → fat → carbs split |
| `generateNutritionTarget({...})` | Full pipeline: BMR → TDEE → calories → macros |

### 8.2 Plan Engine (`services/planEngine.js`)

Deterministic workout plan generation. No generative AI.

#### Template Selection
Templates are selected based on experience level and number of available workout days:

| Template ID | Experience | Days | Description |
|---|---|---|---|
| `beginner_2day_fullbody` | Beginner | 2 | Full Body × 2 |
| `beginner_3day_fullbody` | Beginner | 3 | Full Body × 3 |
| `intermediate_3day_ppl` | Intermediate | 3 | Push/Pull/Legs split |
| `intermediate_4day_upper_lower` | Intermediate | 4 | Upper/Lower × 2 |

#### Exercise Assignment
- Each template day specifies exercises by `exerciseLibrary.json` ID
- Exercises reference name, sets, reps, rest time, and order
- Vision-supported exercises (squat, pushup, bicep-curl, lunge) are flagged with `visionSupported: true`
- Exercises requiring equipment the user doesn't have are filtered out

#### Weekly Scheduling
- Plan days are mapped to the user's chosen weekday names
- Each day gets a concrete `YYYY-MM-DD` date in the user's timezone
- Rest days are explicitly protected and visible
- Plans always start on the next Monday (or today if Monday)

### 8.3 Plan Contribution Service (`services/planContributionService.js`)

Handles recording exercise completions against planned exercises.

#### Key Rules
- **100% target requirement**: An exercise is marked complete only when `completedReps >= targetReps`
- **Server-derived status**: Status (`scheduled`, `partial`, `completed`, `missed`, `skipped`) is never trusted from the client
- **Multiple contributions**: Multiple Vision sessions can contribute to one planned exercise
- **Idempotency**: Duplicate `sessionRequestId` returns existing contribution
- **Zero-rep guard**: Zero-rep sessions create no contribution

### 8.4 Review Engine (`services/reviewEngine.js`)

Computes deterministic weekly performance reviews covering:
- **Nutrition adherence**: Average daily calories vs. target, protein adherence
- **Workout completion**: Planned vs. completed days, execution score
- **Weight trends**: Weekly average comparison, trend classification
- **Vision performance**: Session count, form accuracy, strongest/weakest exercise
- **Active calorie adherence**: Planned vs. actual active calories per training day
- **Goal progress**: Current weight vs. target, progress percentage, updated timeline

#### Week Detection
The review engine detects completed weeks based on `WorkoutPlanWeek.scheduledDays` — specifically, the review becomes available once the user's local date has passed the **last scheduled workout day** of the week (not a fixed Monday–Sunday boundary).

#### Recommendation Types
| Type | When Triggered |
|---|---|
| `insufficient_data` | Not enough data for any meaningful recommendation |
| `repeat_week` | Very low workout adherence (< 50%) |
| `reduce_workout_days` | Low adherence suggesting schedule is too aggressive |
| `focus_protein` | Protein intake consistently below target |
| `improve_nutrition_consistency` | Calorie adherence inconsistent |
| `consider_target_recalculation` | Weight significantly different from target |
| `focus_form` | Vision form accuracy below threshold |
| `keep_plan` | Everything is going well — keep going |

### 8.5 Goal Target Engine (`services/goalTargetEngine.js`)

Pure, deterministic functions for calculating goal targets and timelines.

| Function | Purpose |
|---|---|
| `classifyGoalType(fitnessGoal, currentKg, targetKg)` | Classify as `lose` / `gain` / `maintain` |
| `calculateGoalTarget({ currentWeightKg, targetWeightKg, ... })` | Full initial timeline calculation |
| `recalculateGoalProgress({ goalTarget, currentWeightKg })` | Update progress with observed data |

#### Target Progress Rates (kg/week)
| Goal | Min | Max | Default |
|---|---|---|---|
| Lose | 0.25 | 0.5 | 0.35 |
| Gain | 0.15 | 0.3 | 0.2 |
| Maintain | 0 | 0 | 0 |

### 8.6 Active Calorie Engine (`services/activeCalorieEngine.js`)

Calculates daily active calorie targets from planned exercises using MET values.

**Formula**: `MET × weightKg × durationMinutes × 0.0175`

| Function | Purpose |
|---|---|
| `estimateExerciseDuration(exercise)` | Estimate exercise duration from sets × reps |
| `calculateDayActiveCalorieTarget({ exercises, weightKg })` | Single training day target |
| `calculateWeekActiveCalorieTargets({ scheduledDays, planDays, weightKg })` | Entire week's targets |

#### Key Rules
- Training days: MET-based calorie target calculated from planned exercises
- Rest days: **No active calorie target** (displayed as "Rest Day")
- Weekly total = sum of training day targets only
- Duration estimated as `(sets × reps × secondsPerRep) + ((sets - 1) × restSeconds)`
- Isometric holds (wall sit, plank) use 1 second per rep instead of 3

### 8.7 Adaptation Engine (`services/adaptationEngine.js`)

Deterministic week-to-week progression and adaptation logic.

| Function | Purpose |
|---|---|
| `analyzeAndAdapt({ review, recentReviews, goalTarget, currentPlan })` | Generate next-week adaptation recommendations |
| `applyWorkoutProgression(currentPlan, adaptation)` | Apply progression modifiers to plan exercises |

#### Progression Types
| Type | When Applied |
|---|---|
| `maintain` | Adherence too poor to progress — fix consistency first |
| `progress` | Good adherence → micro-progression (+1 rep or +1 set) |
| `deload` | Moderate adherence → reduce volume for recovery |
| `adjust` | Sufficient data + good adherence → modify targets |

#### Adaptation Rules
- Never auto-change nutrition targets based on weight trend alone
- Requires multi-signal analysis: weight trend + nutrition adherence + workout adherence + sufficient data
- If adherence is poor, prioritize improving adherence before adjusting targets
- Minimum 2 weeks of good data before making target adjustments

### 8.8 Safety Checks (`services/safetyChecks.js`)

Pre-generation safety validation rules:

| Check | Condition | Action |
|---|---|---|
| Age | < 18 | **Block** automated plan generation |
| BMI | < 16 with weight loss goal | **Block** — severely underweight |
| BMI | > 40 | **Warn** — conservative defaults applied |
| Health | Pregnancy / Breastfeeding | **Block** — require professional guidance |
| Calorie floor | Female < 1200 kcal, Male < 1500 kcal | **Adjust** to floor |
| Max deficit | > 25% of TDEE | **Adjust** to safe level |

### 8.9 Date Utilities (`services/dateUtils.js`)

Timezone-aware date manipulation using `Intl.DateTimeFormat`.

| Function | Purpose |
|---|---|
| `toLocalDateString(date, timezone)` | Date → `"YYYY-MM-DD"` in specified timezone |
| `startOfWeekMondayStr(date, timezone)` | Get Monday of ISO week |
| `nextMondayStr(date, timezone)` | Next upcoming Monday |
| `getDayRange(localDateStr)` | UTC day boundaries for MongoDB queries |
| `startOfDay(date)` / `endOfDay(date)` | Day boundaries |

### 8.10 Safe Math (`services/safeMath.js`)

Guards against NaN, Infinity, null, and zero division everywhere.

| Function | Purpose |
|---|---|
| `safeDivide(a, b)` | Division with zero/NaN guard |
| `safeRound(value, decimals)` | Rounding with null guard |
| `safeAvg(arr)` | Average with empty/invalid array guard |
| `safeClamp(value, min, max)` | Clamping with null guard |

### 8.11 Unit Conversion (`services/unitConversion.js`)

| Function | Purpose |
|---|---|
| `lbsToKg(lbs)` / `kgToLbs(kg)` | Weight conversion |
| `feetInchesToCm(feet, inches)` / `cmToFeetInches(cm)` | Height conversion |
| `inchesToCm(inches)` / `cmToInches(cm)` | Length conversion |

### 8.12 AI Provider (`services/aiProvider.js`)

Abstracted text generation service:
- Wraps Google Generative AI (@google/generative-ai)
- Configurable timeout (`AI_TIMEOUT_MS`, default 10s)
- Input sanitization (DOMPurify + jsdom)
- Token/character limits enforced
- Returns structured responses with metadata (latency, token usage)
- Every call has a deterministic template-based fallback

### 8.13 Progress Service (`services/progressService.js`)

| Function | Purpose |
|---|---|
| `getCurrentWeight(userId)` | Latest weight from WeightLog (authoritative source) |
| `getDailyNutritionTotals(userId)` | Today's calorie + macro totals from FoodLog |

---

## 9. API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### 9.1 Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/register` | ❌ | Register a new user |
| `POST` | `/login` | ❌ | Login and receive JWT token |
| `GET` | `/me` | ✅ | Get current user profile |

**POST /register**
```json
// Request
{ "name": "John Doe", "email": "john@example.com", "password": "securepass123" }

// Response (201)
{ "token": "eyJ...", "user": { "id": "...", "name": "John Doe", "email": "john@example.com" } }
```

**POST /login**
```json
// Request
{ "email": "john@example.com", "password": "securepass123" }

// Response (200)
{ "token": "eyJ...", "user": { "id": "...", "name": "John Doe", "email": "john@example.com" } }
```

### 9.2 Fitness Profile (`/api/fitness-profile`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | ✅ | Get or auto-create fitness profile |
| `PATCH` | `/` | ✅ | Partial save (any onboarding step) |
| `POST` | `/complete` | ✅ | Finalize onboarding |

### 9.3 Nutrition (`/api/nutrition`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/targets` | ✅ | Get active nutrition target |
| `POST` | `/recalculate` | ✅ | Generate or regenerate target |
| `GET` | `/today-progress` | ✅ | Today's intake vs. target |

### 9.4 Workout Plan (`/api/plan`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/active` | ✅ | Get active workout plan |
| `GET` | `/today` | ✅ | Get today's scheduled workout |
| `GET` | `/week` | ✅ | Get current week's full schedule |
| `POST` | `/generate` | ✅ | Generate a new workout plan |
| `POST` | `/update-day-status` | ✅ | Update scheduled day status |
| `POST` | `/log-exercise` | ✅ | Log completion of a planned exercise |
| `POST` | `/restore/:historicalPlanId` | ✅ | Restore a historical plan |

### 9.5 Daily Coach (`/api/coach`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/today` | ✅ | Aggregated dashboard payload |

Returns a single payload containing: today's plan, nutrition progress, workout completion status, weekly adherence, weight trend, and a prioritized "next best action".

### 9.6 Weekly Review (`/api/review`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/latest` | ✅ | Get or lazily generate latest review |
| `GET` | `/history` | ✅ | Get all past reviews |
| `POST` | `/generate-next-week` | ✅ | Generate next week's plan with adaptations |

### 9.6a Goal Target (`/api/goal-target`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/active` | ✅ | Get active goal target & timeline |
| `POST` | `/generate` | ✅ | Generate or regenerate goal target |
| `GET` | `/progress` | ✅ | Get goal progress with dynamic recalculation |

### 9.7 Food Tracking (`/api/food`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/add` | ✅ | Log a food entry |
| `GET` | `/search` | ✅ | Search food database |
| `GET` | `/today` | ✅ | Get today's food logs |
| `GET` | `/history` | ✅ | Get historical food logs |

**POST /add**
```json
// Request
{
  "foodId": "optional_mongo_id",
  "foodName": "Chicken Breast",
  "quantity": 200,
  "calories": 330,
  "date": "2026-08-06T12:00:00Z"
}
```

### 9.8 Activity Tracking (`/api/activity`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/add` | ✅ | Log a workout activity |
| `GET` | `/search` | ✅ | Search exercise database |
| `GET` | `/today` | ✅ | Get today's activities |
| `GET` | `/history` | ✅ | Get historical activities |

Calorie calculation: `MET × weight(kg) × duration(hours) × 0.0175 × 60`

### 9.9 Weight Tracking (`/api/weight`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/update` | ✅ | Log a weight entry |
| `GET` | `/history` | ✅ | Get weight history |

### 9.10 AI Vision (`/api/vision`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/session` | ✅ | Save vision workout session (idempotent) |
| `GET` | `/history` | ✅ | Get vision session history |
| `GET` | `/stats` | ✅ | Get aggregated vision stats |
| `GET` | `/insights` | ✅ | Get vision-specific insights |

**POST /session**
```json
// Request
{
  "exerciseType": "squat",
  "totalReps": 30,
  "goodFormReps": 25,
  "badFormReps": 5,
  "formAccuracy": 83.3,
  "sets": [
    { "reps": 10, "goodFormReps": 9, "badFormReps": 1 },
    { "reps": 10, "goodFormReps": 8, "badFormReps": 2 },
    { "reps": 10, "goodFormReps": 8, "badFormReps": 2 }
  ],
  "durationSeconds": 180,
  "caloriesBurned": 45.2,
  "sessionRequestId": "uuid-v4-here"
}
```

### 9.11 Insights (`/api/insights`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/summary` | ✅ | Dashboard analytics (cards, charts, insights) |

### 9.12 AI Coach (`/api/coach/ai`)

All endpoints require AI access (feature gating) and rate limiting.

| Method | Endpoint | Auth | AI Access | Rate Limit | Description |
|---|---|---|---|---|---|
| `GET` | `/status` | ✅ | ❌ | ❌ | Check AI availability |
| `POST` | `/explain` | ✅ | ✅ | explain | Generate review explanation |
| `POST` | `/proposals/generate` | ✅ | ✅ | generate | Generate plan adjustment proposal |
| `GET` | `/proposals` | ✅ | ✅ | ❌ | List proposals |
| `GET` | `/proposals/:id` | ✅ | ✅ | ❌ | Get specific proposal |
| `POST` | `/proposals/:id/preview` | ✅ | ✅ | ❌ | Preview proposal changes |
| `POST` | `/proposals/:id/approve` | ✅ | ✅ | ❌ | Approve and apply proposal |
| `POST` | `/proposals/:id/reject` | ✅ | ✅ | ❌ | Reject proposal |

### 9.13 Health Check

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | ❌ | Server health check |

```json
// Response
{ "ok": true, "service": "fittrack-ai-server" }
```

---

## 10. Middleware Layer

### 10.1 Auth Middleware (`middleware/authMiddleware.js`)

JWT Bearer token verification:
1. Extracts `Authorization: Bearer <token>` from request headers
2. Verifies token using `JWT_SECRET`
3. Attaches `req.user = { id, email }` on success
4. Returns 401 on missing/invalid/expired tokens

### 10.2 Async Handler (`middleware/asyncHandler.js`)

Wraps async Express handlers so rejected promises are forwarded to the Express error middleware instead of crashing the process:

```javascript
asyncHandler(fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
```

### 10.3 AI Access Middleware (`middleware/aiAccessMiddleware.js`)

Feature gate for AI Coach endpoints:
- Calls `canUseAI(req.user)` from `aiAccessService`
- Returns `403 { status: "unavailable", reason: "coming_soon" }` for non-authorized users
- Allows AI endpoints to be gradually rolled out

### 10.4 AI Rate Limiter (`middleware/aiRateLimiter.js`)

Two-tier rate limiting with Redis (production) or in-memory (development) backing:

#### Per-User Rate Limits
| Action | Default Limit | Window |
|---|---|---|
| `explain` | 10 requests | 1 hour |
| `generate` | 5 requests | 1 hour |

#### Global Concurrency Control
- Atomic semaphore (Redis sorted set) limits concurrent AI provider calls
- Default: 3 concurrent calls globally
- Each lock has a TTL to prevent deadlocks
- Lock ownership tracked by token for safe release

#### Architecture
- **Production**: Requires `REDIS_URL`; Redis-backed sorted set semaphore
- **Development**: In-memory `Map` fallback if no Redis configured
- **Fail-open in dev, fail-closed in prod**: Development skips rate limiting on adapter errors; production returns 503

---

## 11. Client Application

### 11.1 Application Shell (`App.jsx`)

The React app uses a dual-layout approach:
- **Full-screen pages**: Landing, Login, Signup, Onboarding — no sidebar/header
- **App Shell pages**: All authenticated pages — wrapped in `<AppShell>` with sidebar + top header

#### Route Guard (`RequireAuth`)
Checks for JWT token in localStorage. Redirects unauthenticated users to `/login` with return-path tracking.

### 11.2 Pages

| Page | Path | Purpose |
|---|---|---|
| `LandingPage` | `/` | Public marketing page |
| `Login` | `/login` | User authentication |
| `Signup` | `/signup` | User registration |
| `Dashboard` | `/dashboard` | Daily Coach Dashboard (main hub) |
| `Onboarding` | `/onboarding` | Multi-step fitness profile wizard |
| `FitnessProfile` | `/fitness-profile` | Edit existing fitness profile |
| `WeeklyPlan` | `/plan` | View/manage workout plan & schedule |
| `WeeklyReview` | `/review` | Weekly performance review |
| `VisionTrainer` | `/vision` | AI Vision Trainer |
| `FoodLog` | `/food` | Nutrition tracking |
| `ActivityLog` | `/activity` | Workout logging |
| `WeightTracker` | `/weight` | Body weight tracking |
| `Profile` | `/profile` | Account management |
| `Insights` | `/insights` | Analytics & performance insights |

### 11.3 Components (39 total)

#### Dashboard Components
| Component | Purpose |
|---|---|
| `DashboardCard` | Summary stat card |
| `DailyCalorieProgress` | Calorie intake vs. target ring |
| `GoalProgressCard` | Goal tracking card |
| `WorkoutPlanCards` | Plan day exercise display |
| `WeeklyReviewCard` | Review summary display |
| `AICoachCard` | AI coach interaction widget |
| `AIProposalModal` | Full-screen proposal review modal |

#### Nutrition & Food Components
| Component | Purpose |
|---|---|
| `NutritionOverviewCard` | Macro breakdown display |
| `NutritionCalculatorCard` | Target calculation display |
| `SmartFoodSearch` | Autocomplete food search |
| `MealTimeline` | Daily meal timeline view |

#### Workout Components
| Component | Purpose |
|---|---|
| `SmartExerciseSearch` | Autocomplete exercise search |
| `WorkoutBuilderCard` | Manual workout builder |
| `WorkoutTimeline` | Daily workout timeline |
| `WeeklyActivityChart` | Weekly activity bar chart |
| `WorkoutStreakCard` | Workout streak tracker |
| `WorkoutPerformanceOverview` | Performance metrics overview |

#### Weight & Progress Components
| Component | Purpose |
|---|---|
| `WeightLoggingCard` | Weight entry form |
| `BodyProgressMetrics` | Body composition metrics |
| `ProgressBar` / `ProgressRing` | Visual progress indicators |
| `StreakBar` | Streak visualization |

#### Profile Components
| Component | Purpose |
|---|---|
| `ProfileHeroSection` | Profile hero banner |
| `ProfileIdentityCard` | Identity display |
| `AccountInfoCard` | Account details |
| `FitnessSummaryWidget` | Fitness stats summary |
| `SecuritySessionCard` | Session management |

#### Insight Components
| Component | Purpose |
|---|---|
| `InsightCard` | Individual insight display |
| `InsightHighlightCard` | Highlighted insight |
| `InsightsHeroBanner` | Insights page hero |
| `VisionQuickStats` | Vision quick statistics |
| `VisionStatsCard` | Detailed vision statistics |
| `CheckInStreakWidget` | Check-in streak tracking |
| `MilestoneTracker` | Achievement milestones |

#### UI Primitives (`components/ui/`)
| Component | Purpose |
|---|---|
| `AppCard` | Card container with glassmorphism styling |
| `Button` | Button with variants |
| `EmptyState` | Empty state with illustration |
| `FormField` | Form field wrapper with label/error |
| `PageHeader` | Page title with optional subtitle |
| `StatValue` | Stat display with label |
| `StatusBadge` | Status indicator badges |

#### Onboarding Steps (`components/onboarding/`)
| Component | Step |
|---|---|
| `GoalStep` | 1 — Fitness goal selection |
| `BasicInfoStep` | 2 — Body measurements (with unit conversion) |
| `LifestyleStep` | 3 — Activity level + workout day selection |
| `HealthStep` | 4 — Health conditions screening |
| `ReviewStep` | 5 — Review and confirm |
| `StepIndicator` | Progress bar component |

#### Vision UI (`components/vision/`)
| Component | Purpose |
|---|---|
| `VisionCountdown` | 3-2-1 countdown overlay |
| `VisionExerciseSelector` | Exercise picker (plan-aware) |
| `VisionSessionSummary` | Post-workout stats summary |

### 11.4 Hooks

| Hook | Purpose |
|---|---|
| `useOnboardingStatus` | Fetches fitness profile, returns onboarding state flags: `isOnboardingComplete`, `needsOnboarding`, `currentStep`, `profile`, and `refetch()` |

### 11.5 API Service (`services/api.js`)

Axios instance with:
- **Base URL**: `VITE_API_URL` environment variable or `/api` (Vite proxy)
- **Request interceptor**: Attaches `Authorization: Bearer <token>` from localStorage
- **Response interceptor**: On 401, clears token/user from localStorage and redirects to `/login`
- **Auth helpers**: `getToken()`, `setToken()`, `getUser()`, `setUser()` — all localStorage-backed

---

## 12. AI Vision Trainer System

### 12.1 Architecture

The entire Vision AI system runs **100% client-side**. No video data ever leaves the browser.

```
┌────────────────────────────────────────────────────────┐
│                     Browser                            │
│                                                        │
│  Camera ──→ MediaPipe ──→ Landmarks ──→ Angles ──→    │
│  Feed       PoseLandmarker  (33 pts)    (3D dot       │
│             (WASM/GPU)                   product)      │
│                                              │         │
│                    ┌─────────────────────────┘         │
│                    ▼                                   │
│  Form ←── Exercise ──→ Rep Counter ──→ Voice Coach    │
│  Feedback  Validator    (FSM)           (Web Speech)  │
│  (colored  (per-exercise                               │
│   skeleton) rules)                                     │
│                                                        │
│  Results ──→ POST /api/vision/session (idempotent)    │
│              POST /api/plan/log-exercise (if planned)  │
└────────────────────────────────────────────────────────┘
```

### 12.2 Module Breakdown

#### Pose Detector (`lib/mediapipe/poseDetector.js`)
- Wraps `@mediapipe/tasks-vision` PoseLandmarker
- Loads model from CDN (~3 MB)
- Runs at ~60 FPS using `VIDEO` running mode
- Returns 33 body landmark coordinates (x, y, z, visibility)

#### Angle Calculator (`lib/mediapipe/angleCalculator.js`)
- Computes 3D joint angles using dot product formula
- Takes three landmark points (A, B, C) → angle at B
- Returns angle in degrees (0–180)

#### Rep Counter (`lib/mediapipe/repCounter.js`)
- Finite State Machine with states: `idle` → `descent` → `bottom` → `ascent` → `top`
- State transitions triggered by joint angle threshold crossings
- Exercise-specific thresholds (see table below)
- Set-level tracking when plan-linked

#### Skeleton Renderer (`lib/mediapipe/skeletonRenderer.js`)
- Draws 33-point skeleton overlay on HTML5 Canvas
- Color coding: **green** = good form, **red** = bad form
- Semi-transparent background for landmark visibility
- Connection lines follow MediaPipe POSE_CONNECTIONS topology

#### Voice Coach (`lib/mediapipe/voiceCoach.js`)
- Uses Web Speech API (`speechSynthesis`)
- Announcements: rep count milestones, set completion, form corrections
- Set-aware: "Set 1 complete, 2 more to go"
- Cooldown system to prevent announcement flooding
- Configurable language and rate

### 12.3 Exercise Validators

Each exercise has a dedicated validator with specific form rules:

| Exercise | Primary Joint | Down Threshold | Up Threshold | Form Checks |
|---|---|---|---|---|
| **Squat** 🦵 | Knee (hip→knee→ankle) | ≤ 100° | ≥ 155° | Chest angle, knee cave |
| **Push-up** 💪 | Elbow (shoulder→elbow→wrist) | ≤ 90° | ≥ 155° | Body alignment, hip sag/pike |
| **Bicep Curl** 💪 | Elbow (shoulder→elbow→wrist) | ≥ 155° | ≤ 50° (inverted) | Upper arm stability, body sway |
| **Lunge** 🏃 | Knee (hip→knee→ankle, auto-detect front leg) | ≤ 105° | ≥ 150° | Torso lean, knee past toes |

### 12.4 Workflow

```
1. User opens exercise (plan-linked or free-train)
2. If plan-linked: display target (e.g., "3 sets × 10 reps")
3. Browser requests camera access
4. MediaPipe model loads from CDN (~3 MB)
5. 3-2-1 countdown starts

6. Detection loop (~60 FPS):
   ├── Detect 33 body landmarks via MediaPipe
   ├── Compute primary joint angles (3D dot product)
   ├── Check exercise-specific form rules
   ├── Update rep counter FSM (angle threshold crossings)
   ├── Track progress against set/rep target (if plan-linked)
   ├── Trigger voice announcements
   ├── Draw skeleton overlay (green = good, red = bad)
   └── Calculate calories (reps × caloriesPerRep × weight/70)

7. User stops workout → optional difficulty check-in
8. Session summary displayed
9. Results saved idempotently:
   ├── VisionSession (with sessionRequestId)
   ├── ActivityLog bridge entry (ai-vision source)
   └── PlanContribution (if plan-linked, non-zero reps)
```

### 12.5 Calorie Estimation

```
caloriesPerRep × totalReps × (userWeightKg / 70)
```

Where `caloriesPerRep` is exercise-specific (e.g., ~0.3 for squats).

---

## 13. AI Coach & Proposal System

### 13.1 Overview

The AI Coach provides:
1. **Natural-language explanations** of weekly reviews
2. **Plan adjustment proposals** based on review data

All AI features are optional, gated, rate-limited, and have deterministic fallbacks.

### 13.2 Proposal Lifecycle

```
                              ┌──────────────┐
                              │  generating  │
                              └──────┬───────┘
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                │                ▼
           ┌───────────────┐  ┌─────┴─────┐  ┌──────────────────┐
           │failed_generation│  │  pending  │  │failed_validation │
           └───────────────┘  └─────┬─────┘  └──────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               │               ▼
             ┌──────────┐    ┌─────┴─────┐    ┌──────────┐
             │ approved │    │ rejected  │    │  stale   │
             └──────────┘    └───────────┘    └──────────┘
                                                    │
                                              ┌─────┴─────┐
                                              │  expired  │
                                              └───────────┘
```

### 13.3 Proposal Types

| Type | Operations |
|---|---|
| `workout_adjustment` | `REPLACE_EXERCISE`, `ADJUST_SETS`, `ADJUST_REPS`, `MOVE_WORKOUT_DAY`, `REPEAT_PLAN_WEEK` |
| `nutrition_recalculation` | `TRIGGER_NUTRITION_RECALCULATION` |

### 13.4 Safety Guarantees
- Proposals are **always presented for user approval** — never auto-applied
- Each proposal includes an explanation with positives, concerns, and disclaimer
- Proposals expire after a configurable duration
- Staleness detection: if the underlying plan or targets change while a proposal is pending, it's marked stale
- All proposal events are audit-logged with 6-month TTL

---

## 14. Safety & Compliance Policies

### 14.1 Nutrition Safety

| Policy | Implementation |
|---|---|
| All values are estimates | UI labels them as "estimated" — never "exact" |
| Exercise calories informational only | Not added back to eating allowance (TDEE policy) |
| Absolute calorie floors | Female: 1200 kcal, Male: 1500 kcal |
| Maximum deficit | 25% of TDEE |
| Minimum macros | Protein: goal-based, Fat: 0.5 g/kg floor, Carbs: 50g floor |

### 14.2 Plan Generation Safety

| Policy | Implementation |
|---|---|
| Adults only (age ≥ 18) | Blocks automated generation; provides general guidance for younger users |
| BMI < 16 + weight loss | Blocks — severely underweight |
| BMI > 40 | Warns — uses conservative defaults |
| Pregnancy / Breastfeeding | Blocks — requires professional guidance |
| Health conditions | Logged and considered; generation may be gated |

### 14.3 TDEE / Exercise-Calorie Policy

> The activity multiplier already accounts for general exercise level. Logged workout calories are **informational only** — they are **NOT** added back to the eating allowance. This prevents exercise calories from being counted twice ("eat-back" problem).

### 14.4 Data Privacy
- **No video data transmission**: All Vision AI runs 100% client-side via MediaPipe WASM
- **JWT-based auth**: Stateless tokens, no server-side sessions
- **Password hashing**: bcryptjs with salt rounds
- **Input sanitization**: DOMPurify for AI inputs/outputs, express-validator for all API inputs

---

## 15. Testing

### 15.1 Test Framework

- **Framework**: Jest 30.x
- **Environment**: Node.js
- **Location**: `server/__tests__/`
- **Configuration**: In `server/package.json` under `"jest"` key

### 15.2 Test Coverage

| Test File | Coverage Area |
|---|---|
| `nutritionEngine.test.js` | BMR, TDEE, calorie targets, macro calculations, edge cases |
| `planEngine.test.js` | Template selection, exercise assignment, scheduling, vision flags |
| `planContribution.test.js` | Idempotency, zero-rep guards, multi-session accumulation |
| `safetyChecks.test.js` | Age gating, BMI checks, health condition blocking, calorie floors |
| `safeMath.test.js` | Division by zero, NaN/Infinity handling, rounding |
| `dateUtils.test.js` | Timezone-aware dates, week boundaries, Monday calculation |
| `dynamicDates.test.js` | Dynamic scheduling, date assignment, timezone edge cases |
| `unitConversion.test.js` | Metric ↔ Imperial conversions, edge cases |
| `reviewEngine.test.js` | Weekly review computation, recommendation logic |
| `reviewController.test.js` | Review endpoint behavior, idempotency |
| `visionIdempotency.test.js` | Vision session save deduplication |
| `coachEndpoint.test.js` | Daily coach dashboard payload |
| `fitnessProfile.test.js` | Profile CRUD, onboarding flow |
| `migration.test.js` | Data migration compatibility |
| `aiAccessControl.test.js` | AI feature gating |
| `aiCoachController.test.js` | AI coach endpoints |
| `aiCoachEngine.test.js` | AI proposal generation |
| `aiRateLimiter.test.js` | Rate limiting logic |
| `aiProposalSchema.test.js` | Proposal validation schema |
| `aiProposalIdempotencyClient.test.js` | Client-side idempotency |
| `aiProposalModalRendering.test.js` | UI component rendering |
| `proposalValidator.test.js` | Proposal safety validation |
| `geminiLiveDev.test.js` | Live Gemini API integration |

### 15.3 Running Tests

```bash
cd server
npm test           # Run all tests
npm test -- --verbose  # Verbose output
npm test -- --watch    # Watch mode
npm test -- --coverage # Coverage report
```

---

## 16. Deployment

### 16.1 Client Deployment (Vercel)

The client includes a `vercel.json` configuration:
- **SPA rewrites**: All routes → `index.html` (client-side routing)
- **Asset caching**: `/assets/*` → immutable cache headers (1 year)

```bash
cd client
npm run build      # Build production bundle
npm run preview    # Preview production build locally
```

### 16.2 Server Deployment

```bash
cd server
npm start          # Production mode (node server.js)
```

#### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure `MONGO_URI` for production MongoDB (Atlas recommended)
- [ ] Generate a strong random `JWT_SECRET`
- [ ] Set `CLIENT_ORIGIN` to production frontend URL
- [ ] Configure `REDIS_URL` for AI rate limiting (required in production)
- [ ] Set `AI_PROVIDER_API_KEY` if AI Coach is enabled
- [ ] Run `npm run seed` to populate reference data

### 16.3 Monorepo Structure

The root `package.json` uses `concurrently` to run both services:

```json
{
  "scripts": {
    "postinstall": "cd server && npm install && cd ../client && npm install",
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "server": "npm run dev --prefix server",
    "client": "npm run dev --prefix client"
  }
}
```

---

## 17. Available Scripts

| Command | Location | Description |
|---|---|---|
| `npm run dev` | Root | Start both server and client concurrently |
| `npm run server` | Root | Start only the Express server (nodemon) |
| `npm run client` | Root | Start only the Vite dev server |
| `npm run seed` | `server/` | Seed food & exercise reference data |
| `npm test` | `server/` | Run the Jest test suite |
| `npm start` | `server/` | Start server in production mode |
| `npm run build` | `client/` | Build client for production |
| `npm run preview` | `client/` | Preview production build |

---

## 18. Design System

### 18.1 Theme

The app uses a **premium dark theme** with neon accents and glassmorphism effects.

| Element | Value |
|---|---|
| **Background** | Deep dark `#0B0F1A` with layered card surfaces |
| **Primary Accent** | Electric Blue (`#4FD1FF`) |
| **Success** | Fitness Green (`#22C55E`) |
| **Warning** | Energy Orange (`#F97316`) |
| **AI/Special** | AI Purple (`#A855F7`) |
| **Error/Alert** | Alert Pink (`#FB7185`) |

### 18.2 Typography

| Font | Usage |
|---|---|
| **Inter** | Primary body text (Google Fonts) |
| **Bricolage Grotesque** | Display headings |
| **IBM Plex Mono** | Code/monospace elements |

### 18.3 Effects

| Effect | Implementation |
|---|---|
| Neon Glow | CSS box-shadow with color-specific glow |
| Glassmorphism | `backdrop-filter: blur()` with semi-transparent borders |
| Smooth Gradients | CSS linear/radial gradients |
| Animations | Framer Motion page transitions + CSS keyframes |

### 18.4 Custom CSS Animations

| Animation | Purpose | Duration |
|---|---|---|
| `floaty` | Gentle vertical float | 6s infinite |
| `shimmer` | Loading shimmer effect | 1.6s infinite |
| `pop` | Scale-up entrance | 240ms |
| `fillRing` | SVG circle fill | 1.2s |

### 18.5 CSS Custom Properties

The design system uses CSS custom properties (defined in `styles/index.css`) mapped through Tailwind's `ft-*` prefix:

```css
--bg, --bg-soft, --surface, --surface-2, --surface-3, --surface-hover
--line, --line-soft, --line-strong
--text, --text-soft, --muted, --faint
--ember, --orange, --gold, --green, --red
--shadow-sm, --shadow, --shadow-card
--shadow-glow-ember, --shadow-glow-green, --shadow-glow-gold, --shadow-glow-red
--radius, --radius-sm, --radius-lg, --radius-xl
```

---

## 19. Contributing

### 19.1 Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run the test suite (`cd server && npm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### 19.2 Code Conventions

| Area | Convention |
|---|---|
| Module System | Server: CommonJS (`require`/`module.exports`), Client: ES Modules (`import`/`export`) |
| File Naming | camelCase for files, PascalCase for React components |
| Service Functions | Pure functions where possible, no side effects |
| Error Handling | `asyncHandler` wrapper for all async routes |
| Validation | `express-validator` for all API inputs |
| Safety | `safeMath` functions for all numeric operations |
| Dates | Always timezone-aware via `dateUtils` |

### 19.3 Adding a New Exercise to Vision Trainer

1. Create validator in `client/src/lib/mediapipe/exercises/`
2. Export configuration: `primaryAngle`, `thresholds`, `formChecks`
3. Register in `exercises/index.js`
4. Add to `exerciseType` enum in `VisionSession` model
5. Add exercise data to `exerciseLibrary.json`
6. Write tests

---

<div align="center">

## 📝 License

This project is licensed under the **MIT License**.

---

**Built with ❤️ by Anchit Gupta**

*FitTrack AI — Not just tracking your fitness. Coaching it.*

---

*Document generated: August 2026*

</div>
