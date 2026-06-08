"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { useAuthStore } from "@/store/authStore";

export function useAuth() {
  const { user, isLoading, setUser, setLoading, logout } = useAuthStore();
  const router = useRouter();

  // Bootstrap — check session on mount
  const meQuery = trpc.auth.me.useQuery(undefined, {
    enabled: true,
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (meQuery.isSuccess && meQuery.data) {
      setUser({
        id: meQuery.data.id,
        phone: meQuery.data.phone,
        email: meQuery.data.email,
        name: meQuery.data.name,
        profile: meQuery.data.profile as any,
      });
    } else if (meQuery.isError) {
      setLoading(false);
    }
  }, [meQuery.isSuccess, meQuery.isError, meQuery.data, setUser, setLoading]);

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      logout();
      router.push("/login");
    },
  });

  return {
    user,
    isLoading: meQuery.isLoading,
    isAuthenticated: !!user,
    logout: () => logoutMutation.mutate(),
  };
}

export function useRequireAuth() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  return { user, isLoading };
}
