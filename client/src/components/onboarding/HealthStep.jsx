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
        <h2 className="text-2xl font-display font-bold text-ft-text tracking-tight">Health information</h2>
        <p className="mt-2 text-sm text-ft-muted">
          This helps us keep your plan safe. All information stays private.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-6">
        {/* Health Conditions */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-3 block">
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
                        ? "bg-ft-green/20 ring-2 ring-ft-green text-ft-green"
                        : "bg-ft-gold/20 ring-2 ring-amber-500 text-ft-gold"
                      : "bg-ft-surface-2/50 border border-ft-line text-ft-muted hover:text-ft-text hover:bg-ft-surface-2"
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
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">
            Additional notes <span className="text-ft-faint">(optional)</span>
          </label>
          <textarea
            value={data.healthNotes || ""}
            onChange={(e) => onChange({ healthNotes: e.target.value })}
            maxLength={500}
            rows={3}
            placeholder="Any injuries, allergies, or conditions we should know about..."
            className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 text-sm text-ft-text outline-none focus:border-ft-ember/50 focus:ring-1 focus:ring-ft-ember/30 transition-all resize-none placeholder:text-ft-faint"
          />
          <div className="text-right text-[10px] text-ft-faint mt-1">
            {(data.healthNotes || "").length} / 500
          </div>
        </motion.div>

        <div className="rounded-xl border border-ft-gold/20 bg-ft-gold/5 px-4 py-3">
          <div className="flex items-start gap-2.5">
            <span className="text-ft-gold text-sm mt-0.5">⚠️</span>
            <div className="text-xs text-ft-muted">
              <span className="font-bold text-ft-gold">Important:</span> FitTrackAI provides fitness guidance only.
              Always consult a healthcare professional before starting any new exercise program,
              especially if you have any medical conditions.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
