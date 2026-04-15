import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { FileText, Plus, Eye, Trash2, ArrowLeft, PlusCircle, X, Save, Upload, Image, FileIcon, Pencil, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ENTITIES, SITES } from "@/data/mock";
import { RISK_FAMILIES, MEASURE_TYPES, ADVANCEMENT_STATUSES } from "@/data/risk-families";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  usePapripacts, usePapripactDetail, useCreatePapripact, useUpdatePapripact, useDeletePapripact,
  useAddMeasure, useUpdateMeasure, useDeleteMeasure, useAddWorkUnit, useUpdateWorkUnit, useDeleteWorkUnit,
  type PapripactMeasure, type PapripactWorkUnit,
} from "@/hooks/usePapripact";

const STATUS_STYLES: Record<string, { label: string; cls: string }> = {
  draft: { label: "Brouillon", cls: "bg-muted text-muted-foreground" },
  in_progress: { label: "En cours", cls: "bg-sst-blue/10 text-sst-blue" },
  completed: { label: "Terminé", cls: "bg-sst-green/10 text-sst-green" },
};

const YEARS = Array.from({ length: 12 }, (_, i) => 2024 + i);

// ─── Create Dialog ──────────────────────────────────────
function CreatePapripactDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreatePapripact();
  const [form, setForm] = useState({
    entity_id: "", site_id: "", year: new Date().getFullYear(),
    employer_name: "ALYZIA", address: "", activity_description: "",
    headcount: 0, designated_person: "", actors: "",
    orientations_bilan: "", orientations_programme: "", status: "draft",
  });

  const handleSubmit = () => {
    if (!form.entity_id || !form.site_id) return;
    create.mutate(form, { onSuccess: () => { setOpen(false); setForm({ ...form, entity_id: "", site_id: "" }); } });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-accent text-accent-foreground hover:bg-sst-orange-light gap-2">
          <Plus className="w-4 h-4" /> Nouveau PAPRIPACT
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un PAPRIPACT</DialogTitle>
          <DialogDescription>Renseignez les informations de l'entité pour créer un nouveau PAPRIPACT.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Entité *</Label>
            <Select value={form.entity_id} onValueChange={(v) => setForm({ ...form, entity_id: v })}>
              <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{ENTITIES.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} – {e.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Site *</Label>
            <Select value={form.site_id} onValueChange={(v) => setForm({ ...form, site_id: v })}>
              <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{SITES.map((s) => <SelectItem key={s.id} value={s.id}>{s.code} – {s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Année *</Label>
            <Select value={String(form.year)} onValueChange={(v) => setForm({ ...form, year: +v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-60 overflow-y-auto">{YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Effectif</Label>
            <Input type="number" value={form.headcount} onChange={(e) => setForm({ ...form, headcount: +e.target.value })} />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label>Nom de l'employeur</Label>
            <Input value={form.employer_name} onChange={(e) => setForm({ ...form, employer_name: e.target.value })} />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label>Adresse</Label>
            <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label>Activité</Label>
            <Input value={form.activity_description} onChange={(e) => setForm({ ...form, activity_description: e.target.value })} />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label>Salarié(s) désigné(s) compétent(s)</Label>
            <Input value={form.designated_person} onChange={(e) => setForm({ ...form, designated_person: e.target.value })} />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label>Acteurs associés</Label>
            <Textarea value={form.actors} onChange={(e) => setForm({ ...form, actors: e.target.value })} rows={2} />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={create.isPending}>Créer</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Proof Upload ──────────────────────────────────────
function ProofUpload({ measureId, papripactId, existingProofs }: { measureId: string; papripactId: string; existingProofs: string[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const updateMeasure = useUpdateMeasure();
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${papripactId}/${measureId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("papripact-proofs").upload(path, file);
    if (error) { toast.error("Erreur upload: " + error.message); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from("papripact-proofs").getPublicUrl(path);
    const newProofs = [...existingProofs, urlData.publicUrl];
    updateMeasure.mutate({ id: measureId, proofs: newProofs, papripact_id: papripactId } as any);
    setUploading(false);
    toast.success("Preuve ajoutée");
  };

  const removeProof = (url: string) => {
    const newProofs = existingProofs.filter((p) => p !== url);
    updateMeasure.mutate({ id: measureId, proofs: newProofs, papripact_id: papripactId } as any);
  };

  const isImage = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" variant="outline" className="text-xs gap-1" onClick={() => fileRef.current?.click()} disabled={uploading}>
          <Upload className="w-3 h-3" /> {uploading ? "Envoi..." : "Ajouter preuve"}
        </Button>
        <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => { if (e.target.files?.[0]) upload(e.target.files[0]); e.target.value = ""; }} />
      </div>
      {existingProofs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {existingProofs.map((url, i) => (
            <div key={i} className="group relative border rounded-md p-1 flex items-center gap-1 bg-muted/50 text-xs max-w-[200px]">
              {isImage(url) ? <Image className="w-3 h-3 text-sst-blue shrink-0" /> : <FileIcon className="w-3 h-3 text-sst-orange shrink-0" />}
              <a href={url} target="_blank" rel="noreferrer" className="truncate text-sst-blue hover:underline">{url.split("/").pop()}</a>
              <button onClick={() => removeProof(url)} className="shrink-0 text-destructive hover:text-destructive/80"><X className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Add Measure Dialog ──────────────────────────────────────
function AddMeasureDialog({ papripactId, section, workUnits }: { papripactId: string; section: string; workUnits: PapripactWorkUnit[] }) {
  const [open, setOpen] = useState(false);
  const addMeasure = useAddMeasure();
  const emptyForm = {
    work_unit: "", risk_family: "", dangerous_situation: "", residual_risk: null as number | null,
    measure_type: "Organisationnel", measure_description: "", objectives: "",
    responsible: "", resources: "", deadline: "", cost: null as number | null,
    advancement_status: "en cours", comments: "",
  };
  const [m, setM] = useState(emptyForm);

  const submit = () => {
    addMeasure.mutate({ ...m, papripact_id: papripactId, section, proofs: [] } as any, {
      onSuccess: () => { setOpen(false); setM(emptyForm); },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1 text-xs">
          <PlusCircle className="w-3 h-3" /> Ajouter une mesure
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nouvelle mesure — {section === "bilan" ? "Bilan" : "Programme"}</DialogTitle>
          <DialogDescription>Remplissez les champs ci-dessous pour ajouter une mesure.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Unité de travail</Label>
            {workUnits.length > 0 ? (
              <Select value={m.work_unit} onValueChange={(v) => setM({ ...m, work_unit: v })}>
                <SelectTrigger><SelectValue placeholder="Sélectionner UT" /></SelectTrigger>
                <SelectContent>{workUnits.map((wu) => <SelectItem key={wu.id} value={wu.unit_number}>{wu.unit_number} – {wu.name}</SelectItem>)}</SelectContent>
              </Select>
            ) : (
              <Input value={m.work_unit} onChange={(e) => setM({ ...m, work_unit: e.target.value })} placeholder="Ex: UT 1" />
            )}
          </div>
          <div>
            <Label className="text-sm font-medium">Famille de risques</Label>
            <Select value={m.risk_family} onValueChange={(v) => setM({ ...m, risk_family: v })}>
              <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>{RISK_FAMILIES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label className="text-sm font-medium">Situation dangereuse</Label>
            <Textarea value={m.dangerous_situation} onChange={(e) => setM({ ...m, dangerous_situation: e.target.value })} rows={2} placeholder="Décrivez la situation dangereuse..." />
          </div>
          <div>
            <Label className="text-sm font-medium">Risque résiduel</Label>
            <Input type="number" value={m.residual_risk ?? ""} onChange={(e) => setM({ ...m, residual_risk: e.target.value ? +e.target.value : null })} placeholder="Score" />
          </div>
          <div>
            <Label className="text-sm font-medium">Type de mesure</Label>
            <Select value={m.measure_type} onValueChange={(v) => setM({ ...m, measure_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{MEASURE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label className="text-sm font-medium">Description de la mesure</Label>
            <Textarea value={m.measure_description} onChange={(e) => setM({ ...m, measure_description: e.target.value })} rows={2} placeholder="Décrivez la mesure..." />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label className="text-sm font-medium">Objectifs</Label>
            <Textarea value={m.objectives} onChange={(e) => setM({ ...m, objectives: e.target.value })} rows={2} placeholder="Objectifs visés..." />
          </div>
          <div>
            <Label className="text-sm font-medium">Responsable</Label>
            <Input value={m.responsible} onChange={(e) => setM({ ...m, responsible: e.target.value })} placeholder="Nom du responsable" />
          </div>
          <div>
            <Label className="text-sm font-medium">Ressources</Label>
            <Input value={m.resources} onChange={(e) => setM({ ...m, resources: e.target.value })} placeholder="Moyens alloués" />
          </div>
          <div>
            <Label className="text-sm font-medium">Délai</Label>
            <Input value={m.deadline} onChange={(e) => setM({ ...m, deadline: e.target.value })} placeholder="Ex: T1 2026" />
          </div>
          <div>
            <Label className="text-sm font-medium">Coût (€)</Label>
            <Input type="number" value={m.cost ?? ""} onChange={(e) => setM({ ...m, cost: e.target.value ? +e.target.value : null })} placeholder="0" />
          </div>
          <div>
            <Label className="text-sm font-medium">Avancement</Label>
            <Select value={m.advancement_status} onValueChange={(v) => setM({ ...m, advancement_status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ADVANCEMENT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-1 sm:col-span-2">
            <Label className="text-sm font-medium">Commentaires</Label>
            <Textarea value={m.comments} onChange={(e) => setM({ ...m, comments: e.target.value })} rows={2} placeholder="Remarques..." />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          <Button onClick={submit} disabled={addMeasure.isPending}>Ajouter</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Measures Table ──────────────────────────────────────
function MeasuresSection({ papripactId, section, measures, workUnits }: { papripactId: string; section: string; measures: PapripactMeasure[]; workUnits: PapripactWorkUnit[] }) {
  const [editId, setEditId] = useState<string | null>(null);
  const updateMeasure = useUpdateMeasure();
  const deleteMeasure = useDeleteMeasure();
  const filtered = measures.filter((m) => m.section === section);

  const [editData, setEditData] = useState<Partial<PapripactMeasure>>({});

  const startEdit = (m: PapripactMeasure) => { setEditId(m.id); setEditData(m); };
  const saveEdit = () => {
    if (!editId) return;
    updateMeasure.mutate({ id: editId, ...editData, papripact_id: papripactId }, { onSuccess: () => setEditId(null) });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          {section === "bilan" ? "Bilan (année écoulée)" : "Programme (année à venir)"}
        </h3>
        <AddMeasureDialog papripactId={papripactId} section={section} workUnits={workUnits} />
      </div>

      {/* Card layout for each measure */}
      {filtered.length === 0 ? (
        <div className="stat-card text-center py-8 text-muted-foreground">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucune mesure. Cliquez sur "Ajouter une mesure".</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) =>
            editId === m.id ? (
              <div key={m.id} className="stat-card border-accent/40 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Unité de travail</Label>
                    <Input className="text-sm" value={editData.work_unit ?? ""} onChange={(e) => setEditData({ ...editData, work_unit: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Famille de risques</Label>
                    <Select value={editData.risk_family ?? ""} onValueChange={(v) => setEditData({ ...editData, risk_family: v })}>
                      <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{RISK_FAMILIES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Situation dangereuse</Label>
                    <Textarea className="text-sm" value={editData.dangerous_situation ?? ""} onChange={(e) => setEditData({ ...editData, dangerous_situation: e.target.value })} rows={2} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Risque résiduel</Label>
                    <Input className="text-sm" type="number" value={editData.residual_risk ?? ""} onChange={(e) => setEditData({ ...editData, residual_risk: e.target.value ? +e.target.value : null })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Type</Label>
                    <Select value={editData.measure_type ?? ""} onValueChange={(v) => setEditData({ ...editData, measure_type: v })}>
                      <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{MEASURE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Description de la mesure</Label>
                    <Textarea className="text-sm" value={editData.measure_description ?? ""} onChange={(e) => setEditData({ ...editData, measure_description: e.target.value })} rows={2} />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Objectifs</Label>
                    <Textarea className="text-sm" value={editData.objectives ?? ""} onChange={(e) => setEditData({ ...editData, objectives: e.target.value })} rows={2} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Responsable</Label>
                    <Input className="text-sm" value={editData.responsible ?? ""} onChange={(e) => setEditData({ ...editData, responsible: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Ressources</Label>
                    <Input className="text-sm" value={editData.resources ?? ""} onChange={(e) => setEditData({ ...editData, resources: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Délai</Label>
                    <Input className="text-sm" value={editData.deadline ?? ""} onChange={(e) => setEditData({ ...editData, deadline: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Coût (€)</Label>
                    <Input className="text-sm" type="number" value={editData.cost ?? ""} onChange={(e) => setEditData({ ...editData, cost: e.target.value ? +e.target.value : null })} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Avancement</Label>
                    <Select value={editData.advancement_status ?? ""} onValueChange={(v) => setEditData({ ...editData, advancement_status: v })}>
                      <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{ADVANCEMENT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Commentaires</Label>
                    <Textarea className="text-sm" value={editData.comments ?? ""} onChange={(e) => setEditData({ ...editData, comments: e.target.value })} rows={2} />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditId(null)}>Annuler</Button>
                  <Button size="sm" onClick={saveEdit} disabled={updateMeasure.isPending}><Save className="w-3 h-3 mr-1" /> Enregistrer</Button>
                </div>
              </div>
            ) : (
              <div key={m.id} className="stat-card hover:border-accent/30 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-xs">{m.work_unit || "—"}</Badge>
                      <Badge variant="outline" className="text-xs bg-sst-blue/5 text-sst-blue">{m.measure_type}</Badge>
                      <Badge variant="outline" className={`text-xs ${m.advancement_status === "terminé" ? "bg-sst-green/10 text-sst-green" : m.advancement_status === "rejeté" ? "bg-destructive/10 text-destructive" : m.advancement_status === "suspendu" ? "bg-sst-amber/10 text-sst-amber" : "bg-sst-blue/10 text-sst-blue"}`}>
                        {m.advancement_status}
                      </Badge>
                      {m.cost != null && m.cost > 0 && <span className="text-xs text-muted-foreground">{m.cost} €</span>}
                    </div>
                    <p className="text-sm font-medium text-foreground">{m.risk_family || "—"}</p>
                    <p className="text-xs text-muted-foreground">{m.dangerous_situation || "—"}</p>
                    {m.measure_description && <p className="text-xs"><span className="text-muted-foreground">Mesure :</span> {m.measure_description}</p>}
                    {m.objectives && <p className="text-xs"><span className="text-muted-foreground">Objectifs :</span> {m.objectives}</p>}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {m.responsible && <span>Resp. : {m.responsible}</span>}
                      {m.deadline && <span>Délai : {m.deadline}</span>}
                      {m.residual_risk != null && <span>Risque rés. : {m.residual_risk}</span>}
                    </div>
                    {/* Proofs */}
                    <ProofUpload measureId={m.id} papripactId={m.papripact_id} existingProofs={(m as any).proofs || []} />
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(m)} className="h-7 w-7 p-0"><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteMeasure.mutate({ id: m.id, papripact_id: m.papripact_id })} className="h-7 w-7 p-0 text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

// ─── Work Unit Row (editable) ──────────────────────────────────────
function WorkUnitRow({ wu, papripactId }: { wu: PapripactWorkUnit; papripactId: string }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ unit_number: wu.unit_number, name: wu.name, jobs: wu.jobs, staff_count: wu.staff_count });
  const updateWU = useUpdateWorkUnit();
  const deleteWU = useDeleteWorkUnit();

  const save = () => {
    updateWU.mutate({ id: wu.id, papripact_id: papripactId, ...form }, { onSuccess: () => setEditing(false) });
  };

  if (editing) {
    return (
      <TableRow className="bg-muted/30">
        <TableCell><Input className="text-xs" value={form.unit_number} onChange={(e) => setForm({ ...form, unit_number: e.target.value })} placeholder="UT 1" /></TableCell>
        <TableCell><Input className="text-xs" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom de l'UT" /></TableCell>
        <TableCell><Input className="text-xs" value={form.jobs} onChange={(e) => setForm({ ...form, jobs: e.target.value })} placeholder="Métiers" /></TableCell>
        <TableCell><Input className="text-xs w-20" type="number" value={form.staff_count} onChange={(e) => setForm({ ...form, staff_count: +e.target.value })} /></TableCell>
        <TableCell>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={save} disabled={updateWU.isPending} className="h-6 w-6 p-0"><Save className="w-3 h-3" /></Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="h-6 w-6 p-0"><X className="w-3 h-3" /></Button>
          </div>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow>
      <TableCell className="text-xs font-medium">{wu.unit_number}</TableCell>
      <TableCell className="text-xs">{wu.name || "—"}</TableCell>
      <TableCell className="text-xs">{wu.jobs || "—"}</TableCell>
      <TableCell className="text-xs">{wu.staff_count}</TableCell>
      <TableCell>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setEditing(true)}><Pencil className="w-3 h-3" /></Button>
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive" onClick={() => deleteWU.mutate({ id: wu.id, papripact_id: papripactId })}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ─── Detail View ──────────────────────────────────────
function PapripactDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { data, isLoading } = usePapripactDetail(id);
  const updatePap = useUpdatePapripact();
  const addWU = useAddWorkUnit();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  if (isLoading) return <div className="flex items-center justify-center py-12"><div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" /></div>;
  if (!data) return null;

  const { papripact: p, workUnits, measures } = data;
  const entity = ENTITIES.find((e) => e.id === p.entity_id);
  const site = SITES.find((s) => s.id === p.site_id);

  const startEdit = () => { setEditing(true); setForm(p); };
  const saveEdit = () => {
    updatePap.mutate({ id: p.id, employer_name: form.employer_name, address: form.address, activity_description: form.activity_description, headcount: form.headcount, designated_person: form.designated_person, actors: form.actors, orientations_bilan: form.orientations_bilan, orientations_programme: form.orientations_programme, status: form.status }, { onSuccess: () => setEditing(false) });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h1 className="text-xl font-bold text-foreground">PAPRIPACT {entity?.code} — {p.year}</h1>
          <p className="text-xs text-muted-foreground">{site?.code} – {site?.name}</p>
        </div>
        <Badge className={`ml-auto ${STATUS_STYLES[p.status]?.cls || ""}`}>{STATUS_STYLES[p.status]?.label || p.status}</Badge>
        {!editing && <Button size="sm" variant="outline" onClick={startEdit}><Pencil className="w-3 h-3 mr-1" /> Modifier</Button>}
        <Button size="sm" variant="outline" className="gap-1" onClick={async () => {
          const { exportPapripactWord } = await import("@/lib/papripact-export");
          exportPapripactWord(p, workUnits, measures);
        }}><Download className="w-3 h-3" /> Word</Button>
        <Button size="sm" variant="outline" className="gap-1" onClick={async () => {
          const { exportPapripactExcel } = await import("@/lib/papripact-export");
          exportPapripactExcel(p, workUnits, measures);
        }}><Download className="w-3 h-3" /> Excel</Button>
      </div>

      {/* Cover info */}
      <div className="stat-card">
        <h2 className="text-sm font-semibold mb-3 text-foreground">Informations générales</h2>
        {editing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><Label className="text-xs">Employeur</Label><Input value={form.employer_name} onChange={(e) => setForm({ ...form, employer_name: e.target.value })} /></div>
            <div><Label className="text-xs">Effectif</Label><Input type="number" value={form.headcount} onChange={(e) => setForm({ ...form, headcount: +e.target.value })} /></div>
            <div className="col-span-1 sm:col-span-2"><Label className="text-xs">Adresse</Label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} /></div>
            <div className="col-span-1 sm:col-span-2"><Label className="text-xs">Activité</Label><Input value={form.activity_description} onChange={(e) => setForm({ ...form, activity_description: e.target.value })} /></div>
            <div className="col-span-1 sm:col-span-2"><Label className="text-xs">Salarié(s) désigné(s)</Label><Input value={form.designated_person} onChange={(e) => setForm({ ...form, designated_person: e.target.value })} /></div>
            <div className="col-span-1 sm:col-span-2"><Label className="text-xs">Acteurs</Label><Textarea value={form.actors} onChange={(e) => setForm({ ...form, actors: e.target.value })} rows={2} /></div>
            <div>
              <Label className="text-xs">Statut</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Brouillon</SelectItem>
                  <SelectItem value="in_progress">En cours</SelectItem>
                  <SelectItem value="completed">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-1 sm:col-span-2 flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditing(false)}>Annuler</Button>
              <Button size="sm" onClick={saveEdit} disabled={updatePap.isPending}>Enregistrer</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div><span className="text-muted-foreground">Employeur :</span> {p.employer_name || "—"}</div>
            <div><span className="text-muted-foreground">Effectif :</span> {p.headcount || "—"}</div>
            <div className="col-span-1 sm:col-span-2"><span className="text-muted-foreground">Adresse :</span> {p.address || "—"}</div>
            <div className="col-span-1 sm:col-span-2"><span className="text-muted-foreground">Activité :</span> {p.activity_description || "—"}</div>
            <div className="col-span-1 sm:col-span-2"><span className="text-muted-foreground">Salarié(s) désigné(s) :</span> {p.designated_person || "—"}</div>
            <div className="col-span-1 sm:col-span-2"><span className="text-muted-foreground">Acteurs :</span> {p.actors || "—"}</div>
          </div>
        )}
      </div>

      {/* Work Units */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Unités de travail</h2>
          <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => addWU.mutate({ papripact_id: p.id, unit_number: `UT ${workUnits.length + 1}`, name: "", jobs: "", staff_count: 0 })}>
            <PlusCircle className="w-3 h-3" /> Ajouter UT
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table className="text-xs">
            <TableHeader>
              <TableRow>
                <TableHead>N° UT</TableHead><TableHead>Nom</TableHead><TableHead>Métiers</TableHead><TableHead>Effectif</TableHead><TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workUnits.map((wu) => (
                <WorkUnitRow key={wu.id} wu={wu} papripactId={p.id} />
              ))}
              {workUnits.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-4">Aucune UT définie</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Measures - Bilan & Programme */}
      <Tabs defaultValue="bilan">
        <TabsList>
          <TabsTrigger value="bilan">Bilan {p.year - 1}</TabsTrigger>
          <TabsTrigger value="programme">Programme {p.year}</TabsTrigger>
        </TabsList>
        <TabsContent value="bilan" className="mt-4">
          <MeasuresSection papripactId={p.id} section="bilan" measures={measures} workUnits={workUnits} />
        </TabsContent>
        <TabsContent value="programme" className="mt-4">
          <MeasuresSection papripactId={p.id} section="programme" measures={measures} workUnits={workUnits} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────
export default function Papripact() {
  const { data: papripacts, isLoading } = usePapripacts();
  const deletePap = useDeletePapripact();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (selectedId) return <PapripactDetail id={selectedId} onBack={() => setSelectedId(null)} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">PAPRIPACT</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Programme annuel de prévention des risques professionnels</p>
        </div>
        <CreatePapripactDialog />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" /></div>
      ) : !papripacts?.length ? (
        <div className="stat-card text-center py-12 text-muted-foreground">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun PAPRIPACT créé. Cliquez sur "Nouveau PAPRIPACT" pour commencer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {papripacts.map((pap, i) => {
            const entity = ENTITIES.find((e) => e.id === pap.entity_id);
            const site = SITES.find((s) => s.id === pap.site_id);
            return (
              <motion.div key={pap.id} className="stat-card cursor-pointer hover:border-accent/40" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-sst-blue/10 flex items-center justify-center">
                      <FileText className="w-[18px] h-[18px] text-sst-blue" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{entity?.code || pap.entity_id} — {pap.year}</p>
                      <p className="text-[10px] text-muted-foreground">{site?.code} – {site?.name}</p>
                    </div>
                  </div>
                  <Badge className={STATUS_STYLES[pap.status]?.cls || ""}>{STATUS_STYLES[pap.status]?.label || pap.status}</Badge>
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  {pap.employer_name && <span>Employeur : {pap.employer_name}</span>}
                  {pap.headcount > 0 && <span className="ml-3">Effectif : {pap.headcount}</span>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-xs gap-1" onClick={() => setSelectedId(pap.id)}>
                    <Eye className="w-3 h-3" /> Voir / Modifier
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs gap-1 text-destructive" onClick={() => { if (confirm("Supprimer ce PAPRIPACT ?")) deletePap.mutate(pap.id); }}>
                    <Trash2 className="w-3 h-3" /> Supprimer
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
