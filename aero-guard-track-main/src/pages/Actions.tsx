import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, Download, Trash2, Pencil, Save, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITES, ENTITIES } from "@/data/mock";
import { ACTION_STATUS_LABELS, PRIORITY_LABELS, STOP_LEVEL_LABELS } from "@/types";
import { useActions, useDeleteAction, useUpdateAction, type DbAction } from "@/hooks/useActions";
import { useIncidents } from "@/hooks/useIncidents";

const STATUS_COLORS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-sst-blue/10 text-sst-blue",
  completed: "bg-sst-green/10 text-sst-green",
  overdue: "bg-sst-red/10 text-sst-red",
  cancelled: "bg-muted text-muted-foreground",
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: "bg-sst-red/10 text-sst-red",
  high: "bg-sst-orange/10 text-sst-orange",
  medium: "bg-sst-yellow/10 text-sst-yellow",
  low: "bg-sst-green/10 text-sst-green",
};

export default function Actions() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tab, setTab] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<DbAction>>({});
  const { data: actions = [], isLoading } = useActions();
  const { data: incidents = [] } = useIncidents();
  const deleteAction = useDeleteAction();
  const updateAction = useUpdateAction();

  const filtered = useMemo(() => {
    let list = actions.filter((a) => {
      const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
    if (tab === "by_incident") {
      // Group handled in rendering
    }
    return list;
  }, [actions, search, statusFilter, tab]);

  // Group actions by incident
  const byIncident = useMemo(() => {
    const groups: Record<string, DbAction[]> = {};
    filtered.forEach(a => {
      const key = a.linked_incident_id || "no_incident";
      if (!groups[key]) groups[key] = [];
      groups[key].push(a);
    });
    return groups;
  }, [filtered]);

  // Group by entity
  const byEntity = useMemo(() => {
    const groups: Record<string, DbAction[]> = {};
    filtered.forEach(a => {
      const key = a.entity_id || "unknown";
      if (!groups[key]) groups[key] = [];
      groups[key].push(a);
    });
    return groups;
  }, [filtered]);

  // Group by date (month)
  const byDate = useMemo(() => {
    const groups: Record<string, DbAction[]> = {};
    filtered.forEach(a => {
      const inc = a.linked_incident_id ? incidents.find(i => i.id === a.linked_incident_id) : null;
      const dateStr = inc?.date || a.created_at.slice(0, 10);
      const month = dateStr.slice(0, 7); // YYYY-MM
      if (!groups[month]) groups[month] = [];
      groups[month].push(a);
    });
    return Object.fromEntries(Object.entries(groups).sort(([a], [b]) => b.localeCompare(a)));
  }, [filtered, incidents]);

  const startEdit = (act: DbAction) => {
    setEditingId(act.id);
    setEditForm({
      title: act.title,
      description: act.description,
      owner_name: act.owner_name,
      due_date: act.due_date,
      cost: act.cost,
      status: act.status,
      priority: act.priority,
    });
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateAction.mutate({ id: editingId, ...editForm } as any, {
      onSuccess: () => setEditingId(null),
    });
  };

  const renderRow = (act: DbAction, i: number) => {
    const site = SITES.find((s) => s.id === act.site_id);
    const entity = ENTITIES.find((e) => e.id === act.entity_id);
    const isEdit = editingId === act.id;

    return (
      <motion.tr key={act.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
        <td className="px-4 py-3">
          {isEdit ? (
            <Input value={editForm.title || ""} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} className="h-7 text-xs" />
          ) : (
            <div className="text-xs font-medium text-foreground max-w-[300px]">{act.title}</div>
          )}
          {!isEdit && act.description && (
            <div className="text-[10px] text-muted-foreground mt-0.5 max-w-[300px] truncate">{act.description}</div>
          )}
        </td>
        <td className="px-4 py-3">
          <span className="badge-status text-[10px] bg-primary/10 text-primary">
            {STOP_LEVEL_LABELS[act.stop_level] || act.stop_level}
          </span>
        </td>
        <td className="px-4 py-3">
          {isEdit ? (
            <Select value={editForm.priority || act.priority} onValueChange={v => setEditForm(f => ({ ...f, priority: v as any }))}>
              <SelectTrigger className="h-7 text-[10px] w-[100px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">Critique</SelectItem>
                <SelectItem value="high">Haute</SelectItem>
                <SelectItem value="medium">Moyenne</SelectItem>
                <SelectItem value="low">Basse</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <span className={`badge-status text-[10px] ${PRIORITY_COLORS[act.priority] || ""}`}>
              {PRIORITY_LABELS[act.priority] || act.priority}
            </span>
          )}
        </td>
        <td className="px-4 py-3">
          {isEdit ? (
            <Input value={editForm.owner_name || ""} onChange={e => setEditForm(f => ({ ...f, owner_name: e.target.value }))} className="h-7 text-xs w-[120px]" />
          ) : (
            <span className="text-xs">{act.owner_name || "À assigner"}</span>
          )}
        </td>
        <td className="px-4 py-3 text-xs">{site?.name || act.site_id}</td>
        <td className="px-4 py-3 text-xs font-medium">{entity?.code || act.entity_id}</td>
        <td className="px-4 py-3">
          {isEdit ? (
            <Input type="date" value={editForm.due_date || ""} onChange={e => setEditForm(f => ({ ...f, due_date: e.target.value }))} className="h-7 text-xs w-[130px]" />
          ) : (
            <span className="text-xs font-medium">{act.due_date || "—"}</span>
          )}
        </td>
        <td className="px-4 py-3 text-right">
          {isEdit ? (
            <Input type="number" value={editForm.cost ?? ""} onChange={e => setEditForm(f => ({ ...f, cost: e.target.value ? Number(e.target.value) : null }))} className="h-7 text-xs w-[80px] text-right" />
          ) : (
            <span className="text-xs font-medium">{act.cost ? `${Number(act.cost).toLocaleString("fr-FR")} €` : "—"}</span>
          )}
        </td>
        <td className="px-4 py-3">
          {isEdit ? (
            <Select value={editForm.status || act.status} onValueChange={v => setEditForm(f => ({ ...f, status: v as any }))}>
              <SelectTrigger className="h-7 text-[10px] w-[110px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="not_started">Non démarré</SelectItem>
                <SelectItem value="in_progress">En cours</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
                <SelectItem value="overdue">En retard</SelectItem>
                <SelectItem value="cancelled">Annulé</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <span className={`badge-status text-[10px] ${STATUS_COLORS[act.status] || ""}`}>
              {ACTION_STATUS_LABELS[act.status] || act.status}
            </span>
          )}
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex items-center justify-center gap-1">
            {isEdit ? (
              <>
                <button className="w-7 h-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground" onClick={() => setEditingId(null)}>
                  <X className="w-3.5 h-3.5" />
                </button>
                <button className="w-7 h-7 rounded-md hover:bg-sst-green/10 flex items-center justify-center text-muted-foreground hover:text-sst-green" onClick={saveEdit}>
                  <Check className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <button className="w-7 h-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors" onClick={() => startEdit(act)}>
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  className="w-7 h-7 rounded-md hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                  onClick={() => { if (confirm("Supprimer cette action ?")) deleteAction.mutate(act.id); }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </td>
      </motion.tr>
    );
  };

  const tableHeader = (
    <thead>
      <tr className="border-b border-border bg-muted/40">
        <th className="table-header text-left px-4 py-3">Action</th>
        <th className="table-header text-left px-4 py-3">Niveau STOP</th>
        <th className="table-header text-left px-4 py-3">Priorité</th>
        <th className="table-header text-left px-4 py-3">Responsable</th>
        <th className="table-header text-left px-4 py-3">Site</th>
        <th className="table-header text-left px-4 py-3">Entité</th>
        <th className="table-header text-left px-4 py-3">Échéance</th>
        <th className="table-header text-right px-4 py-3">Coût</th>
        <th className="table-header text-left px-4 py-3">Statut</th>
        <th className="table-header text-center px-4 py-3">Actions</th>
      </tr>
    </thead>
  );

  const renderGroupedTable = (groups: Record<string, DbAction[]>, labelFn: (key: string) => string) => (
    <div className="space-y-4">
      {Object.entries(groups).map(([key, acts]) => (
        <div key={key} className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-muted/40 border-b border-border">
            <h3 className="text-xs font-semibold text-foreground">{labelFn(key)}</h3>
            <p className="text-[10px] text-muted-foreground">{acts.length} action(s)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              {tableHeader}
              <tbody>{acts.map((a, i) => renderRow(a, i))}</tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Plan d'actions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Actions correctives et préventives issues des analyses AT</p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher une action…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-9 w-[150px] text-xs"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="not_started">Non démarré</SelectItem>
            <SelectItem value="in_progress">En cours</SelectItem>
            <SelectItem value="overdue">En retard</SelectItem>
            <SelectItem value="completed">Terminé</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="all" className="text-xs">Toutes</TabsTrigger>
          <TabsTrigger value="by_incident" className="text-xs">Par accident</TabsTrigger>
          <TabsTrigger value="by_entity" className="text-xs">Par entité</TabsTrigger>
          <TabsTrigger value="by_date" className="text-xs">Par date</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <motion.div className="bg-card border border-border rounded-xl overflow-hidden" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <p className="text-sm">Aucune action pour le moment.</p>
                  <p className="text-xs mt-1">Les actions seront créées automatiquement lors des analyses AT.</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  {tableHeader}
                  <tbody>{filtered.map((a, i) => renderRow(a, i))}</tbody>
                </table>
              )}
            </div>
            <div className="px-4 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground">
              {filtered.length} action(s)
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="by_incident">
          {renderGroupedTable(byIncident, (key) => {
            if (key === "no_incident") return "Actions sans incident lié";
            const inc = incidents.find(i => i.id === key);
            return inc ? `${inc.date} – ${inc.description.slice(0, 80)}…` : key.slice(0, 8);
          })}
        </TabsContent>

        <TabsContent value="by_entity">
          {renderGroupedTable(byEntity, (key) => {
            const entity = ENTITIES.find(e => e.id === key);
            return entity ? `${entity.code} – ${entity.name}` : key;
          })}
        </TabsContent>

        <TabsContent value="by_date">
          {renderGroupedTable(byDate, (key) => {
            const [y, m] = key.split("-");
            const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
            return `${months[parseInt(m) - 1]} ${y}`;
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}