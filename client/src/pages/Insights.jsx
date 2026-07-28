import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { motion } from "framer-motion";
import InsightsHeroBanner from "../components/InsightsHeroBanner";
import InsightHighlightCard from "../components/InsightHighlightCard";
import InsightCard from "../components/InsightCard";
import AICoachCard from "../components/AICoachCard";

export default function Insights() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [insights, setInsights] = useState([]);
  const [summaryData, setSummaryData] = useState({ cards: {}, progress: {} });

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/insights/summary");
        if (mounted) {
            setInsights(data.insights || []);
            setSummaryData({ cards: data.cards || {}, progress: data.progress || {} });
        }
      } catch (e) {
        if (mounted) setError(e?.response?.data?.message || "Failed to load insights.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Separate the top highlight from the rest of the grid for architectural emphasis
  const highlight = insights.length > 0 ? insights[0] : null;
  const standardInsights = insights.length > 1 ? insights.slice(1) : [];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <InsightsHeroBanner
            workoutDays={summaryData.cards.distinctWorkoutDays}
            calorieBalance={summaryData.progress.dailyCalorieBalance}
            weightTrendKg={summaryData.cards.weightTrendKg}
            loading={loading}
        />
      </motion.div>

      {error && (
        <div className="mb-6 rounded-2xl border border-ft-red/30 bg-ft-red/10 px-4 py-3 text-sm font-semibold text-ft-red flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">

          {/* Top Hero Insight Card */}
          {loading ? (
             <div className="col-span-1 lg:col-span-2 h-48 rounded-ft border border-ft-line bg-ft-surface animate-pulse rounded-3xl" />
          ) : highlight ? (
             <motion.div
                 className="col-span-1 lg:col-span-2"
                 initial={{ opacity: 0, scale: 0.98 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ duration: 0.5, delay: 0.2 }}
             >
                 <InsightHighlightCard
                     title={highlight.title}
                     message={highlight.message}
                     type={highlight.type}
                 />
             </motion.div>
          ) : null}

          {/* Standard Grid Elements */}
          {(loading ? Array.from({ length: 4 }) : standardInsights).map((ins, idx) =>
            loading ? (
              <div key={idx} className="rounded-ft border border-ft-line bg-ft-surface h-48 animate-pulse rounded-3xl" />
            ) : (
              <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + (idx * 0.1) }}
              >
                  <InsightCard title={ins.title} message={ins.message} type={ins.type} />
              </motion.div>
            )
          )}
      </div>

      {/* Actionable Coach Footer */}
      {!loading && insights.length > 0 && (
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
          >
              <AICoachCard />
          </motion.div>
      )}
    </div>
  );
}
