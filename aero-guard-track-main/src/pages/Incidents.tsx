import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Download, Eye, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SITES, ENTITIES } from "@/data/mock";
import { INCIDENT_TYPE_LABELS } from "@/types";
import IncidentFormDialog from "@/components/incidents/IncidentFormDialog";
import { useIncidents, useDeleteIncident, type DbIncident } from "@/hooks/useIncidents";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  reported: "bg-sst-blue/10 text-sst-blue",
  under_investigation: "bg-sst-orange/10 text-sst-orange",
  analyzed: "bg-sst-green/10 text-sst-green",
  closed: "bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  reported: "Déclaré",
  under_investigation: "Enquête",
  analyzed: "Analysé",
  closed: "Clôturé",
};

export default function Incidents() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<DbIncident | null>(null);
  const { data: incidents = [], isLoading } = useIncidents();
  const deleteIncident = useDeleteIncident();

  const handleEdit = (inc: DbIncident) => {
    setEditingIncident(inc);
    setFormOpen(true);
  };

  const handleOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) setEditingIncident(null);
  };

  const filtered = incidents.filter((inc) => {
    const matchSearch = inc.description.toLowerCase().includes(search.toLowerCase()) ||
      inc.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || inc.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Incidents</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Gestion des événements SST</p>
        </div>
        <Button className="bg-accent text-accent-foreground hover:bg-sst-orange-light gap-2" onClick={() => { setEditingIncident(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4" />
          Nouveau
        </Button>
        <IncidentFormDialog open={formOpen} onOpenChange={handleOpenChange} incident={editingIncident} />
      </div>

      {/* Filters bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher un incident…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-9 w-[150px] text-xs"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="draft">Brouillon</SelectItem>
            <SelectItem value="reported">Déclaré</SelectItem>
            <SelectItem value="under_investigation">Enquête</SelectItem>
            <SelectItem value="analyzed">Analysé</SelectItem>
            <SelectItem value="closed">Clôturé</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {/* Table */}
      <motion.div className="bg-card border border-border rounded-xl overflow-hidden" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="table-header text-left px-4 py-3">Date</th>
                  <th className="table-header text-left px-4 py-3">Type</th>
                  <th className="table-header text-left px-4 py-3">Lieu</th>
                  <th className="table-header text-left px-4 py-3">Site</th>
                  <th className="table-header text-left px-4 py-3">Entité</th>
                  <th className="table-header text-center px-4 py-3">Arrêt</th>
                  <th className="table-header text-center px-4 py-3">Jours</th>
                  <th className="table-header text-left px-4 py-3">Statut</th>
                  <th className="table-header text-center px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inc, i) => {
                  const site = SITES.find((s) => s.id === inc.site_id);
                  const entity = ENTITIES.find((e) => e.id === inc.entity_id);
                  const incType = inc.type as keyof typeof INCIDENT_TYPE_LABELS;
                  return (
                    <motion.tr key={inc.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                      <td className="px-4 py-3 text-xs font-medium">{inc.date}</td>
                      <td className="px-4 py-3">
                        <span className={`badge-status text-[10px] ${
                          inc.type.includes("with_stop") ? "bg-sst-red/10 text-sst-red" :
                          inc.type === "near_miss" ? "bg-sst-yellow/10 text-sst-yellow" :
                          inc.type === "hazardous_situation" ? "bg-sst-purple/10 text-sst-purple" :
                          "bg-sst-orange/10 text-sst-orange"
                        }`}>
                          {INCIDENT_TYPE_LABELS[incType]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate">{inc.location}</td>
                      <td className="px-4 py-3 text-xs">{site?.name || inc.site_id}</td>
                      <td className="px-4 py-3 text-xs font-medium">{entity?.code || inc.entity_id}</td>
                      <td className="px-4 py-3 text-center">
                        {inc.stop_work ? <span className="w-2 h-2 rounded-full bg-sst-red inline-block" /> : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-3 text-center text-xs font-medium">{inc.days_lost > 0 ? inc.days_lost : "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`badge-status text-[10px] ${STATUS_COLORS[inc.status]}`}>{STATUS_LABELS[inc.status]}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            className="w-7 h-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                            onClick={() => handleEdit(inc)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            className="w-7 h-7 rounded-md hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                            onClick={() => {
                              if (confirm("Supprimer cet incident ?")) {
                                deleteIncident.mutate(inc.id);
                              }
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <div className="px-4 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground">
          {filtered.length} incident(s) trouvé(s)
        </div>
      </motion.div>
    </div>
  );
}
