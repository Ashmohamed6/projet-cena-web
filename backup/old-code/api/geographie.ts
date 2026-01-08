import type {
  DepartementsOutput,
  CirconscriptionsOutput,
  CommunesOutput,
  ArrondissementsOutput,
  VillagesQuartiersOutput,
  CentresVoteOutput,
  PostesVoteOutput,
} from "@/types/api";

const API_BASE = "/api/v1/geographie";

export async function getDepartements(): Promise<DepartementsOutput> {
  console.log("[API] getDepartements");

  const response = await fetch(`${API_BASE}/departements`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getDepartements - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch departements");
  }

  return data;
}

export async function getCirconscriptions(): Promise<CirconscriptionsOutput> {
  console.log("[API] getCirconscriptions");

  const response = await fetch(`${API_BASE}/circonscriptions`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getCirconscriptions - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch circonscriptions");
  }

  return data;
}

export async function getCommunes(): Promise<CommunesOutput> {
  console.log("[API] getCommunes");

  const response = await fetch(`${API_BASE}/communes`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getCommunes - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch communes");
  }

  return data;
}

export async function getArrondissements(): Promise<ArrondissementsOutput> {
  console.log("[API] getArrondissements");

  const response = await fetch(`${API_BASE}/arrondissements`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getArrondissements - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch arrondissements");
  }

  return data;
}

export async function getVillagesQuartiers(): Promise<VillagesQuartiersOutput> {
  console.log("[API] getVillagesQuartiers");

  const response = await fetch(`${API_BASE}/villages-quartiers`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getVillagesQuartiers - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch villages-quartiers");
  }

  return data;
}

export async function getCentresVote(): Promise<CentresVoteOutput> {
  console.log("[API] getCentresVote");

  const response = await fetch(`${API_BASE}/centres-vote`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getCentresVote - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch centres-vote");
  }

  return data;
}

export async function getPostesVote(): Promise<PostesVoteOutput> {
  console.log("[API] getPostesVote");

  const response = await fetch(`${API_BASE}/postes-vote`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getPostesVote - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch postes-vote");
  }

  return data;
}