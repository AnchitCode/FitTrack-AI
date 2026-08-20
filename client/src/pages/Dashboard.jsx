import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import { api, getUser } from "../services/api";
import { AppCard, Button } from "../components/ui";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

// ── Icons (Inline for Dashboard specifics, or imported) ──
import { IconFood, IconWeight, IconWorkout, IconVision, IconCheck } from "../components/Icons";

const IconRobot = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v4" />
    <line x1="8" y1="16" x2="8" y2="16" strokeWidth="2.5" />
    <line x1="16" y1="16" x2="16" y2="16" strokeWidth="2.5" />
  </svg>
);

const IconFire = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 2c.5 3.5-1.5 6-1.5 6C12 10 14 9 14 9c0 3.5-2.5 6.5-6 6.5S2 15.5 2 12c0-4.5 4-8 4-8 0 3 1 5 2 6 1-2 3-5 4-8z" />
  </svg>
);

const IconTarget = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

// ── Chart palette (warm charcoal theme) ──
const CHART_COLORS = {
  ember:   { solid: "rgba(255,106,57,1)", fill0: "rgba(255,106,57,0.15)", fill1: "rgba(255,106,57,0)" },
  gold:    { solid: "rgba(245,185,66,1)" },
  green:   { solid: "rgba(74,217,164,1)" },
  red:     { solid: "rgba(255,102,120,1)" },
  surface: { solid: "rgba(36,32,27,1)" }, 
};

// ── Metric Card ──
function MetricCard({ title, value, unit, subtitle, icon: Icon, iconBg, iconColor, progress, progressColor }) {
  return (
    <div className="rounded-[20px] bg-ft-surface border border-ft-line p-5 shadow-ft-card flex flex-col justify-between h-full hover:-translate-y-0.5 transition-transform duration-300">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg} ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="text-[13px] font-medium text-ft-muted">{title}</div>
      </div>
      
      <div className="mb-4">
        <div className="font-display text-3xl font-bold text-ft-text tracking-tight flex items-baseline gap-1.5">
          {value}
          {unit && <span className="text-sm font-medium text-ft-ember">{unit}</span>}
        </div>
        {subtitle && (
          <div className="text-xs text-ft-faint mt-1" dangerouslySetInnerHTML={{ __html: subtitle }} />
        )}
      </div>

      {progress !== undefined && (
        <div className="mt-auto">
          <div className="h-1 w-full bg-ft-surface-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${progressColor || 'bg-ft-ember'}`} 
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} 
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Dashboard Component ──
export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coach, setCoach] = useState(null);
  const [legacy, setLegacy] = useState(null);
  const navigate = useNavigate();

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

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // -- Data Extraction & Derivation --
  const stats = coach?.stats;
  const nutrition = coach?.nutrition;
  const todayWorkout = coach?.todayWorkout;
  const insight = coach?.insight;
  const weightData = legacy?.charts?.weightSeries || [];

  // Calories Metric
  const calMacro = nutrition?.macros?.find(m => m.key === 'calories');
  const calRemaining = calMacro && calMacro.target > 0 ? Math.max(0, calMacro.target - calMacro.consumed) : 0;
  const calProgress = calMacro && calMacro.target > 0 ? (calMacro.consumed / calMacro.target) * 100 : 0;

  // Protein Metric
  const proMacro = nutrition?.macros?.find(m => m.key === 'protein');
  const proRemaining = proMacro && proMacro.target > 0 ? Math.max(0, proMacro.target - proMacro.consumed) : 0;
  const proProgress = proMacro && proMacro.target > 0 ? (proMacro.consumed / proMacro.target) * 100 : 0;

  // Weight Metric
  const weightVal = stats?.currentWeight || "—";
  const weightTrendDiff = stats?.weightTrend?.diff || 0;
  const weightSubtitle = weightTrendDiff !== 0 
    ? `<span class="${weightTrendDiff < 0 ? 'text-ft-green' : 'text-ft-gold'}">↓ ${Math.abs(weightTrendDiff)} kg</span> vs last 30 days`
    : "vs last 30 days";

  // Workout Metric
  const exercises = todayWorkout?.workout?.exercises || [];
  const exerciseCount = todayWorkout?.isRestDay ? 0 : exercises.length;
  const exercisesCompleted = exercises.filter(e => e.status === 'completed').length;
  const workoutSubtitle = todayWorkout?.planExists ? `of ${exerciseCount} completed` : "No plan active";
  const workoutProgress = exerciseCount > 0 ? (exercisesCompleted / exerciseCount) * 100 : 0;

  // Active Calories Metric
  const ac = coach?.activeCalories;
  const acIsRestDay = ac?.isRestDay !== false;
  const acTarget = ac?.target || 0;
  const acActual = ac?.actual || 0;
  const acPct = ac?.pct || 0;
  const acRemaining = ac?.remaining || 0;

  // Goal Progress Metric
  const gt = coach?.goalTarget;
  const gtHasTimeline = gt?.hasTimeline === true;
  const GOAL_LABELS = { lose: "Lose Weight", gain: "Build Muscle", maintain: "Maintain" };
  const gtLabel = GOAL_LABELS[gt?.goalType] || gt?.fitnessGoal || "";
  const gtProgressPct = gt?.progressPct || 0;

  // Weight Chart Setup
  const weightChart = useMemo(() => ({
    labels: weightData.map((d) => d.label),
    datasets: [{
      label: "Weight", 
      data: weightData.map((d) => d.weight),
      borderColor: CHART_COLORS.ember.solid,
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const g = ctx.createLinearGradient(0, 0, 0, 200);
        g.addColorStop(0, CHART_COLORS.ember.fill0);
        g.addColorStop(1, CHART_COLORS.ember.fill1);
        return g;
      },
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: "var(--bg)",
      pointBorderColor: CHART_COLORS.ember.solid,
      pointBorderWidth: 2,
    }],
  }), [weightData]);

  const weightChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "var(--surface-2)",
        titleColor: "var(--text)",
        bodyColor: "var(--muted)",
        borderColor: "var(--line)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: "Bricolage Grotesque", size: 14, weight: 700 },
        bodyFont: { family: "IBM Plex Mono", size: 12 },
      },
    },
    scales: {
      x: {
        ticks: { color: "var(--faint)", font: { family: "Inter", size: 11 } },
        grid: { display: false }
      },
      y: {
        ticks: { color: "var(--faint)", font: { family: "Inter", size: 11 }, maxTicksLimit: 5 },
        grid: { color: "var(--line-soft)", drawBorder: false },
        border: { display: false }
      },
    },
  }), []);

  // Nutrition Doughnut Chart
  const carbMacro = nutrition?.macros?.find(m => m.key === 'carbs');
  const fatMacro = nutrition?.macros?.find(m => m.key === 'fat');

  const nutChartData = {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [{
      data: [
        proMacro?.consumed || 0,
        carbMacro?.consumed || 0,
        fatMacro?.consumed || 0,
      ],
      backgroundColor: [CHART_COLORS.green.solid, CHART_COLORS.gold.solid, CHART_COLORS.red.solid],
      borderWidth: 0,
      cutout: '85%',
      borderRadius: 4
    }]
  };
  
  // To show an empty grey ring if no data
  if (nutChartData.datasets[0].data.every(v => v === 0)) {
    nutChartData.datasets[0].data = [1];
    nutChartData.datasets[0].backgroundColor = [CHART_COLORS.surface.solid];
  }

  const nutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto pb-12">
      
      {/* 1. Hero Header */}
      <div className="relative w-full rounded-[24px] overflow-hidden mb-8 border border-ft-line bg-ft-surface min-h-[160px] flex flex-col justify-end p-8 shadow-ft-card">
        {/* Decorative Athlete Image */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img 
            src="/assets/hero-athlete.jpg" 
            alt="" 
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-full md:w-[40%] lg:w-[46%] h-full object-cover opacity-20 md:opacity-100"
            style={{
              objectPosition: "68% 42%",
              filter: "grayscale(100%) contrast(1.08) brightness(0.62)"
            }}
          />
          {/* Dark gradient overlay blending the image */}
          <div 
            className="absolute inset-0 hidden md:block" 
            style={{
              background: "linear-gradient(90deg, var(--surface) 0%, rgba(29, 26, 22, 0.96) 40%, rgba(29, 26, 22, 0.45) 70%, rgba(255, 106, 57, 0.15) 100%)"
            }}
          />
          {/* Mobile fallback overlay for text readability */}
          <div className="absolute inset-0 bg-ft-surface/80 md:hidden" />
        </div>
        
        <div className="relative z-20 w-full md:w-[60%]">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ft-text tracking-tight mb-2">
            {greeting}, {displayName} <span className="text-3xl">👋</span>
          </h1>
          <p className="text-ft-muted text-lg font-medium">Here's your daily coaching overview.</p>
        </div>
      </div>

      {loading ? (
        <div className="mt-20 flex justify-center"><div className="w-8 h-8 border-4 border-ft-ember/20 border-t-ft-ember rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* 2. Top Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 mb-5">
            <MetricCard 
              title="Calories Remaining" 
              value={calRemaining} 
              unit="kcal" 
              subtitle={`of ${calMacro?.target || 0} kcal`}
              icon={IconFire} 
              iconBg="bg-ft-ember/10" 
              iconColor="text-ft-ember"
              progress={calProgress}
              progressColor="bg-ft-ember"
            />
            <MetricCard 
              title="Protein Remaining" 
              value={proRemaining} 
              unit="g" 
              subtitle={`of ${proMacro?.target || 0} g`}
              icon={IconFood} 
              iconBg="bg-ft-green/10" 
              iconColor="text-ft-green"
              progress={proProgress}
              progressColor="bg-ft-green"
            />
            <MetricCard 
              title="Current Weight" 
              value={weightVal} 
              unit={weightVal !== "—" ? "kg" : ""} 
              subtitle={weightSubtitle}
              icon={IconWeight} 
              iconBg="bg-ft-gold/10" 
              iconColor="text-ft-gold"
            />
            <MetricCard 
              title="Today's Workouts" 
              value={exercisesCompleted} 
              subtitle={workoutSubtitle}
              icon={IconWorkout} 
              iconBg="bg-ft-ember/10" 
              iconColor="text-ft-ember"
              progress={workoutProgress}
              progressColor="bg-ft-ember"
            />
            {/* Active Calories Card */}
            <MetricCard
              title="Active Calories"
              value={acIsRestDay ? "😴" : acActual}
              unit={acIsRestDay ? "" : "kcal"}
              subtitle={
                acIsRestDay
                  ? "Rest Day · No active calorie target"
                  : `of ~${acTarget} kcal · ${acRemaining} remaining`
              }
              icon={IconFire}
              iconBg={acIsRestDay ? "bg-ft-surface-2" : "bg-ft-gold/10"}
              iconColor={acIsRestDay ? "text-ft-faint" : "text-ft-gold"}
              progress={acIsRestDay ? undefined : acPct}
              progressColor="bg-ft-gold"
            />
            {/* Goal Progress Card */}
            {gt && (
              <MetricCard
                title="Goal Progress"
                value={gtHasTimeline ? `${gt.currentWeightKg || gt.startWeightKg}` : "—"}
                unit={gtHasTimeline ? `→ ${gt.targetWeightKg} kg` : ""}
                subtitle={
                  gtHasTimeline && gt.updatedEstimatedWeeks != null
                    ? `~${gt.updatedEstimatedWeeks} weeks remaining · ${gtLabel}`
                    : gtLabel
                }
                icon={IconTarget}
                iconBg="bg-purple-500/10"
                iconColor="text-purple-400"
                progress={gtHasTimeline ? gtProgressPct : undefined}
                progressColor="bg-purple-400"
              />
            )}
          </div>

          {/* 3. Row 2: Today's Plan & Nutrition Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            
            {/* Today's Plan */}
            <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-ft-text">Today's Plan</h2>
                  {todayWorkout?.workout?.title && (
                    <span className="px-2.5 py-1 rounded-full bg-ft-surface-2 text-xs font-semibold text-ft-ember border border-ft-ember/20">
                      {todayWorkout.workout.title}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex-1 space-y-5">
                {!todayWorkout?.planExists ? (
                  <div className="text-sm text-ft-muted italic">No workout plan active for today.</div>
                ) : todayWorkout?.isRestDay ? (
                  <div className="text-sm text-ft-muted italic">Today is a scheduled rest day.</div>
                ) : (
                  todayWorkout?.workout?.exercises?.map((ex, idx) => {
                    const isCompleted = ex.status === 'completed';
                    const isUpcoming = !isCompleted; // Simplified status logic
                    
                    return (
                      <div key={idx} className="flex items-center gap-4">
                        <div className="w-6 text-xs text-ft-faint font-bold font-mono text-center shrink-0">
                          {idx + 1}
                        </div>
                        <div className="flex flex-col items-center justify-center shrink-0">
                          {isCompleted ? (
                            <div className="w-5 h-5 rounded-full bg-ft-green flex items-center justify-center shadow-[0_0_10px_rgba(74,217,164,0.3)]">
                              <svg className="w-3 h-3 text-ft-bg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-ft-ember bg-transparent shadow-[0_0_10px_rgba(255,106,57,0.3)]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex items-center justify-between gap-4">
                          <div className="truncate">
                            <div className="text-sm font-semibold text-ft-text truncate">{ex.exerciseName}</div>
                            <div className="text-xs text-ft-faint mt-0.5">{ex.sets} sets x {ex.reps} reps</div>
                          </div>
                          {isCompleted ? (
                            <span className="text-[10px] font-bold text-ft-green uppercase tracking-wider font-mono bg-ft-green/10 px-2 py-1 rounded">Completed</span>
                          ) : isUpcoming ? (
                            <Button variant="secondary" size="sm" className="px-3 py-1 text-xs border-ft-ember/30 text-ft-ember hover:bg-ft-ember/10 shrink-0" onClick={() => navigate('/activity')}>
                              Start Now
                            </Button>
                          ) : (
                            <span className="text-[10px] font-bold text-ft-faint uppercase tracking-wider font-mono bg-ft-surface-2 px-2 py-1 rounded">Upcoming</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              
              <div className="mt-6 pt-4 border-t border-ft-line flex justify-end">
                <Link to="/my-plan" className="text-sm font-medium text-ft-ember hover:text-ft-orange transition-colors flex items-center gap-1">
                  View Full Plan <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </Link>
              </div>
            </div>

            {/* Nutrition Overview */}
            <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-ft-text">Nutrition Overview</h2>
                <Link to="/food" className="text-sm font-medium text-ft-ember hover:text-ft-orange transition-colors flex items-center gap-1">
                  See Details <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </Link>
              </div>

              {nutrition?.hasTarget ? (
                <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-8 px-4">
                  
                  {/* Doughnut */}
                  <div className="relative w-48 h-48 shrink-0">
                    <Doughnut data={nutChartData} options={nutChartOptions} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <div className="font-display text-3xl font-bold text-ft-text">{calMacro?.consumed || 0}</div>
                      <div className="text-xs text-ft-faint">kcal consumed</div>
                    </div>
                  </div>

                  {/* Legend List */}
                  <div className="w-full sm:w-auto flex-1 space-y-4">
                    {/* Protein */}
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-ft-green" />
                        <span className="text-sm text-ft-muted">Protein</span>
                      </div>
                      <div className="text-sm font-semibold text-ft-text text-right">
                        {proMacro?.consumed || 0}g <span className="text-ft-faint font-normal">/ {proMacro?.target || 0}g</span>
                      </div>
                    </div>
                    {/* Carbs */}
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-ft-gold" />
                        <span className="text-sm text-ft-muted">Carbs</span>
                      </div>
                      <div className="text-sm font-semibold text-ft-text text-right">
                        {carbMacro?.consumed || 0}g <span className="text-ft-faint font-normal">/ {carbMacro?.target || 0}g</span>
                      </div>
                    </div>
                    {/* Fat */}
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-ft-red" />
                        <span className="text-sm text-ft-muted">Fat</span>
                      </div>
                      <div className="text-sm font-semibold text-ft-text text-right">
                        {fatMacro?.consumed || 0}g <span className="text-ft-faint font-normal">/ {fatMacro?.target || 0}g</span>
                      </div>
                    </div>
                    {/* Calories */}
                    <div className="flex items-center justify-between gap-6 pt-2 border-t border-ft-line">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-ft-ember" />
                        <span className="text-sm text-ft-muted">Calories</span>
                      </div>
                      <div className="text-sm font-semibold text-ft-text text-right">
                        {calMacro?.consumed || 0} <span className="text-ft-faint font-normal">/ {calMacro?.target || 0} kcal</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-sm text-ft-muted">Nutrition targets not set.</div>
                </div>
              )}
            </div>

          </div>

          {/* 4. Row 3: Weight Trend & AI Coach Insight */}
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-5 mb-5">
            
            {/* Weight Trend */}
            <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card flex flex-col h-full">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-ft-text">Weight Trend</h2>
                <div className="flex items-center gap-1.5 p-1 rounded-lg bg-ft-surface-2 border border-ft-line">
                  <button className="px-3 py-1 rounded-md text-xs font-semibold text-ft-muted hover:text-ft-text transition-colors">7D</button>
                  <button className="px-3 py-1 rounded-md text-xs font-semibold text-ft-ember bg-ft-surface border border-ft-ember/20 shadow-sm">30D</button>
                  <button className="px-3 py-1 rounded-md text-xs font-semibold text-ft-muted hover:text-ft-text transition-colors">90D</button>
                </div>
              </div>
              
              <div className="flex items-baseline gap-3 mb-6">
                <div className="font-display text-3xl font-bold text-ft-text">{weightVal} <span className="text-sm font-medium text-ft-faint">kg</span></div>
                {weightTrendDiff !== 0 && (
                  <div className={`text-sm font-medium ${weightTrendDiff < 0 ? 'text-ft-green' : 'text-ft-gold'}`}>
                    {weightTrendDiff < 0 ? '↓' : '↑'} {Math.abs(weightTrendDiff)} kg <span className="text-ft-faint">vs last 30 days</span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-[160px] relative w-full">
                {weightData.length > 0 ? (
                  <Line data={weightChart} options={weightChartOptions} />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-sm text-ft-faint">No weight data logged recently.</div>
                )}
              </div>
            </div>

            {/* AI Coach Insight */}
            <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card flex flex-col h-full relative overflow-hidden group">
              {/* Subtle hover glow effect */}
              <div className="absolute -inset-px bg-gradient-to-br from-ft-ember/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[20px] pointer-events-none" />
              
              <div className="flex items-center justify-between mb-5 relative z-10">
                <h2 className="text-lg font-bold text-ft-text">AI Coach Insight</h2>
                <div className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-ft-ember bg-ft-ember/10 border border-ft-ember/20">NEW</div>
              </div>

              <div className="flex-1 flex flex-col relative z-10">
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-ft-surface-2 border border-ft-line flex items-center justify-center shrink-0 shadow-sm">
                    <IconRobot className="w-6 h-6 text-ft-muted" />
                  </div>
                  <div className="text-[15px] leading-relaxed text-ft-muted">
                    {insight?.message || "Great job staying consistent! Log more data to receive personalized insights."}
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-ft-line/50">
                  <Link to="/insights" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-ft-ember/30 text-sm font-semibold text-ft-ember hover:bg-ft-ember/10 transition-colors">
                    View Full Insights <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </Link>
                </div>
              </div>
            </div>

          </div>

          {/* 5. Row 4: Recent Activity */}
          <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-ft-text">Recent Activity</h2>
              <Link to="/activity" className="text-sm font-medium text-ft-ember hover:text-ft-orange transition-colors flex items-center gap-1">
                View All <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>

            {/* As we don't have a direct recent activity endpoint in this payload, 
                we render the structure but with an empty state to avoid faking data. */}
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center border-t border-ft-line border-dashed">
              <div className="w-12 h-12 rounded-xl bg-ft-surface-2 border border-ft-line flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-ft-faint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div className="text-sm font-bold text-ft-text mb-1">No recent activity</div>
              <div className="text-xs text-ft-muted max-w-sm mx-auto">Activities will appear here once you log a workout, meal, or weight check-in.</div>
            </div>
          </div>

        </>
      )}
    </div>
  );
}
