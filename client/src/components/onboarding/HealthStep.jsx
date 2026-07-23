import React from "react";
import { motion } from "framer-motion";

const COMMON_CONDITIONS = [
  "None",
  "High blood pressure",
  "Diabetes",
  "Heart condition",
  "Joint problems",
  "Back pain",
  "Asthma",
  "Pregnancy",
  "Recent surgery",
  "Other",
];

export default function HealthStep({ data, onChange }) {
  const conditions = data.healthConditions || [];

  function toggleCondition(condition) {
    let updated = [...conditions];

    if (condition === "None") {
      // Selecting "None" clears all others
      updated = updated.includes("None") ? [] : ["None"];
    } else {
      // Remove "None" if selecting a specific condition
      updated = updated.filter((c) => c !== "None");
      const idx = updated.indexOf(condition);
      if (idx >= 0) {
        updated.splice(idx, 1);
      } else {
        updated.push(condition);
      }
    }

    onChange({ healthConditions: updated });
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Health information</h2>
        <p className="mt-2 text-sm text-slate-400">
          This helps us keep your plan safe. All information stays private.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-6">
        {/* Health Conditions */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 block">
            Any health conditions?
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_CONDITIONS.map((condition) => {
              const selected = conditions.includes(condition);
              const isNone = condition === "None";
              return (
                <button
                  key={condition}
                  type="button"
                  onClick={() => toggleCondition(condition)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    selected
                      ? isNone
                        ? "bg-neon-green/20 ring-2 ring-neon-green text-neon-green"
                        : "bg-amber-500/20 ring-2 ring-amber-500 text-amber-300"
                      : "bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {condition}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Health Notes */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
            Additional notes <span className="text-slate-600">(optional)</span>
          </label>
          <textarea
            value={data.healthNotes || ""}
            onChange={(e) => onChange({ healthNotes: e.target.value })}
            maxLength={500}
            rows={3}
            placeholder="Any injuries, allergies, or conditions we should know about..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-neon-blue/50 focus:ring-1 focus:ring-neon-blue/30 transition-all resize-none placeholder:text-slate-600"
          />
          <div className="text-right text-[10px] text-slate-600 mt-1">
            {(data.healthNotes || "").length} / 500
          </div>
        </motion.div>

        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <div className="flex items-start gap-2.5">
            <span className="text-amber-400 text-sm mt-0.5">⚠️</span>
            <div className="text-xs text-slate-400">
              <span className="font-bold text-amber-300">Important:</span> FitTrackAI provides fitness guidance only.
              Always consult a healthcare professional before starting any new exercise program,
              especially if you have any medical conditions.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
