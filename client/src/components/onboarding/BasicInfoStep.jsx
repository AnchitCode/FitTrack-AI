import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";

const GENDERS = [
  { value: "male", label: "Male", icon: "♂️" },
  { value: "female", label: "Female", icon: "♀️" },
  { value: "other", label: "Other", icon: "⚧" },
  { value: "prefer_not_to_say", label: "Prefer not to say", icon: "🔒" },
];

export default function BasicInfoStep({ data, onChange }) {
  const [unit, setUnit] = useState("metric"); // "metric" | "imperial"

  // Date of birth — use a text input for better control
  const dobStr = data.dateOfBirth
    ? new Date(data.dateOfBirth).toISOString().split("T")[0]
    : "";

  // Computed age for display
  const age = useMemo(() => {
    if (!data.dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(data.dateOfBirth);
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  }, [data.dateOfBirth]);

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-ft-text tracking-tight">Tell us about yourself</h2>
        <p className="mt-2 text-sm text-ft-muted">This helps us personalize your fitness plan.</p>
      </div>

      <div className="max-w-md mx-auto space-y-6">
        {/* Gender */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-3 block">Gender</label>
          <div className="grid grid-cols-2 gap-2">
            {GENDERS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => onChange({ gender: g.value })}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-all flex items-center gap-2 ${
                  data.gender === g.value
                    ? "bg-ft-ember/20 ring-2 ring-ft-ember text-ft-text"
                    : "bg-ft-surface-2/50 border border-ft-line text-ft-muted hover:bg-ft-surface-2"
                }`}
              >
                <span>{g.icon}</span> {g.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Date of Birth */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">Date of Birth</label>
          <input
            type="date"
            value={dobStr}
            max={new Date().toISOString().split("T")[0]}
            onChange={(e) => onChange({ dateOfBirth: e.target.value || null })}
            className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 text-sm text-ft-text outline-none focus:border-ft-ember/50 focus:ring-1 focus:ring-ft-ember/30 transition-all [color-scheme:dark]"
          />
          {age !== null && (
            <div className="mt-1.5 text-xs text-ft-muted">
              Age: <span className="font-bold text-ft-text">{age}</span>
              {age < 18 && (
                <span className="ml-2 text-ft-gold font-semibold">
                  ⚠ Automated plans are available for adults 18+
                </span>
              )}
            </div>
          )}
        </motion.div>

        {/* Unit Toggle */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">Units</label>
          <div className="flex rounded-xl bg-ft-surface-2/50 p-1 border border-ft-line">
            <button
              type="button"
              onClick={() => setUnit("metric")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                unit === "metric" ? "bg-ft-ember/20 text-ft-ember" : "text-ft-muted hover:text-ft-text"
              }`}
            >
              Metric (kg / cm)
            </button>
            <button
              type="button"
              onClick={() => setUnit("imperial")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                unit === "imperial" ? "bg-ft-ember/20 text-ft-ember" : "text-ft-muted hover:text-ft-text"
              }`}
            >
              Imperial (lbs / ft)
            </button>
          </div>
        </motion.div>

        {/* Height */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">Height</label>
          {unit === "metric" ? (
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min="50"
                max="300"
                placeholder="175"
                value={data.heightCm ?? ""}
                onChange={(e) => onChange({ heightCm: e.target.value ? Number(e.target.value) : null })}
                className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 pr-12 text-sm text-ft-text outline-none focus:border-ft-ember/50 focus:ring-1 focus:ring-ft-ember/30 transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-ft-faint">cm</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="number"
                  min="2"
                  max="9"
                  placeholder="5"
                  value={data._heightFeet ?? ""}
                  onChange={(e) => {
                    const feet = e.target.value ? Number(e.target.value) : null;
                    onChange({
                      _heightFeet: feet,
                      heightCm: feet != null ? Math.round((feet * 12 + (data._heightInches || 0)) * 2.54 * 10) / 10 : null,
                    });
                  }}
                  className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 pr-10 text-sm text-ft-text outline-none focus:border-ft-ember/50 transition-all"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ft-faint">ft</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="11"
                  placeholder="10"
                  value={data._heightInches ?? ""}
                  onChange={(e) => {
                    const inches = e.target.value ? Number(e.target.value) : 0;
                    onChange({
                      _heightInches: inches,
                      heightCm: data._heightFeet != null ? Math.round((data._heightFeet * 12 + inches) * 2.54 * 10) / 10 : null,
                    });
                  }}
                  className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 pr-10 text-sm text-ft-text outline-none focus:border-ft-ember/50 transition-all"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ft-faint">in</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Weight */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">Current Weight</label>
          <div className="relative">
            <input
              type="number"
              step="0.1"
              min="20"
              max="500"
              placeholder={unit === "metric" ? "75" : "165"}
              value={
                unit === "metric"
                  ? (data.baselineWeightKg ?? "")
                  : (data._baselineWeightLbs ?? "")
              }
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : null;
                if (unit === "metric") {
                  onChange({ baselineWeightKg: val });
                } else {
                  onChange({
                    _baselineWeightLbs: val,
                    baselineWeightKg: val != null ? Math.round(val * 0.45359237 * 10) / 10 : null,
                  });
                }
              }}
              className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 pr-12 text-sm text-ft-text outline-none focus:border-ft-ember/50 focus:ring-1 focus:ring-ft-ember/30 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-ft-faint">
              {unit === "metric" ? "kg" : "lbs"}
            </span>
          </div>
        </motion.div>

        {/* Target Weight (Optional) */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2 block">
            Target Weight <span className="text-ft-faint">(optional)</span>
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.1"
              min="20"
              max="500"
              placeholder={unit === "metric" ? "70" : "154"}
              value={
                unit === "metric"
                  ? (data.targetWeightKg ?? "")
                  : (data._targetWeightLbs ?? "")
              }
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : null;
                if (unit === "metric") {
                  onChange({ targetWeightKg: val });
                } else {
                  onChange({
                    _targetWeightLbs: val,
                    targetWeightKg: val != null ? Math.round(val * 0.45359237 * 10) / 10 : null,
                  });
                }
              }}
              className="w-full rounded-xl border border-ft-line bg-ft-surface-2/50 px-4 py-3 pr-12 text-sm text-ft-text outline-none focus:border-ft-ember/50 focus:ring-1 focus:ring-ft-ember/30 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-ft-faint">
              {unit === "metric" ? "kg" : "lbs"}
            </span>
          </div>
          <p className="mt-1.5 text-[10px] text-ft-faint">No deadline, no pressure — just a direction.</p>
        </motion.div>
      </div>
    </div>
  );
}
