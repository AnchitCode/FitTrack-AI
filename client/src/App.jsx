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
import FitnessProfile from "./pages/FitnessProfile";

function RequireAuth({ children }) {
  const token = getToken();
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function AppShell({ children }) {
  return (
    <div className="app-shell">
      <div className="app-shell-ambient" />
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopHeader />
          <main className="flex-1 px-5 py-6 sm:px-8 sm:py-7 overflow-x-hidden">
            <div className="max-w-[1280px] mx-auto">
              {children}
            </div>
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
        path="/fitness-profile"
        element={
          <RequireAuth>
            <AppShell>
              <FitnessProfile />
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
        path="/my-plan"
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
