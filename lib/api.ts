/**
 * API Client - CENA Bénin (Next.js proxy -> Laravel)
 *
 * ✅ Plus de CORS: on appelle toujours /api/v1/... (same-origin)
 * ✅ Token stocké en cookie (au lieu de localStorage)
 * ✅ activeElectionId stocké en cookie
 * ✅ Injecte automatiquement X-Election-Id sur les requêtes si dispo
 */

export interface ApiEnvelope<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  error?: string;
}

const API_VERSION = "/api/v1";

type CookieDays = number | "session";

function isBrowser() {
  return typeof document !== "undefined";
}

function setCookie(name: string, value: string, days: CookieDays = "session") {
  if (!isBrowser()) return;

  const base = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`;

  if (days === "session") {
    document.cookie = base;
    return;
  }

  const maxAge = Math.floor(days * 24 * 60 * 60);
  document.cookie = `${base}; Max-Age=${maxAge}`;
}

function deleteCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// ------------------ TOKEN ------------------
export function getToken(): string | null {
  return getCookie("cena_auth_token");
}

export function setToken(token: string, remember = false) {
  // remember=true => 30 jours, sinon cookie de session
  setCookie("cena_auth_token", token, remember ? 30 : "session");
}

export function clearToken() {
  deleteCookie("cena_auth_token");
}

// ------------------ ELECTION ACTIVE ------------------
export function getActiveElectionId(): number | null {
  const v = getCookie("cena_active_election_id");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function getActiveElectionType(): string | null {
  return getCookie("cena_active_election_type");
}

export function setActiveElection(electionId: number, electionType?: string) {
  setCookie("cena_active_election_id", String(electionId), 7);
  if (electionType) setCookie("cena_active_election_type", electionType, 7);
}

export function clearActiveElection() {
  deleteCookie("cena_active_election_id");
  deleteCookie("cena_active_election_type");
}

// ------------------ CLEAR ALL ------------------
export function clearAuth() {
  clearToken();
  clearActiveElection();
}

// ------------------ CORE FETCH ------------------
export interface ApiOptions {
  noAuth?: boolean;
  headers?: Record<string, string>;
  timeout?: number;
}

function buildUrl(endpoint: string) {
  if (endpoint.startsWith("http")) return endpoint;
  if (endpoint.startsWith(API_VERSION)) return endpoint;
  if (endpoint.startsWith("/api/")) return endpoint;
  return `${API_VERSION}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit & ApiOptions = {}
): Promise<T> {
  const {
    noAuth = false,
    headers: customHeaders = {},
    timeout = 30000,
    ...fetchOptions
  } = options;

  const url = buildUrl(endpoint);

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...customHeaders,
  };

  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  // Content-Type seulement si body JSON (sinon FormData laisse le browser gérer)
  if (!isFormData && fetchOptions.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Auth
  if (!noAuth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  // ✅ Contexte élection (si dispo)
  const activeElectionId = getActiveElectionId();
  if (activeElectionId) {
    headers["X-Election-Id"] = String(activeElectionId);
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

    if (!res.ok) {
      // cas logout: token invalide => on considère OK côté UI
      if (endpoint === "/logout" && res.status === 401) {
        return { success: true, message: "Déconnexion locale" } as any;
      }

      const msg =
        data?.message ||
        data?.error ||
        rawText?.slice(0, 250) ||
        `API ${res.status} ${res.statusText}`;

      throw new Error(`API ${res.status} sur ${url}\n${msg}`);
    }

    if (res.status === 204) return { success: true } as any;
    if (data === null && rawText) return rawText as any;

    return data as T;
  } catch (e: any) {
    clearTimeout(timeoutId);
    if (endpoint === "/logout") {
      return { success: true, message: "Déconnexion locale" } as any;
    }
    if (e?.name === "AbortError") throw new Error(`Timeout API: ${url}`);
    throw e;
  }
}

export const apiGet = <T = any>(
  endpoint: string,
  params?: Record<string, any>,
  options: ApiOptions = {}
) => {
  const query = params
    ? `?${new URLSearchParams(params as any).toString()}`
    : "";
  return apiFetch<T>(`${endpoint}${query}`, { method: "GET", ...options });
};

export const apiPost = <T = any>(
  endpoint: string,
  body?: any,
  options: ApiOptions = {}
) => {
  return apiFetch<T>(endpoint, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
    ...options,
  });
};

export const apiPut = <T = any>(
  endpoint: string,
  body?: any,
  options: ApiOptions = {}
) => {
  return apiFetch<T>(endpoint, {
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
    ...options,
  });
};

export const apiDelete = <T = any>(endpoint: string, options: ApiOptions = {}) =>
  apiFetch<T>(endpoint, { method: "DELETE", ...options });

// ------------------ API HELPERS (exports) ------------------
export const apiLogin = (payload: {
  email: string;
  password: string;
  remember?: boolean;
}) => apiPost<ApiEnvelope<any>>("/login", payload, { noAuth: true });

export const apiLogout = () => apiPost<ApiEnvelope<any>>("/logout", undefined);

export const apiMe = () => apiGet<ApiEnvelope<any>>("/me");

// ✅ ALIAS demandé par ton code
export const apiMyElections = () => apiGet<ApiEnvelope<any>>("/me/elections");

// ------------------ FONCTIONS "METIER" ------------------
export async function login(payload: {
  email: string;
  password: string;
  remember?: boolean;
}) {
  const res = await apiPost<ApiEnvelope>("/login", payload, { noAuth: true });

  const token =
    (res as any)?.data?.token ||
    (res as any)?.token ||
    (res as any)?.access_token ||
    (res as any)?.data?.access_token;

  if (!token) throw new Error("Login OK mais token introuvable (attendu: data.token)");

  setToken(token, !!payload.remember);
  return res;
}

export async function logout() {
  try {
    await apiPost<ApiEnvelope>("/logout", {});
  } finally {
    clearAuth();
  }
}

export async function me() {
  return apiGet<ApiEnvelope>("/me");
}

export async function myElections() {
  return apiGet<ApiEnvelope>("/me/elections");
}

export default {
  fetch: apiFetch,
  get: apiGet,
  post: apiPost,
  put: apiPut,
  delete: apiDelete,
  login,
  logout,
  me,
  myElections,
  apiLogin,
  apiLogout,
  apiMe,
  apiMyElections,
  setActiveElection,
  getActiveElectionId,
  getActiveElectionType,
  clearActiveElection,
  clearAuth,
};
