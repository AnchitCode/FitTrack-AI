import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { api, getUser } from "../services/api";
import { AppCard, PageHeader, Button, StatValue, EmptyState } from "../components/ui";
import ProgressRing from "../components/ProgressRing";
import InsightCard from "../components/InsightCard";
import { IconFood, IconWeight, IconWorkout, IconVision, IconCheck } from "../components/Icons";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

// ── Chart palette (accessible, distinguishable) ──

const CHART_COLORS = {
  ember:   { solid: "#ff6a39", fill0: "rgba(255,106,57,0.35)", fill1: "rgba(255,106,57,0)" },
  gold:    { solid: "#f5a623", fill0: "rgba(245,166,35,0.35)", fill1: "rgba(245,166,35,0)" },
  green:   { solid: "#38e0a3", fill0: "rgba(56,224,163,0.30)", fill1: "rgba(56,224,163,0)" },
  red:     { solid: "#ff6577", fill0: "rgba(255,101,119,0.30)", fill1: "rgba(255,101,119,0)" },
  muted:   { solid: "#aaa397" },
};

// ── Semantic → UI mapping (frontend owns styling) ──

const MACRO_COLORS = {
  calories: { bar: "bg-ft-ember",  text: "text-ft-ember" },
  protein:  { bar: "bg-ft-gold",   text: "text-ft-gold" },
  carbs:    { bar: "bg-ft-green",  text: "text-ft-green" },
  fat:      { bar: "bg-ft-red",    text: "text-ft-red" },
};

const NEXT_ACTION_UI = {
  onboarding_setup:  { icon: IconCheck, label: "Complete your fitness profile",  buttonLabel: "Set Up Profile",       link: "/onboarding" },
  nutrition_setup:   { icon: IconFood,  label: "Generate your nutrition targets", buttonLabel: "Generate Targets",     apiEndpoint: "/nutrition/recalculate" },
  plan_setup:        { icon: IconWorkout, label: "Generate your workout plan",    buttonLabel: "Generate Plan",         apiEndpoint: "/plan/generate" },
};

// ── Macro Progress Bar ──

function MacroBar({ macroKey, label, consumed, target, unit }) {
  const pct = target > 0 ? Math.min(100, (consumed / target) * 100) : 0;
  const remaining = target > 0 ? Math.max(0, target - consumed) : null;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const c = MACRO_COLORS[macroKey] || MACRO_COLORS.calories;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">{label}</span>
        <span className="font-mono text-[11px] text-ft-muted">
          <span className={`font-bold ${c.text}`}>{consumed}</span>
          <span className="text-ft-faint"> / {target} {unit}</span>
        </span>
      </div>
      <div className="h-2 w-full bg-ft-surface-2 rounded-full overflow-hidden border border-ft-line">
        <div
          className={`h-full rounded-full ${c.bar} transition-all duration-1000 ease-out`}
          style={{ width: mounted ? `${pct}%` : "0%" }}
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${consumed} of ${target} ${unit}`}
        />
      </div>
      {remaining !== null && (
        <div className="text-[10px] text-ft-faint">{Math.round(remaining)} {unit} remaining</div>
      )}
    </div>
  );
}

// ── Setup Checklist with inline API actions ──

function SetupChecklist({ checklist, nextAction, onSetupComplete }) {
  const navigate = useNavigate();
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const uiConfig = nextAction ? NEXT_ACTION_UI[nextAction.type] : null;

  const handleAction = useCallback(async () => {
    if (!uiConfig) return;
    if (uiConfig.link) { navigate(uiConfig.link); return; }
    if (uiConfig.apiEndpoint) {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");
      try {
        const { data } = await api.post(uiConfig.apiEndpoint);
        setActionSuccess(data.message || "Generated successfully!");
        setTimeout(() => onSetupComplete(), 1500);
      } catch (err) {
        const errData = err?.response?.data;
        if (errData?.errors?.length > 0) {
          setActionError(errData.errors.join(" "));
        } else {
          setActionError(errData?.message || "Generation failed. Please try again.");
        }
      } finally {
        setActionLoading(false);
      }
    }
  }, [uiConfig, navigate, onSetupComplete]);

  const ActionIcon = uiConfig?.icon || IconCheck;

  return (
    <AppCard variant="warning">
      <AppCard.Body>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-ft-sm bg-ft-gold/10 border border-ft-gold/20 flex-shrink-0">
            <ActionIcon className="w-5 h-5 text-ft-gold" />
          </div>
          <div>
            <div className="text-sm font-bold text-ft-text">Get Personalized</div>
            <div className="text-xs text-ft-muted">Complete these steps to unlock your daily coach</div>
          </div>
        </div>

        <div className="space-y-2.5 mb-4">
          {checklist.map((item) => (
            <div key={item.key} className="flex items-center gap-3">
              <div className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                item.done ? "bg-ft-green/15 text-ft-green" : "bg-ft-surface-2 text-ft-faint"
              }`}>
                {item.done ? "✓" : "○"}
              </div>
              <span className={`text-sm ${item.done ? "text-ft-muted line-through" : "text-ft-text font-medium"}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {actionError && (
          <div className="mb-3 rounded-ft-sm border border-ft-red/20 bg-ft-red/10 px-3 py-2 text-xs text-ft-red">{actionError}</div>
        )}
        {actionSuccess && (
          <div className="mb-3 rounded-ft-sm border border-ft-green/20 bg-ft-green/10 px-3 py-2 text-xs text-ft-green">{actionSuccess}</div>
        )}

        {uiConfig && !actionSuccess && (
          <Button variant="primary" size="md" loading={actionLoading} onClick={handleAction} className="w-full">
            {uiConfig.buttonLabel}
          </Button>
        )}
      </AppCard.Body>
    </AppCard>
  );
}

// ── Today's Workout Mini Card ──

function TodayWorkoutMini({ todayWorkout, onGeneratePlan }) {
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  if (!todayWorkout.planExists) {
    return (
      <AppCard>
        <AppCard.Body>
          <EmptyState
            icon="workout"
            title="No plan yet"
            description="Generate a workout plan to get started"
            action={
              <>
                {genError && (
                  <div className="mb-2 rounded-ft-sm border border-ft-red/20 bg-ft-red/10 px-3 py-2 text-xs text-ft-red">{genError}</div>
                )}
                <Button
                  variant="primary"
                  loading={generating}
                  onClick={async () => {
                    setGenerating(true);
                    setGenError("");
                    try {
                      await api.post("/plan/generate", { forceRegenerate: true });
                      onGeneratePlan();
                    } catch (err) {
                      setGenError(err?.response?.data?.message || "Failed to generate plan.");
                    } finally {
                      setGenerating(false);
                    }
                  }}
                >
                  Generate Plan
                </Button>
              </>
            }
          />
        </AppCard.Body>
      </AppCard>
    );
  }

  if (todayWorkout.isRestDay) {
    return (
      <AppCard>
        <AppCard.Body>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">Today's Workout</div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-ft-sm bg-ft-surface-2 border border-ft-line flex items-center justify-center">
              <IconWorkout className="w-5 h-5 text-ft-faint" />
            </div>
            <div>
              <div className="text-sm font-bold text-ft-text">Rest Day</div>
              <div className="text-xs text-ft-muted">Recovery is part of the plan</div>
            </div>
          </div>
        </AppCard.Body>
      </AppCard>
    );
  }

  const w = todayWorkout.workout;

  return (
    <AppCard>
      <div className="p-5 border-b border-ft-line">
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">Today's Workout</div>
        </div>
        <div className="font-display text-lg font-bold text-ft-text tracking-tight">{w.title}</div>
        <div className="font-mono text-xs text-ft-faint mt-0.5">{w.exercises.length} exercises</div>
      </div>
      <div className="p-4 space-y-1">
        {w.exercises.slice(0, 5).map((ex, idx) => (
          <div key={ex.exerciseId || idx} className="flex items-center justify-between rounded-ft-sm px-3 py-2 bg-ft-surface-2/50 hover:bg-ft-surface-2 transition-colors">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-ft-faint w-4">{idx + 1}</span>
              <span className="text-sm text-ft-text font-medium truncate">{ex.exerciseName}</span>
              {ex.visionSupported && (
                <span className="inline-flex items-center rounded-md bg-ft-ember/15 px-1.5 py-0.5 text-[9px] font-bold text-ft-ember font-mono">AI</span>
              )}
            </div>
            <span className="font-mono text-xs text-ft-faint flex-shrink-0">{ex.sets}×{ex.reps}</span>
          </div>
        ))}
        {w.exercises.length > 5 && (
          <div className="text-center text-xs text-ft-faint pt-1">+{w.exercises.length - 5} more</div>
        )}
      </div>
      <AppCard.Footer>
        <Link to="/plan" className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-ft-ember hover:text-ft-gold transition-colors py-0.5">
          View Full Plan
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
        </Link>
      </AppCard.Footer>
    </AppCard>
  );
}

// ── Quick Action Button ──

function QuickAction({ to, icon: Icon, label, sublabel }) {
  return (
    <Link to={to} className="group relative overflow-hidden rounded-ft-sm bg-ft-surface-2 border border-ft-line p-4 transition-all hover:-translate-y-0.5 hover:border-ft-ember/20 hover:shadow-ft-glow-ember">
      <div className="mb-3 inline-flex rounded-ft-sm bg-ft-ember/10 border border-ft-ember/20 p-2 text-ft-ember group-hover:scale-105 transition-transform">
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-sm font-semibold text-ft-text">{label}</div>
      <div className="mt-0.5 text-[11px] text-ft-faint">{sublabel}</div>
    </Link>
  );
}

// ── Stat Card ──

function StatCard({ label, value, sublabel, icon }) {
  return (
    <AppCard>
      <AppCard.Body className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-ft-sm bg-ft-surface-2 border border-ft-line text-lg flex-shrink-0">{icon}</div>
        <div className="min-w-0">
          <div className="font-display text-lg font-bold text-ft-text tracking-tight truncate">{value}</div>
          <div className="font-mono text-[10px] font-semibold text-ft-faint uppercase tracking-wider">{label}</div>
          {sublabel && <div className="text-[10px] text-ft-faint">{sublabel}</div>}
        </div>
      </AppCard.Body>
    </AppCard>
  );
}

// ── Chart Container ──

function DashboardChart({ title, subtitle, children }) {
  return (
    <AppCard>
      <AppCard.Body>
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="font-display text-sm font-bold text-ft-text">{title}</div>
            {subtitle && <div className="font-mono text-[10px] text-ft-faint mt-0.5">{subtitle}</div>}
          </div>
        </div>
        <div className="relative h-[200px] w-full">{children}</div>
      </AppCard.Body>
    </AppCard>
  );
}

// ────────────────────────────────────────────────
// Main Dashboard
// ────────────────────────────────────────────────

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coach, setCoach] = useState(null);
  const [legacy, setLegacy] = useState(null);

  const user = getUser();
  const displayName = user?.name || "there";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [coachRes, legacyRes] = await Promise.all([
        api.get("/coach/today"),
        api.get("/insights/summary").catch(() => ({ data: null })),
      ]);
      setCoach(coachRes.data);
      setLegacy(legacyRes.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Chart data from legacy endpoint
  const charts = legacy?.charts;
  const weightData = useMemo(() => charts?.weightSeries || [], [charts]);
  const caloriesData = useMemo(() => charts?.caloriesSeries || [], [charts]);

  const weightChart = useMemo(() => ({
    labels: weightData.map((d) => d.label),
    datasets: [{
      label: "Weight", data: weightData.map((d) => d.weight),
      borderColor: CHART_COLORS.ember.solid,
      backgroundColor: ({ chart: { ctx } }) => {
        const g = ctx.createLinearGradient(0, 0, 0, 200);
        g.addColorStop(0, CHART_COLORS.ember.fill0);
        g.addColorStop(1, CHART_COLORS.ember.fill1);
        return g;
      },
      fill: true, tension: 0.45, pointRadius: 3,
      pointBackgroundColor: "var(--bg)",
      pointBorderColor: CHART_COLORS.ember.solid, pointBorderWidth: 2,
    }],
  }), [weightData]);

  const caloriesChart = useMemo(() => ({
    labels: caloriesData.map((d) => d.label),
    datasets: [
      { label: "Consumed", data: caloriesData.map((d) => d.consumed), backgroundColor: CHART_COLORS.ember.solid, borderRadius: 4, barPercentage: 0.6 },
      { label: "Burned (informational)", data: caloriesData.map((d) => d.burned), backgroundColor: CHART_COLORS.green.solid, borderRadius: 4, barPercentage: 0.6 },
    ],
  }), [caloriesData]);

  const chartOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "var(--muted)", font: { family: "IBM Plex Mono", weight: 500, size: 10 }, usePointStyle: true, boxWidth: 6 } },
      tooltip: { backgroundColor: "var(--surface)", titleColor: "var(--text)", bodyColor: "var(--muted)", borderColor: "var(--line)", borderWidth: 1, padding: 10, cornerRadius: 8, titleFont: { family: "Inter" }, bodyFont: { family: "IBM Plex Mono", size: 12 } },
    },
    scales: {
      x: { ticks: { color: "var(--faint)", font: { family: "IBM Plex Mono", size: 10 } }, grid: { display: false } },
      y: { ticks: { color: "var(--faint)", font: { family: "IBM Plex Mono", size: 10 } }, grid: { color: "var(--line-soft)", drawBorder: false } },
    },
  }), []);

  const setup = coach?.setup;
  const todayWorkout = coach?.todayWorkout;
  const nutrition = coach?.nutrition;
  const weekAdherence = coach?.weekAdherence;
  const stats = coach?.stats;
  const insight = coach?.insight;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <PageHeader
          greeting={`${greeting}, ${displayName} 👋`}
          subtitle={setup?.fullySetUp ? "Here's your daily coaching overview." : "Let's get your personalized plan set up."}
          action={
            <div className="flex items-center gap-3">
              {stats?.streak > 0 && (
                <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-ft-ember/20 bg-ft-ember/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-ft-ember">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                  {stats.streak} day streak
                </div>
              )}
              <Button variant="secondary" size="sm" onClick={load}>
                Refresh
              </Button>
            </div>
          }
        />
      </motion.div>

      {error && (
        <div className="mt-4 rounded-ft-sm border border-ft-red/20 bg-ft-red/10 px-3 py-2 text-sm text-ft-red">{error}</div>
      )}

      {loading ? (
        <div className="mt-12 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-ft-ember border-t-transparent" />
        </div>
      ) : (
        <>
          {/* Setup Checklist (shown only when incomplete) */}
          {!setup?.fullySetUp && (
            <motion.div className="mt-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <SetupChecklist
                checklist={setup?.checklist || []}
                nextAction={setup?.nextAction}
                onSetupComplete={load}
              />
            </motion.div>
          )}

          {/* Main 2-column grid */}
          <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-5">

            {/* LEFT: Workout + Nutrition + Quick Actions */}
            <div className="xl:col-span-7 space-y-5">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                <TodayWorkoutMini
                  todayWorkout={todayWorkout || { planExists: false, isRestDay: true }}
                  onGeneratePlan={load}
                />
              </motion.div>

              {/* Nutrition — intake vs target (NOT vs burned) */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <AppCard>
                  <AppCard.Body>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-4">Daily Nutrition</div>
                    {nutrition?.hasTarget ? (
                      <div className="space-y-4">
                        {nutrition.macros.map((m) => (
                          <MacroBar key={m.key} macroKey={m.key} label={m.label} consumed={m.consumed} target={m.target} unit={m.unit} />
                        ))}
                        <div className="mt-2 text-[10px] text-ft-faint">
                          All values are estimates · Exercise calories are informational only — not added to allowance
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-10 h-10 rounded-ft-sm bg-ft-surface-2 border border-ft-line flex items-center justify-center">
                          <IconFood className="w-5 h-5 text-ft-faint" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-ft-muted">Nutrition targets not set</div>
                          <div className="text-xs text-ft-faint">
                            {setup?.checklist?.find(c => c.key === "onboarding")?.done ? (
                              <span className="text-ft-ember">Use the setup checklist above to generate targets</span>
                            ) : (
                              <Link to="/onboarding" className="text-ft-ember hover:underline">Complete profile first →</Link>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </AppCard.Body>
                </AppCard>
              </motion.div>

              {/* Quick Actions */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-3">Quick Actions</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <QuickAction to="/food" icon={IconFood} label="Log Food" sublabel="Track meals" />
                  <QuickAction to="/activity" icon={IconWorkout} label="Log Workout" sublabel="Track activity" />
                  <QuickAction to="/weight" icon={IconWeight} label="Log Weight" sublabel="Update body mass" />
                  <QuickAction to="/vision" icon={IconVision} label="AI Trainer" sublabel="Camera coaching" />
                </div>
              </motion.div>
            </div>

            {/* RIGHT: Stats + Adherence + Insight */}
            <div className="xl:col-span-5 space-y-5">
              <motion.div className="grid grid-cols-2 gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                <StatCard icon="⚡" label="Burned Today" value={`${stats?.caloriesBurnedToday ?? 0} kcal`} sublabel="Informational only" />
                <StatCard icon="⚖️" label="Weight" value={stats?.currentWeight ? `${stats.currentWeight} kg` : "—"}
                  sublabel={stats?.weightTrend ? `${stats.weightTrend.diff > 0 ? "+" : ""}${stats.weightTrend.diff} kg trend` : "No trend"} />
                <StatCard icon="📅" label="This Week" value={`${stats?.weekSessions ?? 0} sessions`} sublabel={`${stats?.weekDistinctDays ?? 0} active days`} />
                <StatCard icon="🤖" label="AI Workouts" value={stats?.aiWorkoutsThisWeek ?? 0}
                  sublabel={stats?.avgFormAccuracy > 0 ? `${stats.avgFormAccuracy}% avg form` : "This week"} />
              </motion.div>

              {/* Weekly Adherence — from plan progress only */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <ProgressRing
                  value={weekAdherence?.pct ?? 0}
                  label="Plan Adherence"
                  sublabel={weekAdherence?.planned > 0
                    ? `${weekAdherence.completed}/${weekAdherence.planned} planned workouts completed`
                    : "No plan active"}
                  tone="emerald"
                />
              </motion.div>

              {insight && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                  <InsightCard type={insight.type} title={insight.title} message={insight.message} />
                </motion.div>
              )}
            </div>
          </div>

          {/* Charts */}
          <motion.div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-5" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <DashboardChart title="Weight Progress" subtitle="Recent weigh-ins">
              <Line data={weightChart} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
            </DashboardChart>
            <DashboardChart title="Intake vs Activity" subtitle="Last 7 days (burned is informational)">
              <Bar data={caloriesChart} options={chartOptions} />
            </DashboardChart>
          </motion.div>
        </>
      )}
    </div>
  );
}
