import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type DbAnnualReport = Tables<"annual_reports">;

export function useAnnualReports() {
  return useQuery({
    queryKey: ["annual_reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("annual_reports")
        .select("*")
        .order("year", { ascending: false });
      if (error) throw error;
      return data as DbAnnualReport[];
    },
  });
}

export function useCreateAnnualReport() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (report: Omit<TablesInsert<"annual_reports">, "created_by">) => {
      if (!user) throw new Error("Non authentifié");
      const { data, error } = await supabase
        .from("annual_reports")
        .insert({ ...report, created_by: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["annual_reports"] });
      toast({ title: "Bilan créé", description: "Le bilan a été enregistré." });
    },
    onError: (err: Error) => {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateAnnualReport() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<DbAnnualReport> & { id: string }) => {
      const { error } = await supabase
        .from("annual_reports")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["annual_reports"] });
    },
    onError: (err: Error) => {
      toast({ title: "Erreur sauvegarde", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteAnnualReport() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("annual_reports").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["annual_reports"] });
      toast({ title: "Bilan supprimé" });
    },
    onError: (err: Error) => {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
  });
}
