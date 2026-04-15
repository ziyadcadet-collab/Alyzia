import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type DbIncident = Tables<"incidents">;

export function useIncidents() {
  return useQuery({
    queryKey: ["incidents"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incidents")
        .select("*")
        .order("date", { ascending: false });
      if (error) throw error;
      return data as DbIncident[];
    },
  });
}

export function useCreateIncident() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (incident: Omit<TablesInsert<"incidents">, "created_by">) => {
      if (!user) throw new Error("Non authentifié");
      const { data, error } = await supabase
        .from("incidents")
        .insert({ ...incident, created_by: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      toast({ title: "Incident déclaré", description: "L'incident a été enregistré avec succès." });
      // Trigger AT analysis in background
      triggerAnalysis(data);
    },
    onError: (err: Error) => {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
  });
}

async function triggerAnalysis(incident: DbIncident) {
  try {
    const { data, error } = await supabase.functions.invoke("analyze-incident", {
      body: { incident },
    });
    if (error) {
      console.error("Auto-analysis failed:", error);
      return;
    }
    if (data?.analysis) {
      // 1. Save the AT analysis
      const { data: analysisRow, error: insertError } = await supabase.from("at_analyses").insert({
        incident_id: incident.id,
        created_by: incident.created_by,
        ai_generated: true,
        chronology: data.analysis.chronology || "",
        facts: data.analysis.facts || [],
        five_whys: data.analysis.five_whys || [],
        ishikawa_material: data.analysis.ishikawa_material || "",
        ishikawa_human: data.analysis.ishikawa_human || "",
        ishikawa_method: data.analysis.ishikawa_method || "",
        ishikawa_environment: data.analysis.ishikawa_environment || "",
        ishikawa_management: data.analysis.ishikawa_management || "",
        stop_recommendations: data.analysis.stop_recommendations || [],
        status: "draft",
      }).select().single();
      if (insertError) {
        console.error("Failed to save analysis:", insertError);
        return;
      }

      // 2. Auto-create actions from STOP recommendations
      const recs = data.analysis.stop_recommendations as Array<{
        action: string;
        stop_level: string;
        priority: string;
      }> || [];
      if (recs.length > 0 && analysisRow) {
        const actionsToInsert = recs.map((rec) => ({
          title: rec.action,
          description: "",
          stop_level: rec.stop_level as "substitution" | "technical" | "organizational" | "ppe_training",
          priority: rec.priority as "critical" | "high" | "medium" | "low",
          status: "not_started" as const,
          site_id: incident.site_id,
          entity_id: incident.entity_id,
          created_by: incident.created_by,
          linked_incident_id: incident.id,
          linked_analysis_id: analysisRow.id,
          owner_name: "À assigner",
        }));
        const { error: actionsError } = await supabase.from("actions").insert(actionsToInsert);
        if (actionsError) console.error("Failed to create actions:", actionsError);
      }
    }
  } catch (e) {
    console.error("Analysis trigger error:", e);
  }
}
export function useUpdateIncident() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<TablesInsert<"incidents">>) => {
      const { data, error } = await supabase
        .from("incidents")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      toast({ title: "Incident mis à jour", description: "Les modifications ont été enregistrées." });
    },
    onError: (err: Error) => {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteIncident() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("incidents").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      toast({ title: "Incident supprimé" });
    },
    onError: (err: Error) => {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
  });
}