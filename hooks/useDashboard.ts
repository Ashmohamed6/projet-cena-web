import { useQuery } from "@tanstack/react-query";
import * as dashboardApi from "@/lib/api/dashboard";

type ElectionType = "legislative" | "communale" | "presidentielle";

export function useDashboardStats(type: ElectionType) {
  return useQuery({
    queryKey: ["dashboard", type, "stats"],
    queryFn: () => dashboardApi.getDashboardStats(type),
    staleTime: 30 * 1000,
  });
}

export function useDashboardResultats(type: ElectionType) {
  return useQuery({
    queryKey: ["dashboard", type, "resultats"],
    queryFn: () => dashboardApi.getDashboardResultats(type),
    staleTime: 30 * 1000,
  });
}

export function useDashboardParticipation(type: ElectionType) {
  return useQuery({
    queryKey: ["dashboard", type, "participation"],
    queryFn: () => dashboardApi.getDashboardParticipation(type),
    staleTime: 30 * 1000,
  });
}

export function useDashboardProgression(type: ElectionType) {
  return useQuery({
    queryKey: ["dashboard", type, "progression"],
    queryFn: () => dashboardApi.getDashboardProgression(type),
    staleTime: 30 * 1000,
  });
}

export function useDashboardCartographie(type: ElectionType) {
  return useQuery({
    queryKey: ["dashboard", type, "cartographie"],
    queryFn: () => dashboardApi.getDashboardCartographie(type),
    staleTime: 30 * 1000,
  });
}

export function useDashboardRepartitionSieges() {
  return useQuery({
    queryKey: ["dashboard", "legislative", "repartition-sieges"],
    queryFn: () => dashboardApi.getDashboardRepartitionSieges(),
    staleTime: 30 * 1000,
  });
}

export function useDashboardPartis() {
  return useQuery({
    queryKey: ["dashboard", "legislative", "partis"],
    queryFn: () => dashboardApi.getDashboardPartis(),
    staleTime: 60 * 1000,
  });
}

export function useDashboardParti(id: number) {
  return useQuery({
    queryKey: ["dashboard", "legislative", "partis", id],
    queryFn: () => dashboardApi.getDashboardParti(id),
    staleTime: 60 * 1000,
    enabled: id > 0,
  });
}

export function useDashboardCirconscriptions() {
  return useQuery({
    queryKey: ["dashboard", "legislative", "circonscriptions"],
    queryFn: () => dashboardApi.getDashboardCirconscriptions(),
    staleTime: 60 * 1000,
  });
}

export function useDashboardCirconscription(id: number) {
  return useQuery({
    queryKey: ["dashboard", "legislative", "circonscriptions", id],
    queryFn: () => dashboardApi.getDashboardCirconscription(id),
    staleTime: 60 * 1000,
    enabled: id > 0,
  });
}