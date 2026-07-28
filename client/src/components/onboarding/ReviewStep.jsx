import React, { useMemo } from "react";
import { motion } from "framer-motion";

const GOAL_LABELS = {
  lose_weight: "Lose Weight",
  build_muscle: "Build Muscle",
  improve_endurance: "Improve Endurance",
  maintain_fitness: "Maintain Fitness",
  general_health: "General Health",
};

const ACTIVITY_LABELS = {
  sedentary: "Sedentary",
  lightly_active: "Lightly Active",
  moderately_active: "Moderately Active",
  very_active: "Very Active",
  extremely_active: "Extremely Active",
};

const GENDER_LABELS = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

const DAY_LABELS = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

function ReviewRow({ label, value, tone = "blue" }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-ft-line last:border-0">
      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">{label}</span>
      <span className={`text-sm font-semibold ${value ? "text-ft-text" : "text-ft-faint"}`}>
        {value || "Not set"}
      </span>
    </div>
  );
}

export default function ReviewStep({ data, onGoToStep }) {
  const age = useMemo(() => {
    if (!data.dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(data.dateOfBirth);
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  }, [data.dateOfBirth]);

  const isAdult = age !== null && age >= 18;

  const sections = [
    {
      title: "Fitness Goal",
      stepIndex: 0,
      rows: [{ label: "Goal", value: GOAL_LABELS[data.fitnessGoal] }],
    },
    {
      title: "Body Information",
      stepIndex: 1,
      rows: [
        { label: "Gender", value: GENDER_LABELS[data.gender] },
        { label: "Age", value: age != null ? `${age} years` : null },
        { label: "Height", value: data.heightCm ? `${data.heightCm} cm` : null },
        { label: "Current Weight", value: data.baselineWeightKg ? `${data.baselineWeightKg} kg` : null },
        { label: "Target Weight", value: data.targetWeightKg ? `${data.targetWeightKg} kg` : "Not set" },
      ],
    },
    {
      title: "Lifestyle",
      stepIndex: 2,
      rows: [
        { label: "Activity Level", value: ACTIVITY_LABELS[data.activityLevel] },
        {
          label: "Workout Days",
          value: data.availableWorkoutDays?.length > 0
            ? data.availableWorkoutDays.map((d) => DAY_LABELS[d] || d).join(", ")
            : null,
        },
      ],
    },
    {
      title: "Health",
      stepIndex: 3,
      rows: [
        {
          label: "Conditions",
          value: data.healthConditions?.length > 0
            ? data.healthConditions.join(", ")
            : "None reported",
        },
        { label: "Notes", value: data.healthNotes || "None" },
      ],
    },
  ];

  // Check for missing required fields
  const missing = [];
  if (!data.fitnessGoal) missing.push("Fitness Goal");
  if (!data.gender) missing.push("Gender");
  if (!data.dateOfBirth) missing.push("Date of Birth");
  if (!data.heightCm) missing.push("Height");
  if (!data.baselineWeightKg) missing.push("Current Weight");
  if (!data.activityLevel) missing.push("Activity Level");
  if (!data.availableWorkoutDays?.length) missing.push("Workout Days");

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-ft-text tracking-tight">Review your profile</h2>
        <p className="mt-2 text-sm text-ft-muted">
          Make sure everything looks right before completing setup.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        {sections.map((section, sIdx) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sIdx * 0.08 }}
            className="rounded-2xl bg-ft-surface/50 border border-ft-line p-4"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">
                {section.title}
              </span>
              <button
                type="button"
                onClick={() => onGoToStep(section.stepIndex)}
                className="text-[10px] font-bold text-ft-ember hover:text-ft-ember/80 transition-colors uppercase tracking-wider"
              >
                Edit
              </button>
            </div>
            {section.rows.map((row) => (
              <ReviewRow key={row.label} {...row} />
            ))}
          </motion.div>
        ))}

        {/* Missing fields warning */}
        {missing.length > 0 && (
          <div className="rounded-xl border border-ft-red/30 bg-ft-red/10 px-4 py-3">
            <div className="text-xs font-bold text-ft-red mb-1">Missing required information:</div>
            <div className="text-xs text-ft-red/80">{missing.join(", ")}</div>
          </div>
        )}

        {/* Under-18 notice */}
        {age !== null && !isAdult && (
          <div className="rounded-xl border border-ft-gold/20 bg-ft-gold/5 px-4 py-3">
            <div className="text-xs text-ft-gold">
              <span className="font-bold">Note:</span> Automated workout and nutrition plans are available
              for adults (18+). You can still track your fitness manually.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
