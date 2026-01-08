"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { LoginPayload, LoginResponse, MeResponse, ElectionsResponse } from "@/types/api.types";
import { apiLogin, apiLogout, apiMe, apiMyElections, ApiError } from "@/lib/api.client";
import { useAuthStore } from "@/store/auth";

export function useLogin() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const setElections = useAuthStore((s) => s.setElections);

  return useMutation<LoginResponse, ApiError, LoginPayload>({
    mutationFn: async (payload) => {
      console.log("[HOOK] useLogin - input:", payload);
      return apiLogin(payload);
    },
    onSuccess: async (res) => {
      console.log("[HOOK] useLogin - success:", res);

      const user = (res as any)?.data?.user ?? (res as any)?.user ?? null;
      const elections = (res as any)?.data?.elections ?? (res as any)?.elections ?? [];

      if (user) setUser(user);
      if (Array.isArray(elections)) setElections(elections);

      await qc.invalidateQueries({ queryKey: ["me"] });
      await qc.invalidateQueries({ queryKey: ["my-elections"] });

      toast.success(res?.message || "Connexion réussie");
    },
    onError: (err) => {
      console.error("[HOOK] useLogin - error:", err);
      toast.error(err?.message || "Erreur de connexion");
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return useMutation<any, ApiError, void>({
    mutationFn: async () => apiLogout(),
    onSuccess: async () => {
      clearAuth();
      await qc.clear();
      toast.success("Déconnecté");
    },
    onError: (err) => {
      clearAuth();
      toast.error(err?.message || "Erreur de déconnexion");
    },
  });
}

export function useMe(enabled = true) {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery<MeResponse, ApiError>({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await apiMe();
      const user = (res as any)?.data?.user ?? (res as any)?.user ?? null;
      if (user) setUser(user);
      return res;
    },
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}

export function useMyElections(enabled = true) {
  const setElections = useAuthStore((s) => s.setElections);

  return useQuery<ElectionsResponse, ApiError>({
    queryKey: ["my-elections"],
    queryFn: async () => {
      const res = await apiMyElections();
      const list = (res as any)?.data?.elections ?? (res as any)?.elections ?? [];
      if (Array.isArray(list)) setElections(list);
      return res;
    },
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}
