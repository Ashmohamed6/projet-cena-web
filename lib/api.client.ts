/**
 * API Client - CENA Bénin (Next.js Frontend)
 * ✅ Appelle uniquement /api/v1/... (proxy Next)
 * ✅ Token géré côté serveur (cookie HTTPOnly) → jamais lu/stocké côté JS
 * ✅ Cookies envoyés automatiquement (credentials: "include")
 */

import type {
  ApiEnvelope,
  LoginPayload,
  LoginResponse,
  MeResponse,
  ElectionsResponse,
  UpdateProfilePayload,
  ChangePasswordPayload,
  DashboardStatsResponse,
  DashboardResultatsResponse,
  DashboardParticipationResponse,
  DashboardProgressionResponse,
  DashboardCartographieResponse,
  DashboardRepartitionSiegesResponse,
  CreatePVPayload,
} from "@/types/api.types";

import { useAuthStore } from "@/store/auth";

const API_VERSION = "/api/v1";
const AUTH_PRESENT_COOKIE = "cena_auth_present";

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export class ApiError extends Error {
  status: number;
  payload?: any;

  constructor(message: string, status: number, payload?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiOptions {
  headers?: Record<string, string>;
  timeout?: number;
  skipRedirectOn401?: boolean;
}

function buildUrl(endpoint: string) {
  if (endpoint.startsWith("http")) return endpoint;
  if (endpoint.startsWith(API_VERSION)) return endpoint;
  if (endpoint.startsWith("/api/")) return endpoint;
  return `${API_VERSION}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
}

let redirected401 = false;

function maybeRedirect401(options?: ApiOptions) {
  if (!isBrowser()) return;
  if (options?.skipRedirectOn401) return;
  if (redirected401) return;
  if (window.location.pathname.startsWith("/login")) return;

  redirected401 = true;
  const currentPath = window.location.pathname + window.location.search;
  window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit & ApiOptions = {}
): Promise<T> {
  const { 
    headers: customHeaders = {}, 
    timeout = 30000, 
    skipRedirectOn401 = false, // ⚠️ Non utilisé maintenant
    ...fetchOptions 
  } = options;

  const url = buildUrl(endpoint);

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...customHeaders,
  };

  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  if (!isFormData && fetchOptions.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
      credentials: "include",
    });

    clearTimeout(timeoutId);

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    let data: any = null;
    let rawText = "";

    if (isJson) {
      data = await res.json().catch(() => null);
    } else {
      rawText = await res.text().catch(() => "");
    }

    // ✅ SIMPLIFIÉ : Laisser les composants React gérer les erreurs
    if (!res.ok) {
      const msg =
        data?.message ||
        data?.error ||
        rawText?.slice(0, 250) ||
        `API ${res.status} ${res.statusText}`;

      throw new Error(msg);
    }

    if (res.status === 204) return { success: true } as any;
    if (data === null && rawText) return rawText as any;

    return data as T;
  } catch (e: any) {
    clearTimeout(timeoutId);
    if (e?.name === "AbortError") throw new Error(`Timeout API: ${url}`);
    throw e;
  }
}

export const apiGet = <T = any>(endpoint: string, params?: Record<string, any>, options: ApiOptions = {}) => {
  const query = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  return apiFetch<T>(`${endpoint}${query}`, { method: "GET" }, options);
};

export const apiPost = <T = any>(endpoint: string, payload?: any, options: ApiOptions = {}) =>
  apiFetch<T>(
    endpoint,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    },
    options
  );

export const apiPut = <T = any>(endpoint: string, payload?: any, options: ApiOptions = {}) =>
  apiFetch<T>(
    endpoint,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    },
    options
  );

export const apiDelete = <T = any>(endpoint: string, options: ApiOptions = {}) =>
  apiFetch<T>(endpoint, { method: "DELETE" }, options);

// Compat legacy (NE RETOURNE PAS LE TOKEN)
export function getToken(): string | null {
  const flag = getCookie(AUTH_PRESENT_COOKIE);
  return flag === "1" ? "present" : null;
}
export function setToken(_token: string, _remember = false) {
  console.warn("[CENA] setToken() désactivé: token en cookie HTTPOnly côté serveur.");
}
export function clearToken() {
  console.warn("[CENA] clearToken() désactivé: utilisez logout() pour déconnecter.");
}

// Election context (UI)
export function getActiveElectionId(): number | null {
  return useAuthStore.getState().activeElectionId;
}
export function getActiveElectionType(): string | null {
  return useAuthStore.getState().activeElectionType;
}
export function setActiveElection(electionId: number, electionType?: string) {
  useAuthStore.getState().setActiveElection(electionId, electionType);
}
export function clearActiveElection() {
  useAuthStore.getState().clearActiveElection();
}
export function clearAuth() {
  useAuthStore.getState().clearAuth();
}

// Endpoints
export const apiLogin = (payload: LoginPayload) =>
  apiPost<LoginResponse>("/login", payload, { skipRedirectOn401: true });

export const apiLogout = () =>
  apiPost<ApiEnvelope>("/logout", undefined, { skipRedirectOn401: true });

export const apiMe = () => apiGet<MeResponse>("/me");
export const apiMyElections = () => apiGet<ElectionsResponse>("/me/elections");

export const apiUpdateProfile = (payload: UpdateProfilePayload) => apiPut<ApiEnvelope>("/me/profile", payload);
export const apiChangePassword = (payload: ChangePasswordPayload) => apiPut<ApiEnvelope>("/me/password", payload);

// Dashboard
export const apiDashboardStats = (type: "legislative" | "communale" | "presidentielle") =>
  apiGet<DashboardStatsResponse>(`/dashboard/${type}/stats`);
export const apiDashboardResultats = (type: "legislative" | "communale" | "presidentielle") =>
  apiGet<DashboardResultatsResponse>(`/dashboard/${type}/resultats`);
export const apiDashboardParticipation = (type: "legislative" | "communale" | "presidentielle") =>
  apiGet<DashboardParticipationResponse>(`/dashboard/${type}/participation`);
export const apiDashboardProgression = (type: "legislative" | "communale" | "presidentielle") =>
  apiGet<DashboardProgressionResponse>(`/dashboard/${type}/progression`);
export const apiDashboardCartographie = (type: "legislative" | "communale" | "presidentielle") =>
  apiGet<DashboardCartographieResponse>(`/dashboard/${type}/cartographie`);
export const apiDashboardRepartitionSieges = () =>
  apiGet<DashboardRepartitionSiegesResponse>(`/dashboard/legislative/repartition-sieges`);

// PV
export const apiCreatePV = (payload: CreatePVPayload) => apiPost<ApiEnvelope>("/pv", payload);

export async function login(payload: LoginPayload) {
  return apiLogin(payload);
}
export async function logout() {
  try {
    await apiLogout();
  } finally {
    clearAuth();
  }
}

export default {
  apiFetch,
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  apiLogin,
  apiLogout,
  apiMe,
  apiMyElections,
  apiUpdateProfile,
  apiChangePassword,
  apiDashboardStats,
  apiDashboardResultats,
  apiDashboardParticipation,
  apiDashboardProgression,
  apiDashboardCartographie,
  apiDashboardRepartitionSieges,
  apiCreatePV,
  setActiveElection,
  getActiveElectionId,
  getActiveElectionType,
  clearActiveElection,
  clearAuth,
  getToken,
  setToken,
  clearToken,
};
