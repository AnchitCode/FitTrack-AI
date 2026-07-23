import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../services/api";

import StepIndicator from "../components/onboarding/StepIndicator";
import GoalStep from "../components/onboarding/GoalStep";
import BasicInfoStep from "../components/onboarding/BasicInfoStep";
import LifestyleStep from "../components/onboarding/LifestyleStep";
import HealthStep from "../components/onboarding/HealthStep";
import ReviewStep from "../components/onboarding/ReviewStep";

const STEP_KEYS = ["goal", "basic_info", "lifestyle", "health", "review"];

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Form data — mirrors UserFitnessProfile fields + UI-only _ prefixed fields
  const [data, setData] = useState({
    fitnessGoal: null,
    dateOfBirth: null,
    gender: null,
    heightCm: null,
    baselineWeightKg: null,
    targetWeightKg: null,
    activityLevel: null,
    availableWorkoutDays: [],
    healthConditions: [],
    healthNotes: "",
    // UI-only (not sent to server)
    _heightFeet: null,
    _heightInches: null,
    _baselineWeightLbs: null,
    _targetWeightLbs: null,
  });

  // Load existing profile on mount
  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: resp } = await api.get("/fitness-profile");
        const p = resp.profile;
        if (p) {
          // If already completed, redirect to dashboard
          if (p.onboarding?.status === "completed") {
            navigate("/dashboard", { replace: true });
            return;
          }

          // Restore saved data
          setData((prev) => ({
            ...prev,
            fitnessGoal: p.fitnessGoal || null,
            dateOfBirth: p.dateOfBirth || null,
            gender: p.gender || null,
            heightCm: p.heightCm || null,
            baselineWeightKg: p.baselineWeightKg || null,
            targetWeightKg: p.targetWeightKg || null,
            activityLevel: p.activityLevel || null,
            availableWorkoutDays: p.availableWorkoutDays || [],
            healthConditions: p.healthConditions || [],
            healthNotes: p.healthNotes || "",
          }));

          // Restore step
          const savedStep = p.onboarding?.currentStep;
          if (savedStep) {
            const idx = STEP_KEYS.indexOf(savedStep);
            if (idx >= 0) setStep(idx);
          }
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [navigate]);

  // Update data helper
  const updateData = useCallback((updates) => {
    setData((prev) => ({ ...prev, ...updates }));
  }, []);

  // Auto-save step data to server
  async function saveStep(nextStep) {
    setSaving(true);
    setError("");
    try {
      // Build payload: only send server-recognized fields (exclude _ prefixed)
      const payload = {};
      const serverFields = [
        "fitnessGoal", "dateOfBirth", "gender", "heightCm",
        "baselineWeightKg", "targetWeightKg", "activityLevel",
        "availableWorkoutDays", "healthConditions", "healthNotes",
      ];
      for (const key of serverFields) {
        if (data[key] !== undefined) payload[key] = data[key];
      }
      payload.currentStep = STEP_KEYS[nextStep] || STEP_KEYS[step];
      
      // Send browser timezone
      try {
        payload.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      } catch (e) {
        payload.timezone = "UTC";
      }

      await api.patch("/fitness-profile", payload);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // Step validation
  function canProceed() {
    switch (step) {
      case 0: return !!data.fitnessGoal;
      case 1: return !!data.gender && !!data.dateOfBirth && !!data.heightCm && !!data.baselineWeightKg;
      case 2: return !!data.activityLevel && data.availableWorkoutDays.length > 0;
      case 3: return true; // Health is optional
      case 4: return canComplete();
      default: return false;
    }
  }

  function canComplete() {
    return (
      !!data.fitnessGoal &&
      !!data.gender &&
      !!data.dateOfBirth &&
      !!data.heightCm &&
      !!data.baselineWeightKg &&
      !!data.activityLevel &&
      data.availableWorkoutDays.length > 0
    );
  }

  async function handleNext() {
    if (step < STEP_KEYS.length - 1) {
      await saveStep(step + 1);
      setStep(step + 1);
    }
  }

  function handleBack() {
    if (step > 0) setStep(step - 1);
  }

  async function handleComplete() {
    setCompleting(true);
    setError("");
    try {
      // Save final state first
      await saveStep(step);
      // Then complete onboarding
      await api.post("/fitness-profile/complete");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        (err?.response?.data?.missingFields
          ? `Missing: ${err.response.data.missingFields.join(", ")}`
          : "Failed to complete onboarding.")
      );
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-ink-950 flex items-center justify-center">
        <div className="text-slate-400 text-sm font-medium">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 text-slate-100">
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-blue/30 bg-neon-blue/10 px-3 py-1 text-xs font-bold text-neon-blue mb-4">
            <span>✨</span> Let's personalize your experience
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Set up your fitness profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Step {step + 1} of {STEP_KEYS.length}
          </p>
        </motion.div>

        <StepIndicator currentIndex={step} />

        {/* Error banner */}
        {error && (
          <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Step content */}
        <div className="glass-strong rounded-3xl p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && (
                <GoalStep value={data.fitnessGoal} onChange={(v) => updateData({ fitnessGoal: v })} />
              )}
              {step === 1 && <BasicInfoStep data={data} onChange={updateData} />}
              {step === 2 && <LifestyleStep data={data} onChange={updateData} />}
              {step === 3 && <HealthStep data={data} onChange={updateData} />}
              {step === 4 && <ReviewStep data={data} onGoToStep={setStep} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 0}
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Back
          </button>

          <div className="flex gap-3">
            {step < STEP_KEYS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed() || saving}
                className="rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowBlue disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {saving ? "Saving..." : "Continue →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={!canComplete() || completing}
                className="rounded-xl bg-gradient-to-r from-neon-green to-emerald-500 px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowGreen disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {completing ? "Completing..." : "Complete Setup ✓"}
              </button>
            )}
          </div>
        </div>

        {/* Skip link */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            Skip for now — I'll set this up later
          </button>
        </div>
      </div>
    </div>
  );
}
