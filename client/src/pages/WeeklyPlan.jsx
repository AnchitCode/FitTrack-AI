import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { PageHeader, AppCard, Button, EmptyState, StatusBadge } from "../components/ui";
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
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-ft-ember/30 border-t-ft-ember animate-spin" />
          <div className="font-mono text-xs text-ft-faint">Loading workout plan...</div>
        </div>
      </div>
    );
  }

  // No active plan — show setup prompt
  if (!week || !plan) {
    return (
      <div className="space-y-6">
        <PageHeader title="Weekly Plan" subtitle="Your personalized workout schedule" />

        {error && (
          <div className="rounded-ft-sm border border-ft-red/20 bg-ft-red/10 px-4 py-3 text-sm text-ft-red">{error}</div>
        )}

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <AppCard>
            <AppCard.Body>
              <EmptyState
                icon="workout"
                title="No workout plan yet"
                description="Generate a personalized plan based on your fitness profile, goals, and available training days."
                action={
                  <div className="flex flex-col items-center gap-3">
                    <Button variant="primary" loading={generating} onClick={handleGenerate}>
                      Generate My Plan
                    </Button>
                    <Link to="/fitness-profile" className="text-xs text-ft-faint hover:text-ft-ember transition-colors">
                      Update your fitness profile first →
                    </Link>
                  </div>
                }
              />
            </AppCard.Body>
          </AppCard>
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
      <PageHeader
        title="Weekly Plan"
        subtitle={`${TEMPLATE_LABELS[plan.templateId] || plan.templateId} · Week ${week.planWeekNumber}`}
        action={
          <Button variant="secondary" size="sm" loading={generating} onClick={handleGenerate}>
            {generating ? "Regenerating..." : "Regenerate"}
          </Button>
        }
      />

      {error && (
        <div className="rounded-ft-sm border border-ft-red/20 bg-ft-red/10 px-4 py-3 text-sm text-ft-red">{error}</div>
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
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-3">This Week</div>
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
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-3">Full Plan Details</div>
        <div className="space-y-4">
          {week.scheduledDays.map((day) => (
            <AppCard key={day.scheduledDateLocal}>
              <div className="px-5 py-3 border-b border-ft-line">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">
                      {day.dayLabel}
                    </span>
                    <span className="font-display text-sm font-bold text-ft-text">{day.title}</span>
                  </div>
                  <span className="font-mono text-[11px] text-ft-faint">{day.scheduledDateLocal}</span>
                </div>
              </div>
              <div className="p-3 space-y-1.5">
                {(day.exercises || []).map((ex, idx) => (
                  <PlannedExerciseRow key={ex._id || idx} exercise={ex} index={idx} />
                ))}
              </div>
            </AppCard>
          ))}
        </div>
      </motion.div>

      {/* Disclaimer */}
      <AppCard variant="warning">
        <AppCard.Body className="py-3">
          <div className="text-xs text-ft-muted">
            <span className="font-bold text-ft-gold">Note:</span> This is an estimated starting plan.
            Adjust sets, reps, and weights based on how you feel. Always prioritize good form over volume.
          </div>
        </AppCard.Body>
      </AppCard>
    </div>
  );
}
