import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { PageHeader, AppCard, Button, EmptyState } from "../components/ui";
import { TodayWorkoutCard, WeekDayCard, DayAccordion } from "../components/WorkoutPlanCards";

export default function WeeklyPlan() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [week, setWeek] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayDateLocal, setTodayDateLocal] = useState("");
  const [todayScheduled, setTodayScheduled] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [selectedDayId, setSelectedDayId] = useState("");
  const [goalTarget, setGoalTarget] = useState(null);

  async function loadWeek() {
    setLoading(true);
    setError("");
    try {
      const [weekRes, goalRes] = await Promise.all([
        api.get("/plan/week"),
        api.get("/goal-target/active").catch(() => ({ data: { goalTarget: null } })),
      ]);

      const { data } = weekRes;
      setWeek(data.week);
      setPlan(data.plan);
      setTodayDateLocal(data.todayDateLocal);
      setTodayScheduled(data.todayScheduled);
      setGoalTarget(goalRes.data?.goalTarget);
      
      // Default select today if it exists, otherwise first day
      if (data.todayDateLocal && data.week?.scheduledDays?.some(d => d.scheduledDateLocal === data.todayDateLocal)) {
        setSelectedDayId(data.todayDateLocal);
      } else if (data.week?.scheduledDays?.length > 0) {
        setSelectedDayId(data.week.scheduledDays[0].scheduledDateLocal);
      }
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
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-ft-ember/20 border-t-ft-ember rounded-full animate-spin" />
          <div className="text-sm font-semibold text-ft-muted">Loading your plan...</div>
        </div>
      </div>
    );
  }

  // No active plan — show setup prompt
  if (!week || !plan) {
    return (
      <div className="max-w-[1400px] mx-auto pb-12">
        <PageHeader title="Weekly Plan" subtitle="Your personalized workout schedule" />

        {error && (
          <div className="rounded-xl border border-ft-red/20 bg-ft-red/10 px-4 py-3 text-sm text-ft-red mb-6">{error}</div>
        )}

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <AppCard>
            <AppCard.Body>
              <EmptyState
                icon="workout"
                title="No workout plan active"
                description="Complete the onboarding process to generate your personalized weekly program."
                action={
                  <div className="flex flex-col items-center gap-4 mt-2">
                    <Link to="/fitness-profile" className="text-sm font-medium text-ft-ember hover:text-ft-orange transition-colors">
                      Complete your fitness profile →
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
    <div className="max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
        <PageHeader
          title="Weekly Plan"
          subtitle={`${TEMPLATE_LABELS[plan.templateId] || plan.templateId} · Week ${week.planWeekNumber}`}
          className="mb-0"
        />
        <Button variant="secondary" size="md" loading={generating} onClick={handleGenerate} className="shrink-0 flex items-center gap-2">
           <svg className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4v6h6"/><path d="M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
           {generating ? "Regenerating..." : "Regenerate"}
        </Button>
      </div>

      {goalTarget && goalTarget.hasTimeline && (
        <div className="mb-8 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
            </div>
            <div>
              <div className="text-xs font-bold text-purple-400 uppercase tracking-wider">Goal Progress</div>
              <div className="text-sm font-medium text-ft-surface-50">{goalTarget.currentWeightKg || goalTarget.startWeightKg} kg → {goalTarget.targetWeightKg} kg</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-ft-muted uppercase tracking-wider">Estimated Timeline</div>
            <div className="text-sm font-medium text-ft-surface-50">~{goalTarget.updatedEstimatedWeeks != null ? goalTarget.updatedEstimatedWeeks : goalTarget.estimatedWeeks} weeks remaining</div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-ft-red/20 bg-ft-red/10 px-4 py-3 text-sm font-medium text-ft-red mb-6">{error}</div>
      )}

      {/* Top Section: Today Summary + Weekly Carousel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.5fr] gap-6 mb-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="h-full">
          <TodayWorkoutCard
            workout={todayScheduled}
            isRestDay={!todayScheduled}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex flex-col overflow-hidden">
          <div className="flex items-end justify-between mb-4">
             <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-faint">This Week</div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ft-green" /><span className="text-[10px] font-bold text-ft-muted uppercase tracking-wider font-mono">Completed</span></div>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ft-gold" /><span className="text-[10px] font-bold text-ft-muted uppercase tracking-wider font-mono">Scheduled</span></div>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ft-faint" /><span className="text-[10px] font-bold text-ft-muted uppercase tracking-wider font-mono">Rest</span></div>
             </div>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
            {week.scheduledDays.map((day) => (
              <div key={day.scheduledDateLocal} className="snap-start">
                <WeekDayCard
                  day={day}
                  isSelected={day.scheduledDateLocal === selectedDayId}
                  onClick={() => setSelectedDayId(day.scheduledDateLocal)}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Section: Full Plan Details Accordion */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-faint mb-5">Full Plan Details</div>
        <div className="space-y-4">
          {week.scheduledDays.map((day) => (
            <DayAccordion 
              key={day.scheduledDateLocal}
              day={day}
              isExpanded={day.scheduledDateLocal === selectedDayId}
              onToggle={() => setSelectedDayId(day.scheduledDateLocal === selectedDayId ? "" : day.scheduledDateLocal)}
              planMetadata={{
                planId: plan._id,
                planVersion: plan.version,
                planDayId: day.planDayId,
                scheduledDateLocal: day.scheduledDateLocal,
              }}
            />
          ))}
        </div>
      </motion.div>
      
      <div className="mt-8 text-center text-xs font-medium text-ft-faint">
        <span className="text-ft-gold font-bold">Note:</span> This is an estimated starting plan. Always prioritize good form over volume.
      </div>
    </div>
  );
}
