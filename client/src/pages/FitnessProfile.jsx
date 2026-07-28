import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../services/api";

// ── Label maps (shared with onboarding ReviewStep) ──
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
const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

// ── Small reusable pieces ──
function StatBadge({ icon, label, value, color = "neon-blue" }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 hover:bg-white/[0.05] transition-colors">
      <div className={`w-9 h-9 rounded-xl bg-${color}/10 border border-${color}/20 flex items-center justify-center text-lg shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</div>
        <div className="text-sm font-bold text-white truncate">{value || "—"}</div>
      </div>
    </div>
  );
}

function SectionCard({ title, children, onEdit }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-white/[0.03] border border-white/10 p-5"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">{title}</h3>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="text-[10px] font-bold text-neon-blue hover:text-neon-blue/80 transition-colors uppercase tracking-wider"
          >
            Edit
          </button>
        )}
      </div>
      {children}
    </motion.div>
  );
}

function ProfileRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <span className={`text-sm font-semibold ${value ? "text-white" : "text-slate-600"}`}>
        {value || "Not set"}
      </span>
    </div>
  );
}

export default function FitnessProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const { data } = await api.get("/fitness-profile");
      const p = data.profile;

      if (!p || p.onboarding?.status !== "completed") {
        // Genuinely hasn't completed onboarding → send to onboarding wizard
        navigate("/onboarding", { replace: true });
        return;
      }

      setProfile(p);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // ── Compute derived display values ──
  const age = (() => {
    if (!profile?.dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(profile.dateOfBirth);
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  })();

  // ── Loading state ──
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-neon-blue/30 border-t-neon-blue animate-spin" />
          <div className="text-sm text-slate-400 font-medium">Loading your fitness profile…</div>
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center">
          <div className="text-rose-400 text-sm font-semibold mb-2">Something went wrong</div>
          <div className="text-slate-500 text-xs mb-4">{error}</div>
          <button
            onClick={() => { setError(""); setLoading(true); loadProfile(); }}
            className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const workoutDays = (profile.availableWorkoutDays || [])
    .slice()
    .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
    .map((d) => DAY_LABELS[d] || d)
    .join(", ");

  return (
    <div className="max-w-3xl mx-auto pb-10">
      {/* Header */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Fitness Profile</h1>
            <p className="mt-1 text-sm text-slate-400">Your personalized fitness setup</p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/onboarding")}
            className="rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-5 py-2.5 text-xs font-bold text-white shadow-glowBlue/30 hover:-translate-y-0.5 hover:shadow-glowBlue transition-all"
          >
            Edit Full Profile
          </button>
        </div>
      </motion.div>

      {/* Quick Stats Row */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <StatBadge icon="🎯" label="Goal" value={GOAL_LABELS[profile.fitnessGoal]} color="neon-purple" />
        <StatBadge icon="⚡" label="Activity" value={ACTIVITY_LABELS[profile.activityLevel]} color="neon-orange" />
        <StatBadge icon="⚖️" label="Weight" value={profile.baselineWeightKg ? `${profile.baselineWeightKg} kg` : null} color="neon-green" />
        <StatBadge icon="📏" label="Height" value={profile.heightCm ? `${profile.heightCm} cm` : null} color="neon-blue" />
      </motion.div>

      {/* Detail Sections */}
      <div className="space-y-4">
        <AnimatePresence>
          {/* Body Information */}
          <SectionCard title="Body Information" onEdit={() => navigate("/onboarding")}>
            <ProfileRow label="Gender" value={GENDER_LABELS[profile.gender]} />
            <ProfileRow label="Age" value={age != null ? `${age} years` : null} />
            <ProfileRow label="Height" value={profile.heightCm ? `${profile.heightCm} cm` : null} />
            <ProfileRow label="Current Weight" value={profile.baselineWeightKg ? `${profile.baselineWeightKg} kg` : null} />
            <ProfileRow label="Target Weight" value={profile.targetWeightKg ? `${profile.targetWeightKg} kg` : "Not set"} />
          </SectionCard>

          {/* Lifestyle */}
          <SectionCard title="Lifestyle & Schedule" onEdit={() => navigate("/onboarding")}>
            <ProfileRow label="Activity Level" value={ACTIVITY_LABELS[profile.activityLevel]} />
            <ProfileRow label="Workout Days" value={workoutDays || null} />
            <ProfileRow
              label="Days per Week"
              value={profile.availableWorkoutDays?.length ? `${profile.availableWorkoutDays.length} days` : null}
            />
          </SectionCard>

          {/* Health */}
          <SectionCard title="Health & Safety" onEdit={() => navigate("/onboarding")}>
            <ProfileRow
              label="Conditions"
              value={
                profile.healthConditions?.length > 0
                  ? profile.healthConditions.join(", ")
                  : "None reported"
              }
            />
            <ProfileRow label="Notes" value={profile.healthNotes || "None"} />
          </SectionCard>

          {/* Timezone */}
          <SectionCard title="Settings">
            <ProfileRow label="Timezone" value={profile.timezone || "UTC"} />
            <ProfileRow
              label="Onboarding"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                  Completed
                </span>
              }
            />
          </SectionCard>
        </AnimatePresence>
      </div>
    </div>
  );
}
