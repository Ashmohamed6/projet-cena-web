"use client";

import { create } from "zustand";
import {
  login as apiLogin,
  logout as apiLogout,
  me as apiMe,
  myElections as apiMyElections,
  getToken,
  getActiveElectionId,
  getActiveElectionType,
  setActiveElection as setActiveElectionCookie,
  clearActiveElection as clearActiveElectionCookie,
  clearAuth,
} from "@/lib/api";

type ElectionType = "legislative" | "communale" | "presidentielle" | string;

export type Election = {
  id: number;
  code?: string;
  nom: string;
  type: ElectionType;
  date_scrutin?: string | null;
};

export type User = {
  id?: number;
  nom?: string;
  prenoms?: string;
  email?: string;
  photo?: string | null;
};

type LoginPayload = { email: string; password: string; remember?: boolean };

type AuthState = {
  user: User | null;
  token: string | null;

  elections: Election[];
  activeElectionId: number | null;
  activeElectionType: string | null;

  loading: boolean;
  error: string | null;

  clearError: () => void;

  login: (payload: LoginPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;

  setActiveElection: (electionId: number, electionType?: string) => void;
  clearActiveElection: () => void;
};

function normalizeElectionList(payload: any): Election[] {
  // On accepte plusieurs formats backend possibles
  const candidates =
    payload?.data?.affectations ??
    payload?.affectations ??
    payload?.data ??
    payload;

  if (Array.isArray(candidates)) return candidates as Election[];
  return [];
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: getToken(),

  elections: [],
  activeElectionId: getActiveElectionId(),
  activeElectionType: getActiveElectionType(),

  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  login: async (payload) => {
    set({ loading: true, error: null });
    try {
      const res: any = await apiLogin(payload);

      // login() dans lib/api.ts set le cookie token
      // ici on relit depuis cookie pour être sûr
      const token = getToken();

      const user = res?.data?.user ?? res?.data?.utilisateur ?? null;
      const elections = normalizeElectionList(res);

      set({
        token,
        user,
        elections,
        loading: false,
        error: null,
      });

      return true;
    } catch (e: any) {
      set({
        loading: false,
        error: e?.message || "Erreur de connexion",
      });
      return false;
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      await apiLogout(); // appelle backend + clear cookies (via lib/api.ts)
    } finally {
      // sécurité: on purge tout côté front
      clearAuth();
      set({
        user: null,
        token: null,
        elections: [],
        activeElectionId: null,
        activeElectionType: null,
        loading: false,
      });
    }
  },

  checkAuth: async () => {
    const token = getToken();
    if (!token) {
      set({
        user: null,
        token: null,
        elections: [],
        activeElectionId: null,
        activeElectionType: null,
        loading: false,
      });
      return;
    }

    set({ loading: true, error: null, token });

    try {
      // 1) user
      const meRes: any = await apiMe();
      const user = meRes?.data?.user ?? meRes?.data ?? null;

      // 2) elections (si endpoint dispo)
      let elections: Election[] = [];
      try {
        const elRes: any = await apiMyElections();
        elections = normalizeElectionList(elRes);
      } catch {
        // pas bloquant
        elections = get().elections ?? [];
      }

      set({
        user,
        elections: Array.isArray(elections) ? elections : [],
        token,
        activeElectionId: getActiveElectionId(),
        activeElectionType: getActiveElectionType(),
        loading: false,
      });
    } catch (e: any) {
      // token invalide => purge
      clearAuth();
      set({
        user: null,
        token: null,
        elections: [],
        activeElectionId: null,
        activeElectionType: null,
        loading: false,
        error: e?.message || "Session expirée",
      });
    }
  },

  setActiveElection: (electionId, electionType) => {
    setActiveElectionCookie(electionId, electionType);
    set({
      activeElectionId: electionId,
      activeElectionType: electionType ?? getActiveElectionType(),
    });
  },

  clearActiveElection: () => {
    clearActiveElectionCookie();
    set({ activeElectionId: null, activeElectionType: null });
  },
}));
