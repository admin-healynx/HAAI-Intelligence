"use client";

import { trpc } from "@/lib/trpc";
import { useAuthStore } from "@/store/authStore";

export function useProfile() {
  const user = useAuthStore((s) => s.user);

  const profileQuery = trpc.profile.get.useQuery(undefined, {
    enabled: !!user,
    staleTime: 60 * 1000,
  });

  const utils = trpc.useUtils();

  const invalidate = () => utils.profile.get.invalidate();

  // Mutations
  const updateBasicInfo = trpc.profile.updateBasicInfo.useMutation({
    onSuccess: invalidate,
  });

  const updateSkills = trpc.profile.updateSkills.useMutation({
    onSuccess: invalidate,
  });

  const updateEducation = trpc.profile.updateEducation.useMutation({
    onSuccess: invalidate,
  });

  const updateProjects = trpc.profile.updateProjects.useMutation({
    onSuccess: invalidate,
  });

  const updateCertifications = trpc.profile.updateCertifications.useMutation({
    onSuccess: invalidate,
  });

  const addExperience = trpc.profile.addExperience.useMutation({
    onSuccess: invalidate,
  });

  const updateExperience = trpc.profile.updateExperience.useMutation({
    onSuccess: invalidate,
  });

  const deleteExperience = trpc.profile.deleteExperience.useMutation({
    onSuccess: invalidate,
  });

  const enhanceBullets = trpc.profile.enhanceBullets.useMutation({
    onSuccess: invalidate,
  });

  const enhanceSummary = trpc.profile.enhanceSummary.useMutation({
    onSuccess: invalidate,
  });

  const getAtsScore = trpc.profile.getAtsScore.useMutation({
    onSuccess: invalidate,
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    refetch: profileQuery.refetch,
    // Mutations
    updateBasicInfo,
    updateSkills,
    updateEducation,
    updateProjects,
    updateCertifications,
    addExperience,
    updateExperience,
    deleteExperience,
    enhanceBullets,
    enhanceSummary,
    getAtsScore,
  };
}
