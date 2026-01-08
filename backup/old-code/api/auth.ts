// lib/api/auth.ts

import { apiGet, apiPost, type ApiEnvelope, setToken, clearAuth } from "@/lib/api";
import type { Affectation, Election, LoginCredentials, LoginData } from "@/types/auth";

export function electionsFromAffectations(affectations: Affectation[]): Election[] {
  const map = new Map<number, Election>();

  for (const a of affectations || []) {
    // 1) format recommandé: affectation.election = {id, nom, type...}
    const e = (a as any)?.election;
    if (e && typeof e.id === "number") {
      map.set(e.id, e as Election);
      continue;
    }

    // 2) format aplati: election_id + election_nom + election_type...
    const id = Number((a as any)?.election_id);
    if (Number.isFinite(id) && id > 0) {
      const fallback: Election = {
        id,
        code: (a as any)?.election_code,
        nom: (a as any)?.election_nom ?? `Élection ${id}`,
        type: (a as any)?.election_type ?? "legislative",
        date_scrutin: (a as any)?.date_scrutin ?? null,
      };
      map.set(id, fallback);
    }
  }

  return Array.from(map.values());
}

export function extractAffectations(payload: any): Affectation[] {
  const a =
    payload?.data?.affectations ??
    payload?.affectations ??
    payload?.data?.data?.affectations ??
    [];
  return Array.isArray(a) ? a : [];
}

export function extractElections(payload: any): Election[] {
  const e =
    payload?.data?.elections ??
    payload?.elections ??
    payload?.data?.data?.elections ??
    [];
  return Array.isArray(e) ? e : [];
}

export const authApi = {
  async login(credentials: LoginCredentials) {
    const res = await apiPost<ApiEnvelope<LoginData>>("/login", credentials, { noAuth: true });

    const token =
      (res as any)?.data?.token ||
      (res as any)?.token ||
      (res as any)?.access_token ||
      (res as any)?.data?.access_token;

    if (token) setToken(token, !!credentials.remember);
    return res;
  },

  async logout() {
    try {
      await apiPost<ApiEnvelope<any>>("/logout", undefined);
    } catch {
      // ignore
    } finally {
      clearAuth();
    }
  },

  me() {
    return apiGet<ApiEnvelope<any>>("/me");
  },

  myElections() {
    // si ton backend n’a pas /me/elections, laisse tomber, on dérive depuis affectations
    return apiGet<ApiEnvelope<any>>("/me/elections");
  },
};
