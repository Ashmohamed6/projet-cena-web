import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as pvApi from "@/lib/api/pv";
import type { CreatePVInput, CheckPVExistantInput } from "@/types/api";

export function useCreatePV() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePVInput) => {
      console.log("[HOOK] useCreatePV - input:", input);
      return pvApi.createPV(input);
    },
    onSuccess: (data) => {
      console.log("[HOOK] useCreatePV - success:", data);
      queryClient.invalidateQueries({ queryKey: ["pvs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => {
      console.error("[HOOK] useCreatePV - error:", error);
    },
  });
}

export function useCheckPVExistant(input: CheckPVExistantInput) {
  return useQuery({
    queryKey: ["pv-check", input.election_id, input.poste_vote_id],
    queryFn: () => {
      console.log("[HOOK] useCheckPVExistant - input:", input);
      return pvApi.checkPVExistant(input);
    },
    enabled: input.election_id > 0 && input.poste_vote_id > 0,
  });
}

export function useValidatePV() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => {
      console.log("[HOOK] useValidatePV - id:", id);
      return pvApi.validatePV(id);
    },
    onSuccess: (data) => {
      console.log("[HOOK] useValidatePV - success:", data);
      queryClient.invalidateQueries({ queryKey: ["pvs"] });
      queryClient.invalidateQueries({ queryKey: ["pv"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => {
      console.error("[HOOK] useValidatePV - error:", error);
    },
  });
}

export function usePVs() {
  return useQuery({
    queryKey: ["pvs"],
    queryFn: () => {
      console.log("[HOOK] usePVs");
      return pvApi.getPVs();
    },
  });
}

export function usePV(id: number) {
  return useQuery({
    queryKey: ["pv", id],
    queryFn: () => {
      console.log("[HOOK] usePV - id:", id);
      return pvApi.getPV(id);
    },
    enabled: id > 0,
  });
}