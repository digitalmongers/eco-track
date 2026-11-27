"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { homeEnergyService } from "@/lib/home-energy/service";
import type { HomeEnergyInput } from "@/lib/home-energy/types";

export const HOME_ENERGY_LOGS_KEY = ["home-energy", "logs"] as const;

export function useEnergyLogs() {
  return useQuery({
    queryKey: HOME_ENERGY_LOGS_KEY,
    queryFn: () => homeEnergyService.listLogs(),
    staleTime: 30_000,
  });
}

export function useCreateEnergyLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: HomeEnergyInput) => homeEnergyService.createLog(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: HOME_ENERGY_LOGS_KEY });
      toast.success(`Logged "${created.input.label}" (${created.result.totalMonthlyKg} kg CO₂e)`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not save reading.");
    },
  });
}

export function useUpdateEnergyLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: HomeEnergyInput }) =>
      homeEnergyService.updateLog(id, input),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: HOME_ENERGY_LOGS_KEY });
      toast.success(`Updated "${updated.input.label}"`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not update reading.");
    },
  });
}

export function useDeleteEnergyLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => homeEnergyService.deleteLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HOME_ENERGY_LOGS_KEY });
      toast.success("Energy reading removed.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not delete reading.");
    },
  });
}

export function useResetEnergyLogs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => homeEnergyService.resetToSampleData(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HOME_ENERGY_LOGS_KEY });
      toast.success("Sample 6-month household energy history loaded.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not load sample data.");
    },
  });
}

export function useClearEnergyLogs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => homeEnergyService.clearAllLogs(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HOME_ENERGY_LOGS_KEY });
      toast.info("All energy logs cleared.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not clear logs.");
    },
  });
}
