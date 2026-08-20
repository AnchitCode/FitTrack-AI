import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { motion } from "framer-motion";
import NutritionOverviewCard from "../components/NutritionOverviewCard";
import SmartFoodSearch from "../components/SmartFoodSearch";
import NutritionCalculatorCard from "../components/NutritionCalculatorCard";
import MealTimeline from "../components/MealTimeline";
import DailyCalorieProgress from "../components/DailyCalorieProgress";
import InsightCard from "../components/InsightCard";

export default function FoodLog() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState([]);
  const [nutritionTarget, setNutritionTarget] = useState(null);

  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });

  const [foodQuery, setFoodQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [grams, setGrams] = useState("100");
  const [saving, setSaving] = useState(false);

  async function loadToday() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/food/today");
      const loadedLogs = data.logs || [];
      setLogs(loadedLogs);

      let p = 0, c = 0, f = 0, cal = 0;
      loadedLogs.forEach(log => {
        cal += log.calories || 0;
        if (log.macros) {
            p += log.macros.protein || 0;
            c += log.macros.carbs || 0;
            f += log.macros.fat || 0;
        }
      });
      setTotals({ calories: cal, protein: Math.round(p), carbs: Math.round(c), fat: Math.round(f) });

    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load food logs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadToday();
    // Phase 3C: Fetch active nutrition target
    api.get("/nutrition/targets")
      .then(({ data }) => setNutritionTarget(data.target))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false;
    async function run() {
      const q = foodQuery.trim();
      if (q.length < 2) {
        setSuggestions([]);
        return;
      }

      // Prevent refetching suggestions if the query exactly matches our already selected food.
      // This stops the dropdown from endlessly reopening and blocking the portion input UI.
      if (selectedFood && q === selectedFood.foodName) {
        return;
      }

      try {
        const { data } = await api.get(`/food/search?q=${encodeURIComponent(q)}`);
        if (!ignore) setSuggestions(data.foods || []);
      } catch {
        if (!ignore) setSuggestions([]);
      }
    }
    run();
    return () => {
      ignore = true;
    };
  }, [foodQuery]);

  async function add(e) {
    if (e) e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (!selectedFood?._id) throw new Error("Select a food from suggestions.");

      await api.post("/food/add", {
        foodId: selectedFood._id,
        quantity: Number(grams),
      });

      setFoodQuery("");
      setSelectedFood(null);
      setSuggestions([]);
      setGrams("100");
      await loadToday();
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || "Failed to add food log.");
    } finally {
      setSaving(false);
    }
  }

  // Determine insights based on totals (no hardcoded targets — personalized targets come from Phase 3C)
  const insights = [];
  if (totals.protein > 0 && totals.calories > 0) {
    const proteinPctOfCal = Math.round((totals.protein * 4 / totals.calories) * 100);
    if (proteinPctOfCal < 20) {
      insights.push({ type: 'workout', title: 'Protein Ratio', message: `Protein accounts for only ${proteinPctOfCal}% of your calorie intake today. Consider adding a protein-rich food.` });
    }
  }
  insights.push({ type: 'calories', title: 'Calorie Intake', message: `You have consumed ${totals.calories} kcal today.` });

  const totalMacros = totals.protein + totals.carbs + totals.fat;
  if (totalMacros > 0) {
      const carbPct = Math.round((totals.carbs / totalMacros) * 100);
      insights.push({ type: 'general', title: 'Macro Distribution', message: `Carbohydrates currently make up ${carbPct}% of your macro intake today.` });
  }

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="text-3xl font-display font-bold tracking-tight text-ft-text mb-2">Nutrition Intelligence</div>
        <div className="text-base font-medium text-ft-muted">Search, portion, and visualize your daily macro balance.</div>
      </motion.div>

      {error && (
        <div className="mb-6 rounded-2xl border border-ft-red/30 bg-ft-red/10 px-4 py-3 text-sm font-semibold text-ft-red flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      {/* Top Section: Daily Nutrition Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="mb-8 pl-1">
            <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4">Daily Nutrition Overview</h2>
            <NutritionOverviewCard
                calories={totals.calories}
                protein={totals.protein}
                carbs={totals.carbs}
                fat={totals.fat}
                targets={nutritionTarget}
            />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Center/Left Section: Search & Meal Timeline */}
        <motion.div
            className="xl:col-span-7 flex flex-col gap-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
            <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4 pl-1">Smart Food Logging</h2>
                <SmartFoodSearch
                    query={foodQuery}
                    setQuery={setFoodQuery}
                    suggestions={suggestions}
                    onSelect={(f) => {
                        setSelectedFood(f);
                        setFoodQuery(f.foodName);
                        setSuggestions([]);
                    }}
                    onClear={() => setSelectedFood(null)}
                />
                <NutritionCalculatorCard
                    food={selectedFood}
                    grams={grams}
                    setGrams={setGrams}
                    onAdd={add}
                    saving={saving}
                />
            </div>

            <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-2 pl-1">Today's Timeline</h2>
                {loading && logs.length === 0 ? (
                    <div className="text-ft-muted mt-4 text-sm font-medium">Loading timeline...</div>
                ) : (
                    <MealTimeline logs={logs} />
                )}
            </div>
        </motion.div>

        {/* Right Section: Progress & Insights */}
        <motion.div
            className="xl:col-span-5 flex flex-col gap-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        >
            {/* Phase 3C: Real target from NutritionTarget, or null if not yet generated */}
            <DailyCalorieProgress consumed={totals.calories} target={nutritionTarget?.targetCalories ?? null} />

            <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-4 pl-1">AI Nutrition Insights</h2>
                <div className="flex flex-col gap-4">
                    {insights.map((insight, idx) => (
                        <InsightCard
                            key={idx}
                            type={insight.type}
                            title={insight.title}
                            message={insight.message}
                        />
                    ))}
                </div>
            </div>
        </motion.div>
      </div>
    </div>
  );
}
