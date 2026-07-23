<div align="center">

# 🏋️ FitTrack AI

### Your Intelligent Fitness Companion

**Track workouts · Log nutrition · Monitor weight · Train with AI Vision**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose_AI-4285F4?logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

*A full-stack fitness tracking web application that combines traditional fitness logging with an AI-powered computer vision workout trainer. Real-time pose detection, automatic rep counting, and live form feedback — all running locally in your browser.*

</div>

---

## ✨ Features

### 📊 Smart Dashboard
- Personalized greeting with live workout streak tracking
- Four real-time metric cards (calories consumed, burned, weight, weekly workouts)
- Interactive charts — weight progress, calories consumed vs burned, workout consistency
- AI-generated behavioral insights from your logged data
- Quick-action shortcuts to all features

### 🍎 Nutrition Tracking
- **Smart food search** with autocomplete from a curated database of 60+ foods
- Automatic calorie & macronutrient calculation from quantity in grams
- Daily meal timeline with running calorie total
- Historical food log with configurable date range

### 🏃 Workout Logging
- **Smart exercise search** with category filtering (cardio, strength, sports, mobility)
- Auto-calculates calories burned using the **MET formula**: `MET × weight × duration × 0.0175`
- Pulls latest body weight for accurate calorie computation
- 30+ exercises with pre-configured MET values
- Daily workout timeline and weekly activity charts

### ⚖️ Weight Tracking
- Log weight entries with historical trend visualization
- Linear regression-based trend analysis (stable / increasing / decreasing)
- Monthly weight change tracking with milestone detection
- Goal progress indicators

### 🤖 AI Vision Trainer
> The flagship feature — an AI personal trainer that watches your form through your webcam.

- **Real-time pose detection** using Google's MediaPipe PoseLandmarker (33 body landmarks)
- **4 supported exercises**: Squats, Push-ups, Bicep Curls, Lunges
- **Automatic rep counting** via a finite state machine tracking joint angle thresholds
- **Live form evaluation** with exercise-specific biomechanical rules:
  - Squat: Chest angle, knee cave detection
  - Push-up: Body alignment, hip sag vs pike detection
  - Bicep Curl: Upper arm stability, body sway detection
  - Lunge: Torso uprightness, knee-past-toes detection
- **Skeleton overlay** on the camera feed — color-coded green (good form) / red (bad form)
- **Voice coaching** via Web Speech API — rep announcements, form cues, milestone celebrations
- **Auto-saves** results to the server as both a VisionSession and an ActivityLog entry
- **100% client-side AI** — no video data ever leaves your browser

### 🧠 Intelligent Insights
- Workout consistency analysis (days exercised, session frequency)
- Calorie balance tracking (daily & weekly surplus/deficit)
- Weight trend analysis via linear regression
- AI Vision-specific insights:
  - Form accuracy trends (week-over-week)
  - Per-exercise breakdown with rep & accuracy stats
  - Personal best tracking
  - AI vs manual workout split
  - Weakest form area identification
  - Per-exercise form improvement over time

### 👤 User Profile
- Account management with fitness stats overview
- Workout streak & total session tracking
- Weight progress summary
- Session security management

---

## 🛠️ Tech Stack

<table>
<tr><td><b>Layer</b></td><td><b>Technology</b></td></tr>
<tr><td>Frontend</td><td>React 18 · Vite 5 · TailwindCSS 3 · Framer Motion</td></tr>
<tr><td>Charts</td><td>Chart.js · react-chartjs-2</td></tr>
<tr><td>AI / Vision</td><td>MediaPipe PoseLandmarker · Web Speech API</td></tr>
<tr><td>Backend</td><td>Node.js · Express 4</td></tr>
<tr><td>Database</td><td>MongoDB · Mongoose 8</td></tr>
<tr><td>Auth</td><td>JWT · bcryptjs</td></tr>
<tr><td>Validation</td><td>express-validator</td></tr>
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

---

## 📁 Project Structure

```
fittrack-ai/
├── package.json                 # Monorepo root (concurrently)
├── setup.sh / setup.bat         # One-command setup scripts
│
├── server/                      # Express Backend
│   ├── server.js                # Entry point
│   ├── config/db.js             # MongoDB connection
│   ├── middleware/               # Auth (JWT) + async error handler
│   ├── models/                  # 7 Mongoose schemas
│   ├── controllers/             # Business logic (7 controllers)
│   ├── routes/                  # API route definitions
│   ├── scripts/seed.js          # Database seeder
│   └── data/                    # foods.json + exercises.json
│
├── client/                      # React Frontend
│   ├── src/
│   │   ├── App.jsx              # Router + App Shell
│   │   ├── pages/               # 9 page components
│   │   ├── components/          # 36+ reusable UI components
│   │   ├── services/api.js      # Axios + auth helpers
│   │   ├── styles/              # Global CSS + Tailwind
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
┌──────────────────────────────────────────────────────────┐
│                    React + Vite (Port 3000)               │
│                                                          │
│  Pages ──── Components ──── Services ──── MediaPipe AI   │
│  (9)         (36+)          (Axios)       (Client-side)  │
│                                │                         │
│                    Vite Proxy  │  /api → :5200            │
└────────────────────────────────┼─────────────────────────┘
                                 │
┌────────────────────────────────┼─────────────────────────┐
│                    Express (Port 5200)                    │
│                                │                         │
│  Auth Middleware ── Routes ── Controllers ── Insight      │
│  (JWT)              (6)        (7)           Engine       │
│                                │                         │
│                        Mongoose│ODM                      │
│                                ▼                         │
│                           MongoDB                        │
│           (users, foods, exercises, logs, sessions)       │
└──────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **Client-side AI** — All pose detection runs in-browser via MediaPipe WASM/GPU. No video data ever leaves the client.
- **Vision → Activity Bridge** — Each AI workout auto-creates an `ActivityLog` entry, unifying manual and AI-tracked data.
- **Vite Dev Proxy** — `/api` requests proxy to Express, avoiding CORS in development.
- **Pure Insight Engine** — Vision insight generation is a pure function module, separated from Express for testability.

---

## 🔌 API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Group | Endpoints | Description |
|---|---|---|
| **Auth** | `POST /register` · `POST /login` · `GET /me` | User registration, login, profile |
| **Food** | `POST /add` · `GET /search` · `GET /today` · `GET /history` | Food logging + database search |
| **Activity** | `POST /add` · `GET /search` · `GET /today` · `GET /history` | Workout logging + exercise search |
| **Weight** | `POST /update` · `GET /history` | Body weight tracking |
| **Insights** | `GET /summary` | Dashboard data (cards, charts, insights) |
| **Vision** | `POST /session` · `GET /history` · `GET /stats` · `GET /insights` | AI workout sessions |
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
1. User selects exercise (Squat / Push-up / Bicep Curl / Lunge)
2. Browser requests camera access
3. MediaPipe PoseLandmarker model loads (~3 MB from CDN)
4. 3-2-1 countdown starts

5. Detection loop runs at ~60 FPS:
   ├── Detect 33 body landmarks via MediaPipe
   ├── Compute primary joint angles (3D dot product)
   ├── Check exercise-specific form rules
   ├── Update rep counter FSM (angle threshold crossings)
   ├── Trigger voice announcements (every 5th rep, form cues, milestones)
   ├── Draw skeleton overlay on canvas (green = good form, red = bad form)
   └── Calculate calories (reps × caloriesPerRep × weight/70)

6. User stops workout
7. Session summary displayed with stats
8. Results auto-saved to server (VisionSession + ActivityLog)
```

**Supported Exercises:**

| Exercise | Primary Joint | Down / Up Thresholds | Form Checks |
|---|---|---|---|
| Squats 🦵 | Knee (hip→knee→ankle) | ≤100° / ≥155° | Chest angle, knee cave |
| Push-ups 💪 | Elbow (shoulder→elbow→wrist) | ≤90° / ≥155° | Body alignment, hip sag/pike |
| Bicep Curls 💪 | Elbow (shoulder→elbow→wrist) | ≥155° / ≤50° (inverted) | Upper arm stability, body sway |
| Lunges 🏃 | Knee (hip→knee→ankle, auto-detect front leg) | ≤105° / ≥150° | Torso lean, knee past toes |

---

## 📄 Documentation

Full technical documentation is available at:

📖 **[documentation/FitTrackAI_Documentation.md](documentation/FitTrackAI_Documentation.md)**

Covers: architecture diagrams, all data models, every API endpoint with examples, the complete AI vision pipeline, design system tokens, and development phase history.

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

*FitTrack AI — Where fitness meets artificial intelligence.*

</div>
