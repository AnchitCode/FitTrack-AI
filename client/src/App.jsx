import React from "react";
import LandingPage from "./pages/LandingPage";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import TopHeader from "./components/TopHeader";
import Sidebar from "./components/Sidebar";
import { getToken } from "./services/api";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import FoodLog from "./pages/FoodLog";
import ActivityLog from "./pages/ActivityLog";
import WeightTracker from "./pages/WeightTracker";
import Profile from "./pages/Profile";
import Insights from "./pages/Insights";
import VisionTrainer from "./pages/VisionTrainer";
import Onboarding from "./pages/Onboarding";
import WeeklyPlan from "./pages/WeeklyPlan";
import WeeklyReview from "./pages/WeeklyReview";

function RequireAuth({ children }) {
  const token = getToken();
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-ink-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <TopHeader />
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <Sidebar />
          <main className="min-h-[70vh] rounded-3xl border border-white/10 bg-white/[0.03] p-1 shadow-soft">
            <div className="min-h-[70vh] rounded-[22px] bg-ink-950/60 p-5 sm:p-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <AppShell>
              <Dashboard />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/food"
        element={
          <RequireAuth>
            <AppShell>
              <FoodLog />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/activity"
        element={
          <RequireAuth>
            <AppShell>
              <ActivityLog />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/vision"
        element={
          <RequireAuth>
            <AppShell>
              <VisionTrainer />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/weight"
        element={
          <RequireAuth>
            <AppShell>
              <WeightTracker />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <AppShell>
              <Profile />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/insights"
        element={
          <RequireAuth>
            <AppShell>
              <Insights />
            </AppShell>
          </RequireAuth>
        }
      />

      {/* Phase 3B: Onboarding — full-screen, no AppShell */}
      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />

      {/* Phase 3D: Weekly Plan */}
      <Route
        path="/plan"
        element={
          <RequireAuth>
            <AppShell>
              <WeeklyPlan />
            </AppShell>
          </RequireAuth>
        }
      />

      {/* Phase 3G: Weekly Review */}
      <Route
        path="/review"
        element={
          <RequireAuth>
            <AppShell>
              <WeeklyReview />
            </AppShell>
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
