import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { TodayWorkoutCard, WeekDayCard } from "../components/WorkoutPlanCards";
import PlannedExerciseRow from "../components/WorkoutPlanCards";

export default function WeeklyPlan() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [week, setWeek] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayDateLocal, setTodayDateLocal] = useState("");
  const [todayScheduled, setTodayScheduled] = useState(null);
  const [generating, setGenerating] = useState(false);

  async function loadWeek() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/plan/week");
      setWeek(data.week);
      setPlan(data.plan);
      setTodayDateLocal(data.todayDateLocal);
      setTodayScheduled(data.todayScheduled);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load workout plan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      await api.post("/plan/generate", { forceRegenerate: true });
      await loadWeek();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to generate plan.");
    } finally {
      setGenerating(false);
    }
  }

  useEffect(() => {
    loadWeek();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-sm text-slate-500">Loading workout plan...</div>
      </div>
    );
  }

  // No active plan — show setup prompt
  if (!week || !plan) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Weekly Plan</h1>
          <p className="text-sm text-slate-400 mt-1">Your personalized workout schedule</p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <motion.div
          className="glass-strong rounded-3xl p-8 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-4xl mb-4">🏋️</div>
          <h2 className="text-xl font-extrabold text-white mb-2">No workout plan yet</h2>
          <p className="text-sm text-slate-400 mb-6 max-w-sm mx-auto">
            Generate a personalized plan based on your fitness profile, goals, and available training days.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowBlue disabled:opacity-50"
          >
            {generating ? "Generating..." : "Generate My Plan"}
          </button>
          <div className="mt-4">
            <Link to="/onboarding" className="text-xs text-slate-500 hover:text-neon-blue transition-colors">
              Update your fitness profile first →
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const TEMPLATE_LABELS = {
    beginner_2day_fullbody: "Beginner Full Body (2 days)",
    beginner_3day_fullbody: "Beginner Full Body (3 days)",
    intermediate_3day_fullbody: "Intermediate Full Body (3 days)",
    intermediate_4day_upperlower: "Intermediate Upper/Lower (4 days)",
    intermediate_5day_split: "Intermediate 5-Day Split",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Weekly Plan</h1>
          <p className="text-sm text-slate-400 mt-1">
            {TEMPLATE_LABELS[plan.templateId] || plan.templateId} · Week {week.planWeekNumber}
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10 transition-all disabled:opacity-50"
        >
          {generating ? "Regenerating..." : "Regenerate"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Today's Workout */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <TodayWorkoutCard
          workout={todayScheduled}
          isRestDay={!todayScheduled}
        />
      </motion.div>

      {/* Weekly Overview */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">This Week</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {week.scheduledDays.map((day) => (
            <WeekDayCard
              key={day.scheduledDateLocal}
              day={day}
              isToday={day.scheduledDateLocal === todayDateLocal}
            />
          ))}
        </div>
      </motion.div>

      {/* All Exercises (expandable) */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Full Plan Details</h2>
        <div className="space-y-4">
          {week.scheduledDays.map((day) => (
            <div key={day.scheduledDateLocal} className="glass-strong rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 mr-2">
                      {day.dayLabel}
                    </span>
                    <span className="text-sm font-bold text-white">{day.title}</span>
                  </div>
                  <span className="text-xs text-slate-500">{day.scheduledDateLocal}</span>
                </div>
              </div>
              <div className="p-3 space-y-1.5">
                {(day.exercises || []).map((ex, idx) => (
                  <PlannedExerciseRow key={ex._id || idx} exercise={ex} index={idx} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-amber-500/15 bg-amber-500/5 px-4 py-3 text-xs text-slate-400">
        <span className="font-bold text-amber-300">Note:</span> This is an estimated starting plan.
        Adjust sets, reps, and weights based on how you feel. Always prioritize good form over volume.
      </div>
    </div>
  );
}
