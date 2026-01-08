import type {
  DashboardStatsOutput,
  ResultatsOutput,
  ParticipationOutput,
  ProgressionOutput,
  CartographieOutput,
  RepartitionSiegesOutput,
  PartisOutput,
  PartiOutput,
  CirconscriptionsDetailOutput,
  CirconscriptionDetailOutput,
} from "@/types/api";

const API_BASE = "/api/v1/dashboard";

type ElectionType = "legislative" | "communale" | "presidentielle";

export async function getDashboardStats(
  type: ElectionType
): Promise<DashboardStatsOutput> {
  console.log("[API] getDashboardStats - type:", type);

  const response = await fetch(`${API_BASE}/${type}/stats`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardStats - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard stats");
  }

  return data;
}

export async function getDashboardResultats(
  type: ElectionType
): Promise<ResultatsOutput> {
  console.log("[API] getDashboardResultats - type:", type);

  const response = await fetch(`${API_BASE}/${type}/resultats`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardResultats - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard resultats");
  }

  return data;
}

export async function getDashboardParticipation(
  type: ElectionType
): Promise<ParticipationOutput> {
  console.log("[API] getDashboardParticipation - type:", type);

  const response = await fetch(`${API_BASE}/${type}/participation`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardParticipation - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard participation");
  }

  return data;
}

export async function getDashboardProgression(
  type: ElectionType
): Promise<ProgressionOutput> {
  console.log("[API] getDashboardProgression - type:", type);

  const response = await fetch(`${API_BASE}/${type}/progression`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardProgression - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard progression");
  }

  return data;
}

export async function getDashboardCartographie(
  type: ElectionType
): Promise<CartographieOutput> {
  console.log("[API] getDashboardCartographie - type:", type);

  const response = await fetch(`${API_BASE}/${type}/cartographie`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardCartographie - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard cartographie");
  }

  return data;
}

export async function getDashboardRepartitionSieges(): Promise<RepartitionSiegesOutput> {
  console.log("[API] getDashboardRepartitionSieges");

  const response = await fetch(`${API_BASE}/legislative/repartition-sieges`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardRepartitionSieges - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch repartition sieges");
  }

  return data;
}

export async function getDashboardPartis(): Promise<PartisOutput> {
  console.log("[API] getDashboardPartis");

  const response = await fetch(`${API_BASE}/legislative/partis`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardPartis - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch partis");
  }

  return data;
}

export async function getDashboardParti(id: number): Promise<PartiOutput> {
  console.log("[API] getDashboardParti - id:", id);

  const response = await fetch(`${API_BASE}/legislative/partis/${id}`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardParti - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch parti");
  }

  return data;
}

export async function getDashboardCirconscriptions(): Promise<CirconscriptionsDetailOutput> {
  console.log("[API] getDashboardCirconscriptions");

  const response = await fetch(`${API_BASE}/legislative/circonscriptions`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDashboardCirconscriptions - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch circonscriptions");
  }

  return data;
}

export async function getDashboardCirconscription(
  id: number
): Promise<CirconscriptionDetailOutput> {
  console.log("[API] getDashboardCirconscription - id:", id);

  const response = await fetch(
    `${API_BASE}/legislative/circonscriptions/${id}`,
    {
      credentials: "include",
    }
  );

  const data = await response.json();
  console.log("[API] getDashboardCirconscription - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch circonscription");
  }

  return data;
}