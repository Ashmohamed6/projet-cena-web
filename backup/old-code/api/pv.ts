import type {
  CreatePVInput,
  CreatePVOutput,
  CheckPVExistantInput,
  CheckPVExistantOutput,
  ValidatePVOutput,
  PVsOutput,
  PVOutput,
} from "@/types/api";

const API_BASE = "/api/v1/pv";

export async function createPV(input: CreatePVInput): Promise<CreatePVOutput> {
  console.log("[API] createPV - input:", input);

  const response = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] createPV - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to create PV");
  }

  return data;
}

export async function checkPVExistant(
  input: CheckPVExistantInput
): Promise<CheckPVExistantOutput> {
  console.log("[API] checkPVExistant - input:", input);

  const params = new URLSearchParams({
    election_id: input.election_id.toString(),
    poste_vote_id: input.poste_vote_id.toString(),
  });

  const response = await fetch(`${API_BASE}/check-existant?${params}`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] checkPVExistant - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to check PV existant");
  }

  return data;
}

export async function validatePV(id: number): Promise<ValidatePVOutput> {
  console.log("[API] validatePV - id:", id);

  const response = await fetch(`${API_BASE}/${id}/valider`, {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] validatePV - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to validate PV");
  }

  return data;
}

export async function getPVs(): Promise<PVsOutput> {
  console.log("[API] getPVs");

  const response = await fetch(API_BASE, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getPVs - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch PVs");
  }

  return data;
}

export async function getPV(id: number): Promise<PVOutput> {
  console.log("[API] getPV - id:", id);

  const response = await fetch(`${API_BASE}/${id}`, {
    credentials: "include",
  });

  const data = await response.json();
  console.log("[API] getPV - response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch PV");
  }

  return data;
}