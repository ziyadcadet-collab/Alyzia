import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, AlertTriangle, CheckCircle, Clock, ChevronRight, Lightbulb, GitBranch, Trash2, Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SITES, ENTITIES, ACTIVITIES } from "@/data/mock";
import { INCIDENT_TYPE_LABELS, STOP_LEVEL_LABELS } from "@/types";
import { useFilters } from "@/hooks/useFilters";
import { useIncidents } from "@/hooks/useIncidents";
import { useAnalyses, useDeleteAnalysis, useUpdateAnalysis } from "@/hooks/useAnalyses";
import type { DbIncident } from "@/hooks/useIncidents";
import type { DbAnalysis } from "@/hooks/useAnalyses";

export default function Analysis() {
  const { filters } = useFilters();
  const { data: allIncidents = [] } = useIncidents();
  const { data: analyses = [] } = useAnalyses();
  const deleteAnalysis = useDeleteAnalysis();
  const updateAnalysis = useUpdateAnalysis();
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<DbAnalysis>>({});

  let incidents = allIncidents.filter(
    (inc) => inc.type === "at_with_stop" || inc.type === "at_without_stop" || inc.status === "under_investigation" || inc.status === "analyzed"
  );
  if (filters.siteId) incidents = incidents.filter((i) => i.site_id === filters.siteId);
  if (filters.entityId) incidents = incidents.filter((i) => i.entity_id === filters.entityId);

  const selected = incidents.find((i) => i.id === selectedIncidentId);
  const analysis = selected ? analyses.find(a => a.incident_id === selected.id) : null;

  const startEdit = () => {
    if (!analysis) return;
    setEditData({
      chronology: analysis.chronology || "",
      ishikawa_material: analysis.ishikawa_material || "",
      ishikawa_human: analysis.ishikawa_human || "",
      ishikawa_method: analysis.ishikawa_method || "",
      ishikawa_environment: analysis.ishikawa_environment || "",
      ishikawa_management: analysis.ishikawa_management || "",
    });
    setEditing(true);
  };

  const saveEdit = () => {
    if (!analysis) return;
    updateAnalysis.mutate({ id: analysis.id, ...editData }, {
      onSuccess: () => setEditing(false),
    });
  };

  if (selected && analysis) {
    const site = SITES.find((s) => s.id === selected.site_id);
    const entity = ENTITIES.find((e) => e.id === selected.entity_id);
    const activity = ACTIVITIES.find((a) => a.id === selected.activity_id);
    const fiveWhys = (analysis.five_whys as any[] || []);
    const stopRecs = (analysis.stop_recommendations as any[] || []);
    const facts = (analysis.facts as string[] || []);

    return (
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => { setSelectedIncidentId(null); setEditing(false); }} className="text-xs gap-1">← Retour</Button>
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Brain className="w-5 h-5 text-sst-purple" />
              Analyse AT – {selected.id.slice(0, 8)}
            </h1>
            <p className="text-xs text-muted-foreground">
              {site?.code} · {entity?.code} · {activity?.name || "—"} · {selected.date}
            </p>
          </div>
          <div className="ml-auto flex gap-1.5">
            {editing ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="gap-1 text-xs"><X className="w-3.5 h-3.5" />Annuler</Button>
                <Button size="sm" onClick={saveEdit} disabled={updateAnalysis.isPending} className="gap-1 text-xs"><Save className="w-3.5 h-3.5" />Enregistrer</Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={startEdit} className="gap-1 text-xs"><Pencil className="w-3.5 h-3.5" />Modifier</Button>
                <Button size="sm" variant="destructive" onClick={() => {
                  if (confirm("Supprimer cette analyse AT ?")) {
                    deleteAnalysis.mutate(analysis.id, { onSuccess: () => setSelectedIncidentId(null) });
                  }
                }} className="gap-1 text-xs"><Trash2 className="w-3.5 h-3.5" />Supprimer</Button>
              </>
            )}
          </div>
        </div>

        {/* Incident summary */}
        <motion.div className="bg-card border border-border rounded-xl p-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start gap-3">
            <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${selected.stop_work ? "bg-sst-red" : "bg-sst-orange"}`} />
            <div>
              <p className="text-sm font-medium text-foreground">{INCIDENT_TYPE_LABELS[selected.type as keyof typeof INCIDENT_TYPE_LABELS]}</p>
              <p className="text-xs text-muted-foreground mt-1">{selected.description}</p>
              <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                <span>📍 {selected.location}</span>
                {selected.injury_type && <span>🩹 {selected.injury_type}</span>}
                {selected.stop_work && <span>🚫 {selected.days_lost}j arrêt</span>}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Chronology */}
        <motion.div className="bg-card border border-border rounded-xl p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Chronologie des faits
          </h3>
          {editing ? (
            <Textarea value={editData.chronology || ""} onChange={(e) => setEditData(d => ({ ...d, chronology: e.target.value }))} rows={4} className="text-xs" />
          ) : (
            <p className="text-xs text-muted-foreground whitespace-pre-line">{analysis.chronology || "—"}</p>
          )}
        </motion.div>

        {/* Facts */}
        {facts.length > 0 && (
          <motion.div className="bg-card border border-border rounded-xl p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-sst-green" />
              Faits établis
            </h3>
            <ul className="space-y-1.5">
              {facts.map((f, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-2">
                  <span className="text-sst-green mt-0.5">✓</span> {f}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Ishikawa */}
        <motion.div className="bg-card border border-border rounded-xl p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-sst-purple" />
            Causes identifiées (Ishikawa 5M)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {([
              { key: "ishikawa_material", label: "🔧 Matériel", color: "text-sst-blue" },
              { key: "ishikawa_human", label: "👤 Humain", color: "text-sst-orange" },
              { key: "ishikawa_method", label: "📋 Méthode", color: "text-sst-purple" },
              { key: "ishikawa_environment", label: "🌍 Environnement", color: "text-sst-green" },
              { key: "ishikawa_management", label: "🏢 Management", color: "text-sst-yellow" },
            ] as const).map(cat => (
              <div key={cat.key} className="space-y-1">
                <h4 className={`text-xs font-semibold uppercase tracking-wider ${cat.color}`}>{cat.label}</h4>
                {editing ? (
                  <Textarea value={(editData as any)[cat.key] || ""} onChange={(e) => setEditData(d => ({ ...d, [cat.key]: e.target.value }))} rows={3} className="text-xs" />
                ) : (
                  <p className="text-xs text-muted-foreground whitespace-pre-line">{(analysis as any)[cat.key] || "—"}</p>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* 5 Whys */}
        {fiveWhys.length > 0 && (
          <motion.div className="bg-card border border-border rounded-xl p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-sst-purple" />
              5 Pourquoi
            </h3>
            <div className="space-y-3">
              {fiveWhys.map((w: any, i: number) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">{i + 1}</div>
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-medium text-foreground">{w.why}</p>
                    <p className="text-xs text-muted-foreground">{w.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recommendations */}
        {stopRecs.length > 0 && (
          <motion.div className="bg-card border border-border rounded-xl p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-sst-yellow" />
              Actions recommandées (Hiérarchie STOP)
            </h3>
            <div className="space-y-2">
              {stopRecs.map((r: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    r.stop_level === "substitution" ? "bg-sst-green/10 text-sst-green" :
                    r.stop_level === "technical" ? "bg-sst-blue/10 text-sst-blue" :
                    r.stop_level === "organizational" ? "bg-sst-purple/10 text-sst-purple" :
                    "bg-sst-orange/10 text-sst-orange"
                  }`}>
                    {STOP_LEVEL_LABELS[r.stop_level as keyof typeof STOP_LEVEL_LABELS] || r.stop_level}
                  </span>
                  <span className="text-xs flex-1">{r.action}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    r.priority === "critical" ? "bg-sst-red/10 text-sst-red" : r.priority === "high" ? "bg-sst-orange/10 text-sst-orange" : "bg-muted text-muted-foreground"
                  }`}>
                    {r.priority === "critical" ? "Critique" : r.priority === "high" ? "Haute" : "Moyenne"}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // List view
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analyse AT</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Sélectionnez un incident pour consulter l'analyse : chronologie, causes, 5 Pourquoi, Ishikawa, recommandations STOP
        </p>
      </div>

      {/* Dashboard summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-2xl font-bold text-foreground">{incidents.length}</p>
          <p className="text-xs text-muted-foreground">Incidents à analyser</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-sst-green">{analyses.length}</p>
          <p className="text-xs text-muted-foreground">Analyses réalisées</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-sst-red">{incidents.filter(i => i.stop_work).reduce((s, i) => s + i.days_lost, 0)}</p>
          <p className="text-xs text-muted-foreground">Jours perdus (total)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {incidents.map((inc, i) => {
          const entity = ENTITIES.find((e) => e.id === inc.entity_id);
          const site = SITES.find((s) => s.id === inc.site_id);
          const hasAnalysis = analyses.some(a => a.incident_id === inc.id);
          return (
            <motion.div key={inc.id}
              className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:border-accent/40 transition-colors"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              onClick={() => setSelectedIncidentId(inc.id)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-sst-purple/10 flex items-center justify-center shrink-0">
                  <Brain className="w-[18px] h-[18px] text-sst-purple" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">{INCIDENT_TYPE_LABELS[inc.type as keyof typeof INCIDENT_TYPE_LABELS]}</p>
                  <p className="text-[10px] text-muted-foreground">{inc.date} · {site?.code} · {entity?.code}</p>
                </div>
                {hasAnalysis ? <CheckCircle className="w-4 h-4 text-sst-green shrink-0" /> : <Clock className="w-4 h-4 text-sst-orange shrink-0" />}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{inc.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5 flex-wrap">
                  {hasAnalysis && <span className="px-2 py-0.5 rounded text-[9px] font-medium bg-sst-green/10 text-sst-green">Analyse disponible</span>}
                  {!hasAnalysis && <span className="px-2 py-0.5 rounded text-[9px] font-medium bg-sst-orange/10 text-sst-orange">En attente</span>}
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {incidents.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Brain className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun incident à analyser</p>
          <p className="text-xs mt-1">Créez un incident pour déclencher l'analyse AT automatique</p>
        </div>
      )}
    </div>
  );
}