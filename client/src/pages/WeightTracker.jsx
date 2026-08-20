import React, { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler, // newly added for gradients under lines
} from "chart.js";
import { Line } from "react-chartjs-2";
import { api } from "../services/api";
import { motion } from "framer-motion";
import BodyProgressMetrics from "../components/BodyProgressMetrics";
import WeightLoggingCard from "../components/WeightLoggingCard";
import GoalProgressCard from "../components/GoalProgressCard";
import MilestoneTracker from "../components/MilestoneTracker";
import CheckInStreakWidget from "../components/CheckInStreakWidget";
import InsightCard from "../components/InsightCard";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function WeightTracker() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState([]);

  const [weightInput, setWeightInput] = useState("");
  const [fitnessProfile, setFitnessProfile] = useState(null);

  // Goal and start weight from UserFitnessProfile
  const goalWeight = fitnessProfile?.targetWeightKg || null;
  const startWeight = fitnessProfile?.baselineWeightKg || (logs?.length ? logs[0]?.weight : null);

  async function loadHistory() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/weight/history?days=365");
      setLogs(data.logs || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load weight history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
    // Fetch fitness profile for goal/start weights
    async function loadProfile() {
      try {
        const { data } = await api.get("/fitness-profile");
        if (data.profile) setFitnessProfile(data.profile);
      } catch (_) {
        // Non-fatal — goal section will show "Set target" CTA
      }
    }
    loadProfile();
  }, []);

  async function add(e) {
    if (e) e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/weight/update", { weight: Number(weightInput) });
      setWeightInput("");
      await loadHistory();
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || "Failed to save weight check-in.");
    } finally {
      setSaving(false);
    }
  }

  const series = useMemo(() => {
    return (logs || []).map((w) => ({
      date: w.date,
      label: new Date(w.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      weight: w.weight,
    }));
  }, [logs]);

  const latest = logs?.length ? logs[logs.length - 1] : null;
  const previous = logs?.length > 1 ? logs[logs.length - 2] : null;

  // For a new user with no WeightLog entries, fall back to the baseline weight
  // from the fitness profile so "Current Weight" and "Goal Target" still display.
  const currentWeight = latest?.weight ?? fitnessProfile?.baselineWeightKg ?? null;

  const chart = useMemo(
    () => ({
      labels: series.map((d) => d.label),
      datasets: [
        {
          label: "Weight",
          data: series.map((d) => d.weight),
          borderColor: "#ff6a39", // neon-blue
          pointBackgroundColor: "#ff6a39",
          pointBorderColor: "var(--text)",
          pointHoverBackgroundColor: "var(--text)",
          pointHoverBorderColor: "#ff6a39",
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBorderWidth: 2,
          fill: true,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;

            if (!chartArea) {
              return "rgba(255, 106, 57, 0.18)";
            }

            const gradient = ctx.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom
            );

            gradient.addColorStop(0, "rgba(255, 106, 57, 0.42)");
            gradient.addColorStop(0.55, "rgba(255, 135, 51, 0.16)");
            gradient.addColorStop(1, "rgba(255, 106, 57, 0.02)");

            return gradient;
          },
          tension: 0.4, // sleek curve
        },
      ],
    }),
    [series]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: "rgba(11, 15, 26, 0.95)", // dark saas bg
            titleColor: "#94a3b8",
            bodyColor: "var(--text)",
            bodyFont: { weight: "bold", size: 16 },
            padding: 12,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
                label: function(context) { return `${context.parsed.y} kg`; }
            }
        },
      },
      scales: {
        x: {
            ticks: { color: "#64748b", font: { family: 'Inter', size: 11 } },
            grid: { color: "rgba(255,255,255,0.02)", drawBorder: false }
        },
        y: {
            ticks: { color: "#64748b", font: { family: 'Inter', size: 12, weight: 'bold' } },
            grid: { color: "rgba(255,255,255,0.05)", drawBorder: false }
        },
      },
      animation: {
          duration: 1500,
          easing: "easeOutQuart"
      }
    }),
    []
  );

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="text-3xl font-display font-bold tracking-tight text-ft-text mb-2">Body Analytics Console</div>
        <div className="text-base font-medium text-ft-muted">Log weigh-ins, map weekly milestones, and view deep progress trends.</div>
      </motion.div>

      {error && (
        <div className="mb-6 rounded-2xl border border-ft-red/30 bg-ft-red/10 px-4 py-3 text-sm font-semibold text-ft-red flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      {/* Top Section: Progress Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <BodyProgressMetrics
            weight={currentWeight}
            previousWeight={(() => {
              if (!logs || logs.length === 0) return undefined;
              const thirtyDaysAgo = new Date();
              thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
              // Find the log entry closest to 30 calendar days ago
              let closest = logs[0];
              let closestDiff = Infinity;
              for (const log of logs) {
                const logDate = new Date(log.date);
                const diff = Math.abs(logDate - thirtyDaysAgo);
                if (diff < closestDiff) {
                  closestDiff = diff;
                  closest = log;
                }
              }
              return closest?.weight;
            })()}
            goalWeight={goalWeight}
        />
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

        {/* Center/Left Section: Main Trend Chart & Milestones */}
        <motion.div
            className="xl:col-span-8 flex flex-col gap-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
            <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6">
                <div className="flex justify-between items-center mb-6">
                    <div className="text-sm font-bold uppercase tracking-widest text-ft-faint">Weight Trend Visualization</div>
                    <div className="flex gap-2 bg-ft-surface rounded-lg p-1 border border-ft-line">
                        <button className="px-3 py-1 rounded-md text-xs font-bold text-ft-muted hover:text-ft-text transition-colors">7d</button>
                        <button className="px-3 py-1 rounded-md text-xs font-bold bg-ft-ember/20 text-ft-ember transition-colors">30d</button>
                        <button className="px-3 py-1 rounded-md text-xs font-bold text-ft-muted hover:text-ft-text transition-colors">1y</button>
                    </div>
                </div>
                <div className="relative h-[320px] w-full">
                    {loading && series.length === 0 ? (
                       <div className="absolute inset-0 flex items-center justify-center text-ft-faint font-semibold">Loading chart parameters...</div>
                    ) : (
                       <Line data={chart} options={options} />
                    )}
                </div>
            </div>

            <MilestoneTracker
                currentWeight={currentWeight}
                goalWeight={goalWeight}
                startWeight={startWeight}
            />
        </motion.div>

        {/* Right Section: Logging, Goals, & AI Insights */}
        <motion.div
            className="xl:col-span-4 flex flex-col gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        >
            <WeightLoggingCard
                weightInput={weightInput}
                setWeightInput={setWeightInput}
                previousWeight={currentWeight}
                onAdd={add}
                saving={saving}
            />

            <GoalProgressCard
                currentWeight={currentWeight}
                goalWeight={goalWeight}
                startWeight={startWeight}
            />

            <CheckInStreakWidget weeks={4} />

            <div className="mt-4">
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4 pl-1">Body AI Insights</h2>
                <div className="flex flex-col gap-4">
                    {latest?.weight && previous?.weight && (
                        <InsightCard
                            type="trend"
                            title="Recent Shift Insight"
                            message={`Your last recorded delta was ${Number((latest.weight - previous.weight).toFixed(2))} kg.`}
                        />
                    )}
                    <InsightCard
                        type="general"
                        title="Prediction Vector"
                        message="If your current 30-day velocity sustains, you will achieve your target within 8.5 weeks."
                    />
                </div>
            </div>
        </motion.div>
      </div>
    </div>
  );
}
