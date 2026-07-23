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
import ChartContainer from "../components/ChartContainer";
import ProgressRing from "../components/ProgressRing";
import InsightCard from "../components/InsightCard";
import { IconFood, IconWeight, IconWorkout, IconVision } from "../components/Icons";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

// ── Semantic → UI mapping (frontend owns styling) ──

const MACRO_COLORS = {
  calories: { bar: "from-cyan-500 to-blue-500",    glow: "shadow-[0_0_10px_rgba(79,209,255,0.4)]",  text: "text-cyan-400" },
  protein:  { bar: "from-emerald-500 to-green-500", glow: "shadow-[0_0_10px_rgba(34,197,94,0.4)]",   text: "text-emerald-400" },
  carbs:    { bar: "from-purple-500 to-violet-500",  glow: "shadow-[0_0_10px_rgba(168,85,247,0.4)]",  text: "text-purple-400" },
  fat:      { bar: "from-orange-500 to-amber-500",   glow: "shadow-[0_0_10px_rgba(249,115,22,0.4)]",  text: "text-orange-400" },
};

const NEXT_ACTION_UI = {
  onboarding_setup:  { icon: "✨", label: "Complete your fitness profile",  buttonLabel: "Set Up Profile",       link: "/onboarding" },
  nutrition_setup:   { icon: "🍎", label: "Generate your nutrition targets", buttonLabel: "Generate Targets",     apiEndpoint: "/nutrition/recalculate" },
  plan_setup:        { icon: "🏋️", label: "Generate your workout plan",    buttonLabel: "Generate Plan",         apiEndpoint: "/plan/generate" },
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
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        <span className="text-xs text-slate-500">
          <span className={`font-bold ${c.text}`}>{consumed}</span>
          <span className="text-slate-600"> / {target} {unit}</span>
        </span>
      </div>
      <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/50">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${c.bar} ${c.glow} transition-all duration-1000 ease-out relative overflow-hidden`}
          style={{ width: mounted ? `${pct}%` : "0%" }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%)] bg-[length:0.6rem_0.6rem] opacity-40" />
        </div>
      </div>
      {remaining !== null && (
        <div className="text-[10px] text-slate-600">{Math.round(remaining)} {unit} remaining</div>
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

    // Navigation actions (onboarding)
    if (uiConfig.link) {
      navigate(uiConfig.link);
      return;
    }

    // API actions (nutrition/plan generation)
    if (uiConfig.apiEndpoint) {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");
      try {
        const { data } = await api.post(uiConfig.apiEndpoint);
        setActionSuccess(data.message || "Generated successfully!");
        // Refresh dashboard data after success
        setTimeout(() => onSetupComplete(), 1500);
      } catch (err) {
        const errData = err?.response?.data;
        // Safety errors have an errors array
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

  return (
    <motion.div
      className="glass-strong rounded-3xl p-6 border-l-4 border-neon-blue/50"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon-blue/20 text-lg">🚀</div>
        <div>
          <div className="text-sm font-bold text-white">Get Personalized</div>
          <div className="text-xs text-slate-400">Complete these steps to unlock your daily coach</div>
        </div>
      </div>

      <div className="space-y-2.5 mb-4">
        {checklist.map((item) => (
          <div key={item.key} className="flex items-center gap-3">
            <div className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
              item.done ? "bg-neon-green/20 text-neon-green" : "bg-slate-800 text-slate-500"
            }`}>
              {item.done ? "✓" : "○"}
            </div>
            <span className={`text-sm ${item.done ? "text-slate-400 line-through" : "text-white font-medium"}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Error state */}
      {actionError && (
        <div className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      {/* Success state */}
      {actionSuccess && (
        <div className="mb-3 rounded-xl border border-neon-green/30 bg-neon-green/10 px-3 py-2 text-xs text-neon-green">
          {actionSuccess}
        </div>
      )}

      {uiConfig && !actionSuccess && (
        <button
          onClick={handleAction}
          disabled={actionLoading}
          className="w-full rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-4 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowBlue disabled:opacity-50 disabled:cursor-wait"
        >
          {actionLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Generating…
            </span>
          ) : (
            <>{uiConfig.icon} {uiConfig.buttonLabel}</>
          )}
        </button>
      )}
    </motion.div>
  );
}

// ── Today's Workout Mini Card ──

function TodayWorkoutMini({ todayWorkout, onGeneratePlan }) {
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  if (!todayWorkout.planExists) {
    return (
      <div className="glass-strong rounded-3xl p-5">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Today's Workout</div>
        <div className="flex items-center gap-3 mb-3">
          <div className="text-2xl">🏋️</div>
          <div>
            <div className="text-sm font-bold text-slate-400">No plan yet</div>
            <div className="text-xs text-slate-500">Generate a workout plan to get started</div>
          </div>
        </div>
        {genError && (
          <div className="mb-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{genError}</div>
        )}
        <button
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
          disabled={generating}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition-all disabled:opacity-50"
        >
          {generating ? "Generating…" : "Generate My Plan"}
        </button>
      </div>
    );
  }

  if (todayWorkout.isRestDay) {
    return (
      <div className="glass-strong rounded-3xl p-5">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Today's Workout</div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-lg">😌</div>
          <div>
            <div className="text-sm font-bold text-white">Rest Day</div>
            <div className="text-xs text-slate-400">Recovery is part of the plan</div>
          </div>
        </div>
      </div>
    );
  }

  const w = todayWorkout.workout;
  const focusGradients = {
    full_body: "from-neon-blue/10 to-transparent",
    upper: "from-orange-500/10 to-transparent",
    lower: "from-emerald-500/10 to-transparent",
  };

  return (
    <div className="glass-strong rounded-3xl overflow-hidden">
      <div className={`bg-gradient-to-r ${focusGradients[w.focus] || focusGradients.full_body} p-5 border-b border-white/5`}>
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Today's Workout</div>
        <div className="text-lg font-extrabold text-white tracking-tight">{w.title}</div>
        <div className="text-xs text-slate-400 mt-1">{w.exercises.length} exercises</div>
      </div>
      <div className="p-4 space-y-1.5">
        {w.exercises.slice(0, 5).map((ex, idx) => (
          <div key={ex.exerciseId || idx} className="flex items-center justify-between rounded-lg px-3 py-2 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-slate-600 w-4">{idx + 1}</span>
              <span className="text-sm text-white font-medium truncate">{ex.exerciseName}</span>
              {ex.visionSupported && (
                <span className="inline-flex items-center rounded-md bg-neon-purple/20 px-1.5 py-0.5 text-[9px] font-bold text-neon-purple">👁</span>
              )}
            </div>
            <span className="text-xs text-slate-500 flex-shrink-0">{ex.sets}×{ex.reps}</span>
          </div>
        ))}
        {w.exercises.length > 5 && (
          <div className="text-center text-xs text-slate-500 pt-1">+{w.exercises.length - 5} more</div>
        )}
      </div>
      <div className="px-5 pb-4">
        <Link to="/plan" className="block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center text-xs font-bold text-white hover:bg-white/10 transition-all">
          View Full Plan →
        </Link>
      </div>
    </div>
  );
}

// ── Quick Action Button ──

function QuickAction({ to, icon: Icon, label, sublabel, gradient, ring, glow }) {
  return (
    <Link to={to} className={`group/btn relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-4 ring-1 ring-inset ${ring} transition-all hover:-translate-y-1 ${glow}`}>
      <div className="mb-3 inline-flex rounded-xl bg-white/10 p-2 group-hover/btn:scale-110 transition-transform"><Icon /></div>
      <div className="text-sm font-bold text-white">{label}</div>
      <div className="mt-1 text-xs text-slate-400">{sublabel}</div>
    </Link>
  );
}

// ── Stat Card ──

function StatCard({ label, value, sublabel, icon }) {
  return (
    <div className="glass-strong rounded-2xl p-4 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-lg flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-lg font-extrabold text-white tracking-tight truncate">{value}</div>
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</div>
        {sublabel && <div className="text-[10px] text-slate-600">{sublabel}</div>}
      </div>
    </div>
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
      borderColor: "#FB7185", backgroundColor: ({ chart: { ctx } }) => {
        const g = ctx.createLinearGradient(0, 0, 0, 200);
        g.addColorStop(0, "rgba(251,113,133,0.4)"); g.addColorStop(1, "rgba(251,113,133,0)");
        return g;
      },
      fill: true, tension: 0.45, pointRadius: 3, pointBackgroundColor: "#0B0F1A",
      pointBorderColor: "#FB7185", pointBorderWidth: 2,
    }],
  }), [weightData]);

  // Separate consumed vs burned chart — NOT presented as a balance
  const caloriesChart = useMemo(() => ({
    labels: caloriesData.map((d) => d.label),
    datasets: [
      { label: "Consumed", data: caloriesData.map((d) => d.consumed), backgroundColor: "#4FD1FF", borderRadius: 4, barPercentage: 0.6 },
      { label: "Burned (informational)", data: caloriesData.map((d) => d.burned), backgroundColor: "rgba(34,197,94,0.5)", borderRadius: 4, barPercentage: 0.6 },
    ],
  }), [caloriesData]);

  const chartOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "rgba(148,163,184,0.8)", font: { family: "Inter", weight: 600, size: 11 }, usePointStyle: true, boxWidth: 6 } },
      tooltip: { backgroundColor: "rgba(11,15,26,0.95)", titleColor: "#fff", bodyColor: "rgba(226,232,240,0.9)", borderColor: "rgba(255,255,255,0.1)", borderWidth: 1, padding: 10, cornerRadius: 10 },
    },
    scales: {
      x: { ticks: { color: "rgba(148,163,184,0.6)", font: { family: "Inter", size: 10 } }, grid: { display: false } },
      y: { ticks: { color: "rgba(148,163,184,0.6)", font: { family: "Inter", size: 10 } }, grid: { color: "rgba(255,255,255,0.04)", drawBorder: false } },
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
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          {stats?.streak > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-neon-orange/30 bg-neon-orange/10 px-3 py-1 text-xs font-bold text-neon-orange mb-3">
              <span className="text-sm">🔥</span> {stats.streak} Day Streak
            </div>
          )}
          <div className="text-3xl font-extrabold tracking-tight text-white mb-1">{greeting}, {displayName} 👋</div>
          <div className="text-base font-medium text-slate-400">
            {setup?.fullySetUp ? "Here's your daily coaching overview." : "Let's get your personalized plan set up."}
          </div>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/10">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Refresh
        </button>
      </motion.div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</div>
      )}

      {loading ? (
        <div className="mt-12 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neon-blue border-t-transparent" />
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
              <motion.div className="glass-strong rounded-3xl p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Daily Nutrition</div>
                {nutrition?.hasTarget ? (
                  <div className="space-y-4">
                    {nutrition.macros.map((m) => (
                      <MacroBar key={m.key} macroKey={m.key} label={m.label} consumed={m.consumed} target={m.target} unit={m.unit} />
                    ))}
                    <div className="mt-2 text-[10px] text-slate-600">
                      All values are estimates · Exercise calories are informational only — not added to allowance
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 py-2">
                    <div className="text-2xl">🍎</div>
                    <div>
                      <div className="text-sm font-bold text-slate-400">Nutrition targets not set</div>
                      <div className="text-xs text-slate-500">
                        {setup?.checklist?.find(c => c.key === "onboarding")?.done ? (
                          <span className="text-neon-blue">Use the setup checklist above to generate targets</span>
                        ) : (
                          <Link to="/onboarding" className="text-neon-blue hover:underline">Complete profile first →</Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Quick Actions */}
              <motion.div className="glass-strong rounded-3xl p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Quick Actions</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <QuickAction to="/food" icon={IconFood} label="Log Food" sublabel="Track meals"
                    gradient="from-cyan-900/40 to-ink-900" ring="ring-cyan-500/20" glow="hover:shadow-glowBlue" />
                  <QuickAction to="/activity" icon={IconWorkout} label="Log Workout" sublabel="Track activity"
                    gradient="from-emerald-900/40 to-ink-900" ring="ring-emerald-500/20" glow="hover:shadow-glowGreen" />
                  <QuickAction to="/weight" icon={IconWeight} label="Log Weight" sublabel="Update body mass"
                    gradient="from-rose-900/40 to-ink-900" ring="ring-rose-500/20" glow="hover:shadow-glowOrange" />
                  <QuickAction to="/vision" icon={IconVision} label="AI Trainer" sublabel="Track with camera"
                    gradient="from-purple-900/40 to-ink-900" ring="ring-purple-500/20" glow="hover:shadow-glowPurple" />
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
            <ChartContainer title="Weight progress" subtitle="Recent weigh-ins">
              <Line data={weightChart} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
            </ChartContainer>
            <ChartContainer title="Intake vs activity" subtitle="Last 7 days (burned is informational)">
              <Bar data={caloriesChart} options={chartOptions} />
            </ChartContainer>
          </motion.div>
        </>
      )}
    </div>
  );
}
