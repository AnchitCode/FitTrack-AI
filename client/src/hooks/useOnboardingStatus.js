import { useState, useEffect } from "react";
import { api } from "../services/api";

/**
 * useOnboardingStatus — Phase 3B
 *
 * Hook that fetches the user's fitness profile and returns onboarding status.
 * Used by Dashboard (banner), Sidebar (nav states), and routing guards.
 */
export default function useOnboardingStatus() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchProfile() {
      try {
        const { data } = await api.get("/fitness-profile");
        if (mounted) setProfile(data.profile);
      } catch (err) {
        if (mounted) setError(err?.response?.data?.message || "Failed to load profile.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchProfile();
    return () => { mounted = false; };
  }, []);

  const onboardingStatus = profile?.onboarding?.status || "not_started";
  const isOnboardingComplete = onboardingStatus === "completed";
  const needsOnboarding = onboardingStatus !== "completed";
  const currentStep = profile?.onboarding?.currentStep || null;

  return {
    profile,
    loading,
    error,
    onboardingStatus,
    isOnboardingComplete,
    needsOnboarding,
    currentStep,
    refetch: async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/fitness-profile");
        setProfile(data.profile);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    },
  };
}
