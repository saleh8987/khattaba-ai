import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "./use-auth";

/**
 * Hook to handle onboarding flow gating
 * Redirects users based on their completion status:
 * - Not authenticated → Landing
 * - Authenticated but profile incomplete → Profile Setup
 * - Profile complete but interview incomplete → Interactive Interview
 * - All complete → Dashboard (allowed)
 */
export function useOnboardingGuard(allowedStates: {
  requireAuth?: boolean;
  requireProfile?: boolean;
  requireInterview?: boolean;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;

    // Not authenticated - redirect to landing
    if (allowedStates.requireAuth && !isAuthenticated) {
      setLocation("/");
      return;
    }

    // Authenticated but need to complete profile
    if (allowedStates.requireProfile && isAuthenticated && !user?.profileCompleted) {
      setLocation("/profile-setup");
      return;
    }

    // Profile complete but need to complete interview
    if (allowedStates.requireInterview && isAuthenticated && user?.profileCompleted && !user?.interviewCompleted) {
      setLocation("/interactive-interview");
      return;
    }
  }, [user, isAuthenticated, isLoading, allowedStates, setLocation]);

  return {
    isLoading,
    user,
    isAuthenticated,
    canAccess: !isLoading && (
      (!allowedStates.requireAuth || isAuthenticated) &&
      (!allowedStates.requireProfile || user?.profileCompleted) &&
      (!allowedStates.requireInterview || user?.interviewCompleted)
    )
  };
}

/**
 * Get the next step in onboarding flow
 */
export function useNextOnboardingStep() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return { loading: true, nextStep: null };
  if (!isAuthenticated) return { loading: false, nextStep: "/" };
  if (!user?.profileCompleted) return { loading: false, nextStep: "/profile-setup" };
  if (!user?.interviewCompleted) return { loading: false, nextStep: "/interactive-interview" };
  return { loading: false, nextStep: "/dashboard" };
}
