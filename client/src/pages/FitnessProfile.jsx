import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../services/api";
import { 
  Target, Zap, Scale, Ruler, User, Calendar, 
  Heart, Settings, Sunrise, ShieldCheck, Sparkles, Pencil 
} from "lucide-react";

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

// ── Reusable UI Components ──

function PremiumIconContainer({ icon: Icon, glowColor = "rgba(255,138,42,0.15)", iconColor = "text-[#FF8A2A]" }) {
  return (
    <div className="relative w-[42px] h-[42px] shrink-0 rounded-full flex items-center justify-center bg-[#151312] border border-[#FF8A2A]/30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] group-hover:border-[#FF8A2A]/50 transition-colors duration-220">
      <div 
        className="absolute inset-0 rounded-full pointer-events-none transition-opacity duration-220 group-hover:opacity-100" 
        style={{ background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)` }}
      />
      <Icon className={`w-4 h-4 relative z-10 ${iconColor} transition-transform duration-220 group-hover:scale-110`} strokeWidth={2.5} />
    </div>
  );
}

function EditButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FF8A2A]/40 bg-[#FF8A2A]/5 hover:bg-[#FF8A2A]/10 hover:border-[#FF8A2A]/70 hover:shadow-[0_0_15px_rgba(255,138,42,0.15)] transition-all duration-200 group"
    >
      <Pencil className="w-3 h-3 text-[#FF8A2A] group-hover:scale-110 transition-transform" strokeWidth={2.5} />
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF8A2A]">Edit</span>
    </button>
  );
}

function StatBadge({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-[20px] bg-[#1B1918] border border-white/5 p-4 sm:p-5 hover:-translate-y-[2px] hover:shadow-lg hover:border-white/10 transition-all duration-220 group">
      <PremiumIconContainer icon={icon} />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#A39D99] mb-0.5">{label}</div>
        <div className="text-[15px] sm:text-[16px] font-semibold text-white truncate tracking-tight">{value || "—"}</div>
      </div>
    </div>
  );
}

function SectionCard({ title, icon, children, onEdit }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[24px] bg-[#201D1B] border border-white/5 shadow-sm hover:shadow-md hover:-translate-y-[2px] hover:border-white/10 transition-all duration-220 p-6 sm:p-7 group/section"
    >
      <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-6">
        <div className="flex items-center gap-4">
          <PremiumIconContainer icon={icon} />
          <h3 className="text-[18px] sm:text-[20px] font-display font-bold text-white tracking-tight">{title}</h3>
        </div>
        {onEdit && <EditButton onClick={onEdit} />}
      </div>
      {children}
    </motion.div>
  );
}

function ProfileRow({ label, value, isLast }) {
  return (
    <div className={`flex justify-between items-center py-3.5 sm:py-4 ${!isLast ? 'border-b border-white/5' : ''}`}>
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39D99]">{label}</span>
      <span className={`text-[13px] sm:text-[14px] font-medium ${value ? "text-white" : "text-[#A39D99]"}`}>
        {value || "Not set"}
      </span>
    </div>
  );
}

function NestedPanel({ icon, title, desc1, desc2 }) {
  return (
    <div className="rounded-[20px] bg-[#1B1918] border border-white/5 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4 sm:gap-5 hover:-translate-y-[2px] hover:border-white/10 hover:shadow-md transition-all duration-220 group">
       <PremiumIconContainer icon={icon} />
       <div className="flex-1 mt-0.5">
          <h4 className="text-[14px] sm:text-[15px] font-bold text-white mb-1.5 tracking-tight">{title}</h4>
          <p className="text-[#A39D99] text-[12px] leading-relaxed">{desc1}</p>
          {desc2 && <p className="text-[#A39D99] text-[12px] leading-relaxed mt-1">{desc2}</p>}
       </div>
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

  const age = (() => {
    if (!profile?.dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(profile.dateOfBirth);
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  })();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-[#FF8A2A]/30 border-t-[#FF8A2A] animate-spin" />
          <div className="text-sm text-[#A39D99] font-medium tracking-wide">Loading your fitness profile…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center">
          <div className="text-red-400 text-lg font-semibold mb-2">Something went wrong</div>
          <div className="text-[#A39D99] text-sm mb-6">{error}</div>
          <button
            onClick={() => { setError(""); setLoading(true); loadProfile(); }}
            className="rounded-[14px] bg-[#1B1918] border border-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/5 transition-colors"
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
    <div className="relative min-h-screen">
      {/* Ambient Cinematice Glow */}
      <div 
        className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none opacity-40 mix-blend-screen"
        style={{
          background: 'radial-gradient(circle at 80% 20%, rgba(255,138,42,0.25) 0%, rgba(255,138,42,0.05) 40%, transparent 70%)',
          filter: 'blur(50px)'
        }}
      />

      <div className="relative z-10 max-w-[950px] mx-auto pb-16 font-inter pt-2">
        {/* Header */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between flex-wrap gap-6">
            <div className="flex items-center gap-4">
              <User className="w-8 h-8 text-[#FF8A2A] opacity-90" strokeWidth={1.5} />
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-display font-bold tracking-tight text-white leading-tight">Fitness Profile</h1>
                <p className="text-[13px] sm:text-[14px] text-[#A39D99] font-medium tracking-wide">Your personalized fitness setup</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/onboarding")}
              className="rounded-xl bg-gradient-to-r from-[#FF8A2A] to-[#E67010] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_0_20px_rgba(255,138,42,0.3)] hover:shadow-[0_0_30px_rgba(255,138,42,0.5)] hover:-translate-y-0.5 transition-all duration-200"
            >
              Edit Full Profile
            </button>
          </div>
        </motion.div>

        {/* Quick Stats Row */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatBadge icon={Target} label="Goal" value={GOAL_LABELS[profile.fitnessGoal]} />
          <StatBadge icon={Zap} label="Activity" value={ACTIVITY_LABELS[profile.activityLevel]} />
          <StatBadge icon={Scale} label="Weight" value={profile.baselineWeightKg ? `${profile.baselineWeightKg} kg` : null} />
          <StatBadge icon={Ruler} label="Height" value={profile.heightCm ? `${profile.heightCm} cm` : null} />
        </motion.div>

        {/* Detail Sections */}
        <div className="space-y-6 sm:space-y-8">
          <AnimatePresence>
            {/* Body Information */}
            <SectionCard title="Body Information" icon={User} onEdit={() => navigate("/onboarding")}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 sm:gap-x-16 gap-y-1 sm:gap-y-2">
                <div className="flex flex-col">
                  <ProfileRow label="Gender" value={GENDER_LABELS[profile.gender]} />
                  <ProfileRow label="Age" value={age != null ? `${age} years` : null} />
                  <ProfileRow label="Height" value={profile.heightCm ? `${profile.heightCm} cm` : null} isLast={true} />
                </div>
                <div className="flex flex-col">
                  <ProfileRow label="Current Weight" value={profile.baselineWeightKg ? `${profile.baselineWeightKg} kg` : null} />
                  <ProfileRow label="Target Weight" value={profile.targetWeightKg ? `${profile.targetWeightKg} kg` : "Not set"} />
                  <ProfileRow label="Weight Goal" value={GOAL_LABELS[profile.fitnessGoal]} isLast={true} />
                </div>
              </div>
            </SectionCard>

            {/* Lifestyle & Schedule */}
            <SectionCard title="Lifestyle & Schedule" icon={Calendar} onEdit={() => navigate("/onboarding")}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                <div className="flex flex-col w-full">
                  <ProfileRow 
                    label="Activity Level" 
                    value={
                      <span className="inline-block px-2.5 py-1 rounded-md bg-green-500/10 text-green-500 text-[11px] font-bold border border-green-500/20 tracking-wide uppercase">
                        {ACTIVITY_LABELS[profile.activityLevel]}
                      </span>
                    } 
                  />
                  <ProfileRow label="Workout Days" value={workoutDays || null} />
                  <ProfileRow
                    label="Days per Week"
                    value={profile.availableWorkoutDays?.length ? `${profile.availableWorkoutDays.length} days` : null}
                    isLast={true}
                  />
                </div>
                <NestedPanel 
                   icon={Sunrise}
                   title="Consistent is key"
                   desc1="You've set a great foundation. Stick to your plan and keep showing up!"
                />
              </div>
            </SectionCard>

            {/* Health & Safety */}
            <SectionCard title="Health & Safety" icon={Heart} onEdit={() => navigate("/onboarding")}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                <div className="flex flex-col w-full">
                  <ProfileRow
                    label="Conditions"
                    value={profile.healthConditions?.length > 0 ? profile.healthConditions.join(", ") : "None"}
                  />
                  <ProfileRow label="Notes" value={profile.healthNotes || "None"} isLast={true} />
                </div>
                <NestedPanel 
                   icon={ShieldCheck}
                   title="You're all set"
                   desc1="No health conditions or notes on file."
                   desc2="Update anytime if something changes."
                />
              </div>
            </SectionCard>

            {/* Settings */}
            <SectionCard title="Settings" icon={Settings} onEdit={() => navigate("/onboarding")}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                <div className="flex flex-col w-full">
                  <ProfileRow label="Timezone" value={profile.timezone || "UTC"} />
                  <ProfileRow
                    label="Onboarding"
                    isLast={true}
                    value={
                      <span className="inline-flex items-center gap-1.5 text-white text-[13px] sm:text-[14px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
                        Completed
                      </span>
                    }
                  />
                </div>
                <NestedPanel 
                   icon={Sparkles}
                   title="All set up!"
                   desc1="Your profile is complete. You're ready to hit your goals."
                />
              </div>
            </SectionCard>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
