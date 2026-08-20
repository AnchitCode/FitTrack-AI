import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { motion } from "framer-motion";
import WorkoutPerformanceOverview from "../components/WorkoutPerformanceOverview";
import SmartExerciseSearch from "../components/SmartExerciseSearch";
import WorkoutBuilderCard from "../components/WorkoutBuilderCard";
import WorkoutTimeline from "../components/WorkoutTimeline";
import WeeklyActivityChart from "../components/WeeklyActivityChart";
import InsightCard from "../components/InsightCard";
import WorkoutStreakCard from "../components/WorkoutStreakCard";
import VisionStatsCard from "../components/VisionStatsCard";

export default function ActivityLog() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState([]);
  const [totalCaloriesBurned, setTotalCaloriesBurned] = useState(0);
  const [activeCalorieTarget, setActiveCalorieTarget] = useState(null);
  const [isRestDay, setIsRestDay] = useState(false);

  const [exerciseQuery, setExerciseQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [duration, setDuration] = useState("30");
  const [saving, setSaving] = useState(false);

  const [weekSummary, setWeekSummary] = useState({ sessions: 0, calories: 0 });
  const [weekLogs, setWeekLogs] = useState([]);

  async function loadToday() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/activity/today");
      setLogs(data.logs || []);
      setTotalCaloriesBurned(data.totalCaloriesBurned || 0);
      setActiveCalorieTarget(data.activeCalorieTarget ?? null);
      setIsRestDay(data.isRestDay ?? false);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load activity logs.");
    } finally {
      setLoading(false);
    }
  }

  async function loadWeek() {
    try {
      const { data } = await api.get("/activity/history?days=7");
      const fetchedLogs = data.logs || [];
      setWeekLogs(fetchedLogs);
      setWeekSummary({
        sessions: fetchedLogs.length,
        calories: fetchedLogs.reduce((s, l) => s + (l.caloriesBurned || 0), 0),
      });
    } catch {
      setWeekLogs([]);
      setWeekSummary({ sessions: 0, calories: 0 });
    }
  }

  useEffect(() => {
    loadToday();
    loadWeek();
  }, []);

  useEffect(() => {
    let ignore = false;
    async function run() {
      const q = exerciseQuery.trim();
      if (q.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const { data } = await api.get(`/activity/search?q=${encodeURIComponent(q)}`);
        if (!ignore) setSuggestions(data.exercises || []);
      } catch {
        if (!ignore) setSuggestions([]);
      }
    }
    run();
    return () => {
      ignore = true;
    };
  }, [exerciseQuery]);

  async function add(e) {
    if (e) e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (!selectedExercise?._id) throw new Error("Select an exercise from suggestions.");

      await api.post("/activity/add", {
        exerciseId: selectedExercise._id,
        activityType: selectedExercise.activityName,
        duration: Number(duration),
      });

      setExerciseQuery("");
      setSelectedExercise(null);
      setSuggestions([]);
      setDuration("30");

      await loadToday();
      await loadWeek();
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || "Failed to add activity log."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="text-3xl font-display font-bold tracking-tight text-ft-text mb-2">Workout Performance Console</div>
        <div className="text-base font-medium text-ft-muted">Track activity, optimize performance, and calculate exact burn.</div>
      </motion.div>

      {error && (
        <div className="mb-6 rounded-2xl border border-ft-red/30 bg-ft-red/10 px-4 py-3 text-sm font-semibold text-ft-red flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      {/* Top Section: Performance Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <WorkoutPerformanceOverview
            sessions={weekSummary.sessions}
            calories={totalCaloriesBurned}
            activeCalorieTarget={activeCalorieTarget}
            isRestDay={isRestDay}
            goal={5}
        />
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

        {/* Center/Left Section: Search Logger & Builder */}
        <motion.div
            className="xl:col-span-7 flex flex-col gap-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
            <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4 pl-1">Smart Exercise Logger</h2>
                <SmartExerciseSearch
                    query={exerciseQuery}
                    setQuery={setExerciseQuery}
                    suggestions={suggestions}
                    onSelect={(ex) => {
                        setSelectedExercise(ex);
                        setExerciseQuery(ex.activityName);
                        setSuggestions([]);
                    }}
                    onClear={() => setSelectedExercise(null)}
                />

                <WorkoutBuilderCard
                    exercise={selectedExercise}
                    duration={duration}
                    setDuration={setDuration}
                    onAdd={add}
                    saving={saving}
                />
            </div>

            <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-2 pl-1">Today's Timeline</h2>
                {loading && logs.length === 0 ? (
                    <div className="text-ft-muted mt-4 text-sm font-medium pl-1">Loading sessions...</div>
                ) : (
                    <WorkoutTimeline logs={logs} />
                )}
            </div>
        </motion.div>

        {/* Right Section: Charts & Insights */}
        <motion.div
            className="xl:col-span-5 flex flex-col gap-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        >
            <VisionStatsCard />

            <WorkoutStreakCard streak={weekSummary.sessions} />

            <WeeklyActivityChart logs={weekLogs} />

            <div className="mt-2">
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4 pl-1">AI Performance Insights</h2>
                <div className="flex flex-col gap-4">
                    <InsightCard
                        type="workout"
                        title="Consistency Insight"
                        message={`You worked out ${weekSummary.sessions} times this week. Completing 3+ workouts greatly improves vascular health.`}
                    />
                    {totalCaloriesBurned > 0 && (
                        <InsightCard
                            type="calories"
                            title="Calorie Burn Performance"
                            message={`Your sessions today generated a ${totalCaloriesBurned} kcal total burn.`}
                        />
                    )}
                </div>
            </div>
        </motion.div>
      </div>
    </div>
  );
}
