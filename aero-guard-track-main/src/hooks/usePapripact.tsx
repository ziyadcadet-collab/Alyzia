import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface Papripact {
  id: string;
  entity_id: string;
  site_id: string;
  year: number;
  status: string;
  employer_name: string;
  address: string;
  activity_description: string;
  headcount: number;
  designated_person: string;
  actors: string;
  orientations_bilan: string;
  orientations_programme: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PapripactWorkUnit {
  id: string;
  papripact_id: string;
  unit_number: string;
  name: string;
  jobs: string;
  staff_count: number;
}

export interface PapripactMeasure {
  id: string;
  papripact_id: string;
  section: string;
  work_unit: string;
  risk_family: string;
  dangerous_situation: string;
  residual_risk: number | null;
  measure_type: string;
  measure_description: string;
  objectives: string;
  responsible: string;
  resources: string;
  deadline: string;
  cost: number | null;
  advancement_status: string;
  comments: string;
}

export function usePapripacts() {
  return useQuery({
    queryKey: ["papripacts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("papripacts").select("*").order("year", { ascending: false });
      if (error) throw error;
      return data as Papripact[];
    },
  });
}

export function usePapripactDetail(id: string | null) {
  return useQuery({
    queryKey: ["papripact", id],
    enabled: !!id,
    queryFn: async () => {
      const [papRes, wuRes, mRes] = await Promise.all([
        supabase.from("papripacts").select("*").eq("id", id!).single(),
        supabase.from("papripact_work_units").select("*").eq("papripact_id", id!).order("unit_number"),
        supabase.from("papripact_measures").select("*").eq("papripact_id", id!),
      ]);
      if (papRes.error) throw papRes.error;
      return {
        papripact: papRes.data as Papripact,
        workUnits: (wuRes.data || []) as PapripactWorkUnit[],
        measures: (mRes.data || []) as PapripactMeasure[],
      };
    },
  });
}

export function useCreatePapripact() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (data: Omit<Papripact, "id" | "created_by" | "created_at" | "updated_at">) => {
      const { data: res, error } = await supabase.from("papripacts").insert({ ...data, created_by: user!.id }).select().single();
      if (error) throw error;
      return res;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["papripacts"] }); toast.success("PAPRIPACT créé"); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdatePapripact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Papripact> & { id: string }) => {
      const { error } = await supabase.from("papripacts").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, v) => { qc.invalidateQueries({ queryKey: ["papripacts"] }); qc.invalidateQueries({ queryKey: ["papripact", v.id] }); toast.success("PAPRIPACT mis à jour"); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeletePapripact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("papripacts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["papripacts"] }); toast.success("PAPRIPACT supprimé"); },
    onError: (e: Error) => toast.error(e.message),
  });
}

// Measures CRUD
export function useAddMeasure() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<PapripactMeasure, "id">) => {
      const { error } = await supabase.from("papripact_measures").insert(data);
      if (error) throw error;
    },
    onSuccess: (_, v) => { qc.invalidateQueries({ queryKey: ["papripact", v.papripact_id] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateMeasure() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<PapripactMeasure> & { id: string }) => {
      const { error } = await supabase.from("papripact_measures").update(data).eq("id", id);
      if (error) throw error;
      return data;
    },
    onSuccess: (d) => { qc.invalidateQueries({ queryKey: ["papripacts"] }); if (d?.papripact_id) qc.invalidateQueries({ queryKey: ["papripact", d.papripact_id] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteMeasure() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, papripact_id }: { id: string; papripact_id: string }) => {
      const { error } = await supabase.from("papripact_measures").delete().eq("id", id);
      if (error) throw error;
      return papripact_id;
    },
    onSuccess: (pid) => { qc.invalidateQueries({ queryKey: ["papripact", pid] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

// Work Units CRUD
export function useAddWorkUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<PapripactWorkUnit, "id">) => {
      const { error } = await supabase.from("papripact_work_units").insert(data);
      if (error) throw error;
      return data;
    },
    onSuccess: (d) => { qc.invalidateQueries({ queryKey: ["papripact", d.papripact_id] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateWorkUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<PapripactWorkUnit> & { id: string }) => {
      const { error } = await supabase.from("papripact_work_units").update(data).eq("id", id);
      if (error) throw error;
      return data;
    },
    onSuccess: (d) => { if (d?.papripact_id) qc.invalidateQueries({ queryKey: ["papripact", d.papripact_id] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteWorkUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, papripact_id }: { id: string; papripact_id: string }) => {
      const { error } = await supabase.from("papripact_work_units").delete().eq("id", id);
      if (error) throw error;
      return papripact_id;
    },
    onSuccess: (pid) => { qc.invalidateQueries({ queryKey: ["papripact", pid] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}
