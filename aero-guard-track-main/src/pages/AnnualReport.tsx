import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Printer, Building2, Users, BarChart3, AlertTriangle, Stethoscope, Factory, FileText, Shield, BookOpen, ChevronDown, ChevronRight, Save, Plus, Trash2, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { SITES, ENTITIES, SITE_ACTIVITY_ENTITIES } from "@/data/mock";
import { useToast } from "@/hooks/use-toast";
import { useAnnualReports, useCreateAnnualReport, useUpdateAnnualReport, useDeleteAnnualReport } from "@/hooks/useAnnualReports";
import { useIncidents } from "@/hooks/useIncidents";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle } from "docx";
import { saveAs } from "file-saver";

const YEARS = [2026, 2025, 2024, 2023];
const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"];

// ─── Reusable sub-components ────────────────────────
function Section({ number, title, icon: Icon, children, defaultOpen = true }: { number: string; title: string; icon: React.ElementType; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden print:border-gray-300">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-muted/30 transition-colors print:hover:bg-transparent">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 print:bg-gray-100">
          <Icon className="w-4 h-4 text-primary print:text-gray-700" />
        </div>
        <div className="flex-1">
          <span className="text-xs font-medium text-primary print:text-gray-600">{number}</span>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        </div>
        {open ? <ChevronDown className="w-4 h-4 text-muted-foreground print:hidden" /> : <ChevronRight className="w-4 h-4 text-muted-foreground print:hidden" />}
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </div>
  );
}

function EditableRow({ label, value, onChange, sub, readOnly }: { label: string; value: string; onChange: (v: string) => void; sub?: string; readOnly?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0 gap-4">
      <div className="shrink-0">
        <span className="text-xs text-foreground">{label}</span>
        {sub && <span className="text-[10px] text-muted-foreground ml-1">({sub})</span>}
      </div>
      <Input value={value} onChange={(e) => onChange(e.target.value)} readOnly={readOnly} className={`h-7 text-xs text-right max-w-[200px] border-transparent hover:border-border focus:border-primary print:border-none ${readOnly ? "bg-muted/50 cursor-default" : ""}`} />
    </div>
  );
}

interface StaffRow { label: string; h: string; f: string; total: string; foreigners: string }

function EditableStaffTable({ rows, setRows }: { rows: StaffRow[]; setRows: (r: StaffRow[]) => void }) {
  const updateCell = (idx: number, field: keyof StaffRow, val: string) => {
    setRows(rows.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="text-left px-3 py-2 font-medium text-muted-foreground">Catégorie</th>
            <th className="text-center px-3 py-2 font-medium text-muted-foreground">Hommes</th>
            <th className="text-center px-3 py-2 font-medium text-muted-foreground">Femmes</th>
            <th className="text-center px-3 py-2 font-medium text-muted-foreground">Total</th>
            <th className="text-center px-3 py-2 font-medium text-muted-foreground">Dont étrangers</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label} className="border-b border-border/40">
              <td className="px-3 py-1.5 text-foreground">{r.label}</td>
              {(["h", "f", "total", "foreigners"] as const).map((field) => (
                <td key={field} className="px-1 py-1">
                  <Input value={r[field]} onChange={(e) => updateCell(i, field, e.target.value)} className="h-7 text-xs text-center border-transparent hover:border-border focus:border-primary" placeholder="—" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Monthly AT data per month
interface MonthlyATRow {
  atAvec: string;
  atSans: string;
  trajet: string;
  rechute: string;
  presquAccident: string;
  situationDang: string;
  joursPerdus: string;
  heuresTravaillees: string;
}

function emptyMonthlyRow(): MonthlyATRow {
  return { atAvec: "", atSans: "", trajet: "", rechute: "", presquAccident: "", situationDang: "", joursPerdus: "", heuresTravaillees: "" };
}

// ─── Report data type ────────────────────────
interface ReportData {
  id: string;
  entityId: string;
  siteId: string;
  year: number;
  title: string;
  status: "draft" | "finalized";
  denomination: string; siret: string; codNaf: string; siege: string; activiteEco: string; nbComites: string;
  staffRows: StaffRow[];
  embauches: string; embauchesH?: string; embauchesF?: string; departs: string; departsH?: string; departsF?: string; extSalaries: string;
  // Monthly AT data (12 months)
  monthlyAT: MonthlyATRow[];
  incaPerm: string; accMortels: string; atExt: string; accDeplacement: string;
  mpDecl: string; maladieProf: string; declProcedesDang: string;
  soinsInf: string; cotisationTaux: string; cotisationMontant: string; coutIndirect: string;
  effectifEquipe: string; effectifNuit: string; effectifFinSem: string; remuRendement: string; tachesRepet: string;
  keyEvents: string; modifications: string;
  dangersGraves: string; obsInspection: string; obsMedecin: string; misesEnDemeure: string;
  reunionOrd: string; reunionExtra: string; enquetesMenees: string; alertesDanger: string;
  recoursExpert: string; represFormation: string; consultAmenag: string;
  nbGroupes: string; salariesParticipants: string; reunionsOrg: string;
  personnelSST: string; budgetPrevention: string; variationBudget: string;
  directionMeans: string;
  totalFormation: string; formationSecurite: string; formationSecourisme: string;
  saisH: string; saisF: string; saisTotal: string; saisEtrangers: string; saisEmbauches: string;
  saisATAvec: string; saisATSans: string; saisJoursPerdus: string; saisMP: string;
}

function createEmptyReport(entityId: string, siteId: string, year: number): ReportData {
  const site = SITES.find(s => s.id === siteId);
  const entity = ENTITIES.find(e => e.id === entityId);
  return {
    id: `report-${Date.now()}`, entityId, siteId, year,
    title: `Bilan SST ${entity?.code} – ${site?.code} – ${year}`,
    status: "draft",
    denomination: "ALYZIA", siret: "", codNaf: "5223Z", siege: "Tremblay-en-France (93)", activiteEco: "Assistance aéroportuaire", nbComites: "",
    staffRows: [
      { label: "Ingénieurs et cadres", h: "", f: "", total: "", foreigners: "" },
      { label: "Techniciens et agents de maîtrise", h: "", f: "", total: "", foreigners: "" },
      { label: "Employés", h: "", f: "", total: "", foreigners: "" },
      { label: "Ouvriers", h: "", f: "", total: "", foreigners: "" },
    ],
    embauches: "", departs: "", extSalaries: "",
    monthlyAT: Array.from({ length: 12 }, emptyMonthlyRow),
    incaPerm: "", accMortels: "0", atExt: "", accDeplacement: "",
    mpDecl: "", maladieProf: "", declProcedesDang: "",
    soinsInf: "", cotisationTaux: "", cotisationMontant: "", coutIndirect: "",
    effectifEquipe: "", effectifNuit: "", effectifFinSem: "", remuRendement: "", tachesRepet: "",
    keyEvents: "", modifications: "",
    dangersGraves: "", obsInspection: "", obsMedecin: "", misesEnDemeure: "",
    reunionOrd: "", reunionExtra: "", enquetesMenees: "", alertesDanger: "",
    recoursExpert: "", represFormation: "", consultAmenag: "",
    nbGroupes: "", salariesParticipants: "", reunionsOrg: "",
    personnelSST: "", budgetPrevention: "", variationBudget: "", directionMeans: "",
    totalFormation: "", formationSecurite: "", formationSecourisme: "",
    saisH: "", saisF: "", saisTotal: "", saisEtrangers: "", saisEmbauches: "",
    saisATAvec: "", saisATSans: "", saisJoursPerdus: "", saisMP: "",
  };
}

// ─── Compute TF and TG ────────────────────────
function computeRates(monthlyAT: MonthlyATRow[]) {
  const totalATAvec = monthlyAT.reduce((s, m) => s + (parseFloat(m.atAvec) || 0), 0);
  const totalJoursPerdus = monthlyAT.reduce((s, m) => s + (parseFloat(m.joursPerdus) || 0), 0);
  const totalHeures = monthlyAT.reduce((s, m) => s + (parseFloat(m.heuresTravaillees) || 0), 0);
  const tf = totalHeures > 0 ? ((totalATAvec * 1_000_000) / totalHeures).toFixed(2) : "—";
  const tg = totalHeures > 0 ? ((totalJoursPerdus * 1_000) / totalHeures).toFixed(2) : "—";
  return { totalATAvec, totalJoursPerdus, totalHeures, tf, tg };
}

// ─── Monthly AT Table ────────────────────────
function MonthlyATTable({ data, onChange }: { data: MonthlyATRow[]; onChange: (d: MonthlyATRow[]) => void }) {
  const updateCell = (monthIdx: number, field: keyof MonthlyATRow, val: string) => {
    onChange(data.map((r, i) => i === monthIdx ? { ...r, [field]: val } : r));
  };
  const fields: { key: keyof MonthlyATRow; label: string }[] = [
    { key: "atAvec", label: "AT avec arrêt" },
    { key: "atSans", label: "AT sans arrêt" },
    { key: "trajet", label: "Trajet" },
    { key: "rechute", label: "Rechute" },
    { key: "presquAccident", label: "Presqu'accident" },
    { key: "situationDang", label: "Situation dangereuse" },
    { key: "joursPerdus", label: "Jours perdus" },
    { key: "heuresTravaillees", label: "Heures travaillées" },
  ];
  const totals = (field: keyof MonthlyATRow) => data.reduce((s, m) => s + (parseFloat(m[field]) || 0), 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="text-left px-2 py-2 font-medium text-muted-foreground sticky left-0 bg-muted/40 min-w-[140px]">Indicateur</th>
            {MONTHS.map(m => <th key={m} className="text-center px-1 py-2 font-medium text-muted-foreground min-w-[60px]">{m}</th>)}
            <th className="text-center px-2 py-2 font-semibold text-foreground min-w-[70px]">Total</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(f => (
            <tr key={f.key} className="border-b border-border/40">
              <td className="px-2 py-1 text-foreground sticky left-0 bg-card">{f.label}</td>
              {data.map((m, i) => (
                <td key={i} className="px-0.5 py-0.5">
                  <Input
                    value={m[f.key]}
                    onChange={e => updateCell(i, f.key, e.target.value)}
                    className="h-6 text-[10px] text-center border-transparent hover:border-border focus:border-primary w-full px-1"
                    placeholder="—"
                  />
                </td>
              ))}
              <td className="text-center px-2 py-1 font-semibold text-foreground">{totals(f.key) || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Export Word ────────────────────────
async function exportWord(r: ReportData) {
  const site = SITES.find(s => s.id === r.siteId);
  const entity = ENTITIES.find(e => e.id === r.entityId);
  const rates = computeRates(r.monthlyAT);

  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } },
      children: [
        new Paragraph({ children: [new TextRun({ text: "ALYZIA SST", bold: true, size: 28, color: "E87400" })], alignment: AlignmentType.CENTER }),
        new Paragraph({ children: [new TextRun({ text: "Bilan de l'hygiène, de la sécurité et des conditions de travail", bold: true, size: 24 })], alignment: AlignmentType.CENTER, spacing: { after: 100 } }),
        new Paragraph({ children: [new TextRun({ text: `Année ${r.year} · Site ${site?.code} · Entité ${entity?.code}`, size: 20, italics: true })], alignment: AlignmentType.CENTER, spacing: { after: 400 } }),

        new Paragraph({ text: "1. Présentation de l'établissement", heading: HeadingLevel.HEADING_1, spacing: { before: 300 } }),
        new Paragraph({ children: [new TextRun({ text: `Dénomination : ${r.denomination}`, size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: `SIRET : ${r.siret || "—"} · NAF : ${r.codNaf}`, size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: `Siège : ${r.siege}`, size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: `Activité : ${r.activiteEco}`, size: 20 })], spacing: { after: 200 } }),

        new Paragraph({ text: "Effectifs", heading: HeadingLevel.HEADING_2 }),
        new Table({
          rows: [
            new TableRow({
              children: ["Catégorie", "H", "F", "Total", "Étrangers"].map(t =>
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: t, bold: true, size: 18 })] })], width: { size: 20, type: WidthType.PERCENTAGE } })
              ),
            }),
            ...r.staffRows.map(sr =>
              new TableRow({
                children: [sr.label, sr.h, sr.f, sr.total, sr.foreigners].map(v =>
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: v || "—", size: 18 })] })], width: { size: 20, type: WidthType.PERCENTAGE } })
                ),
              })
            ),
          ],
          width: { size: 100, type: WidthType.PERCENTAGE },
        }),

        new Paragraph({ text: "2. Indicateurs AT par mois", heading: HeadingLevel.HEADING_1, spacing: { before: 300 } }),
        new Table({
          rows: [
            new TableRow({
              children: ["Mois", "AT avec", "AT sans", "Trajet", "Jours perdus", "Heures"].map(t =>
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: t, bold: true, size: 16 })] })], width: { size: 16, type: WidthType.PERCENTAGE } })
              ),
            }),
            ...r.monthlyAT.map((m, i) =>
              new TableRow({
                children: [MONTHS[i], m.atAvec, m.atSans, m.trajet, m.joursPerdus, m.heuresTravaillees].map(v =>
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: v || "—", size: 16 })] })], width: { size: 16, type: WidthType.PERCENTAGE } })
                ),
              })
            ),
          ],
          width: { size: 100, type: WidthType.PERCENTAGE },
        }),

        new Paragraph({ children: [new TextRun({ text: `Taux de fréquence (TF) : ${rates.tf}`, bold: true, size: 20 })], spacing: { before: 200 } }),
        new Paragraph({ children: [new TextRun({ text: `Taux de gravité (TG) : ${rates.tg}`, bold: true, size: 20 })], spacing: { after: 200 } }),

        new Paragraph({ text: "3. Faits saillants", heading: HeadingLevel.HEADING_1, spacing: { before: 300 } }),
        new Paragraph({ children: [new TextRun({ text: r.keyEvents || "—", size: 20 })], spacing: { after: 200 } }),

        new Paragraph({ text: "4. Moyens et actions", heading: HeadingLevel.HEADING_1, spacing: { before: 300 } }),
        new Paragraph({ children: [new TextRun({ text: r.directionMeans || "—", size: 20 })], spacing: { after: 200 } }),

        new Paragraph({ children: [new TextRun({ text: `Généré par ALYZIA SST le ${new Date().toLocaleDateString("fr-FR")}`, size: 16, italics: true, color: "999999" })], alignment: AlignmentType.CENTER, spacing: { before: 600 } }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Bilan_SST_${entity?.code}_${site?.code}_${r.year}.docx`);
}

// ─── Main component ────────────────────────
export default function AnnualReport() {
  const { toast } = useToast();
  const { data: dbReports = [] } = useAnnualReports();
  const createReport = useCreateAnnualReport();
  const updateReportMutation = useUpdateAnnualReport();
  const deleteReportMutation = useDeleteAnnualReport();
  const { data: dbIncidents = [] } = useIncidents();

  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [localContent, setLocalContent] = useState<ReportData | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newSiteId, setNewSiteId] = useState("");
  const [newEntityId, setNewEntityId] = useState("");
  const [newYear, setNewYear] = useState(2026);

  // Convert DB reports to local ReportData format
  const reports: ReportData[] = useMemo(() => dbReports.map(dbr => {
    const content = (dbr.content || {}) as any;
    const base = createEmptyReport(dbr.entity_id, dbr.site_id, dbr.year);
    return { ...base, ...content, id: dbr.id, entityId: dbr.entity_id, siteId: dbr.site_id, year: dbr.year, title: dbr.title, status: dbr.status as "draft" | "finalized" };
  }), [dbReports]);

  const activeReport = localContent?.id === activeReportId ? localContent : reports.find(r => r.id === activeReportId) || null;

  const siteEntities = newSiteId
    ? [...new Set(SITE_ACTIVITY_ENTITIES.filter(m => m.siteId === newSiteId).map(m => m.entityId))]
    : [];

  const handleCreate = () => {
    if (!newSiteId || !newEntityId || !newYear) return;
    const exists = dbReports.find(r => r.entity_id === newEntityId && r.year === newYear);
    if (exists) {
      toast({ title: "Bilan existant", description: "Un bilan existe déjà pour cette entité et cette année.", variant: "destructive" });
      return;
    }
    const empty = createEmptyReport(newEntityId, newSiteId, newYear);
    createReport.mutate({
      entity_id: newEntityId,
      site_id: newSiteId,
      year: newYear,
      title: empty.title,
      status: "draft",
      content: empty as any,
    }, {
      onSuccess: (data) => {
        setActiveReportId(data.id);
        setCreateDialogOpen(false);
      },
    });
  };

  const updateReport = (updates: Partial<ReportData>) => {
    if (!activeReport) return;
    const updated = { ...activeReport, ...updates };
    setLocalContent(updated);
  };

  const handleDelete = (id: string) => {
    deleteReportMutation.mutate(id);
    if (activeReportId === id) { setActiveReportId(null); setLocalContent(null); }
  };

  const handleSave = () => {
    if (!activeReport) return;
    const { id, ...content } = activeReport;
    updateReportMutation.mutate({
      id,
      content: content as any,
      title: activeReport.title,
      status: activeReport.status,
    }, {
      onSuccess: () => {
        setLocalContent(null);
        toast({ title: "Bilan sauvegardé", description: "Les données ont été enregistrées." });
      },
    });
  };

  const handleExportPDF = () => window.print();

  const handleExportWord = async () => {
    if (!activeReport) return;
    try {
      await exportWord(activeReport);
      toast({ title: "Export Word réussi", description: "Le fichier .docx a été téléchargé." });
    } catch (err: any) {
      toast({ title: "Erreur export", description: err.message, variant: "destructive" });
    }
  };

  // ─── List view ────────────────────────
  if (!activeReport) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bilans Annuels SST</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Tableau de bord des bilans par entité</p>
          </div>
          <Button className="bg-accent text-accent-foreground gap-2" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="w-4 h-4" /> Nouveau bilan
          </Button>
        </div>

        {/* Dashboard summary */}
        {reports.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="stat-card">
              <p className="text-2xl font-bold text-foreground">{reports.length}</p>
              <p className="text-xs text-muted-foreground">Bilans créés</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-bold text-sst-green">{reports.filter(r => r.status === "finalized").length}</p>
              <p className="text-xs text-muted-foreground">Finalisés</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-bold text-sst-orange">{reports.filter(r => r.status === "draft").length}</p>
              <p className="text-xs text-muted-foreground">Brouillons</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-bold text-foreground">{[...new Set(reports.map(r => r.entityId))].length}</p>
              <p className="text-xs text-muted-foreground">Entités couvertes</p>
            </div>
          </div>
        )}

        {reports.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-sm font-medium">Aucun bilan annuel créé</p>
            <p className="text-xs mt-1">Cliquez sur « Nouveau bilan » pour en créer un pour une entité</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Entité</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Site</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">Année</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">Statut</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">TF</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">TG</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(rpt => {
                  const site = SITES.find(s => s.id === rpt.siteId);
                  const entity = ENTITIES.find(e => e.id === rpt.entityId);
                  const rates = computeRates(rpt.monthlyAT);
                  return (
                    <tr key={rpt.id} className="border-b border-border/40 hover:bg-muted/30 cursor-pointer" onClick={() => setActiveReportId(rpt.id)}>
                      <td className="px-4 py-3 font-medium text-foreground">{entity?.code}</td>
                      <td className="px-4 py-3 text-muted-foreground">{site?.code} – {site?.name}</td>
                      <td className="text-center px-4 py-3">{rpt.year}</td>
                      <td className="text-center px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${rpt.status === "finalized" ? "bg-sst-green/10 text-sst-green" : "bg-muted text-muted-foreground"}`}>
                          {rpt.status === "finalized" ? "Finalisé" : "Brouillon"}
                        </span>
                      </td>
                      <td className="text-center px-4 py-3 font-medium">{rates.tf}</td>
                      <td className="text-center px-4 py-3 font-medium">{rates.tg}</td>
                      <td className="text-right px-4 py-3">
                        <Button variant="ghost" size="sm" className="text-[10px] h-6 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(rpt.id); }}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Create dialog */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Nouveau bilan annuel
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Année *</Label>
                <Select value={String(newYear)} onValueChange={v => setNewYear(Number(v))}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Site *</Label>
                <Select value={newSiteId} onValueChange={v => { setNewSiteId(v); setNewEntityId(""); }}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner le site" /></SelectTrigger>
                  <SelectContent>{SITES.map(s => <SelectItem key={s.id} value={s.id}>{s.code} – {s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Entité *</Label>
                <Select value={newEntityId} onValueChange={setNewEntityId} disabled={!newSiteId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner l'entité" /></SelectTrigger>
                  <SelectContent>
                    {siteEntities.map(eid => {
                      const e = ENTITIES.find(x => x.id === eid);
                      return e ? <SelectItem key={e.id} value={e.id}>{e.code} – {e.name}</SelectItem> : null;
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" size="sm" onClick={() => setCreateDialogOpen(false)} className="text-xs">Annuler</Button>
                <Button size="sm" onClick={handleCreate} disabled={!newSiteId || !newEntityId} className="text-xs bg-accent text-accent-foreground gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Créer le bilan
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ─── Edit view ────────────────────────
  const r = activeReport;
  const site = SITES.find(s => s.id === r.siteId);
  const entity = ENTITIES.find(e => e.id === r.entityId);
  const rates = computeRates(r.monthlyAT);

  const entityIncidents = dbIncidents.filter(i => i.site_id === r.siteId && i.entity_id === r.entityId);
  const nearMisses = entityIncidents.filter(i => i.type === "near_miss").length;
  const hazardous = entityIncidents.filter(i => i.type === "hazardous_situation").length;
  const entityActions: any[] = []; // TODO: load from DB
  const entityCssct: any[] = []; // TODO: load from DB

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setActiveReportId(null)} className="text-xs gap-1">← Retour</Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">{r.title}</h1>
            <p className="text-xs text-muted-foreground">{entity?.code} · {site?.code} · {r.year}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleExportPDF}>
            <Printer className="w-3.5 h-3.5" /> PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleExportWord}>
            <FileDown className="w-3.5 h-3.5" /> Word
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-accent text-accent-foreground" onClick={handleSave}>
            <Save className="w-3.5 h-3.5" /> Sauvegarder
          </Button>
        </div>
      </div>

      {/* Report title banner */}
      <motion.div className="bg-primary text-primary-foreground rounded-xl p-6 print:bg-white print:text-black print:border print:border-gray-300" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-medium opacity-80 uppercase tracking-wider">ALYZIA SST</p>
        <h2 className="text-xl font-bold mt-1">Bilan de l'hygiène, de la sécurité et des conditions de travail</h2>
        <p className="text-sm opacity-90 mt-2">Année : {r.year} · Site : {site?.name} · Entité : {entity?.code}</p>
        <p className="text-[10px] opacity-60 mt-2">Modèle officiel – Art. L4612-16 du Code du travail</p>
      </motion.div>

      {/* Section 1 */}
      <Section number="1" title="Présentation de l'établissement" icon={Building2}>
        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-foreground">1.1 Identification</h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Dénomination sociale" value={r.denomination} onChange={v => updateReport({ denomination: v })} />
            <EditableRow label="Siège social" value={r.siege} onChange={v => updateReport({ siege: v })} />
            <EditableRow label="Activité économique" value={r.activiteEco} onChange={v => updateReport({ activiteEco: v })} />
            <EditableRow label="Code NAF" value={r.codNaf} onChange={v => updateReport({ codNaf: v })} />
            <EditableRow label="N° SIRET" value={r.siret} onChange={v => updateReport({ siret: v })} />
            <EditableRow label="Site" value={`${site?.code} – ${site?.name}`} onChange={() => {}} readOnly />
            <EditableRow label="Entité" value={entity?.code || ""} onChange={() => {}} readOnly />
            <EditableRow label="Nombre de comités" value={r.nbComites} onChange={v => updateReport({ nbComites: v })} />
          </div>
          <Separator />
          <h4 className="text-xs font-semibold text-foreground">1.2 Effectif moyen mensuel</h4>
          <EditableStaffTable rows={r.staffRows} setRows={rows => updateReport({ staffRows: rows })} />
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Embauches H" value={r.embauchesH || ""} onChange={v => updateReport({ embauchesH: v } as any)} />
            <EditableRow label="Embauches F" value={r.embauchesF || ""} onChange={v => updateReport({ embauchesF: v } as any)} />
            <EditableRow label="Embauches Total" value={r.embauches} onChange={v => updateReport({ embauches: v })} />
            <EditableRow label="Départs H" value={r.departsH || ""} onChange={v => updateReport({ departsH: v } as any)} />
            <EditableRow label="Départs F" value={r.departsF || ""} onChange={v => updateReport({ departsF: v } as any)} />
            <EditableRow label="Départs Total" value={r.departs} onChange={v => updateReport({ departs: v })} />
            <EditableRow label="Salariés entreprises extérieures" value={r.extSalaries} onChange={v => updateReport({ extSalaries: v })} sub="intérimaires, mis à disposition" />
          </div>
        </div>
      </Section>

      {/* Section 2 – with monthly AT table */}
      <Section number="2" title="Principaux indicateurs" icon={BarChart3}>
        <div className="space-y-5">
          <h4 className="text-xs font-semibold text-foreground">2.1 Accidents du travail – Saisie mensuelle</h4>
          <MonthlyATTable data={r.monthlyAT} onChange={d => updateReport({ monthlyAT: d })} />

          {/* Auto-calculated TF/TG */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <div className="bg-sst-red/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-red">{rates.totalATAvec}</p>
              <p className="text-[10px] text-muted-foreground">AT avec arrêt (total)</p>
            </div>
            <div className="bg-sst-orange/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-orange">{rates.totalJoursPerdus}</p>
              <p className="text-[10px] text-muted-foreground">Jours perdus (total)</p>
            </div>
            <div className="bg-sst-blue/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-blue">{rates.tf}</p>
              <p className="text-[10px] text-muted-foreground">Taux de fréquence (TF)</p>
              <p className="text-[8px] text-muted-foreground">AT×1 000 000 / heures</p>
            </div>
            <div className="bg-sst-purple/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-purple">{rates.tg}</p>
              <p className="text-[10px] text-muted-foreground">Taux de gravité (TG)</p>
              <p className="text-[8px] text-muted-foreground">jours×1 000 / heures</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Incapacités permanentes" value={r.incaPerm} onChange={v => updateReport({ incaPerm: v })} />
            <EditableRow label="Accidents mortels" value={r.accMortels} onChange={v => updateReport({ accMortels: v })} />
            <EditableRow label="AT entreprises extérieures" value={r.atExt} onChange={v => updateReport({ atExt: v })} />
            <EditableRow label="Accidents de déplacement" value={r.accDeplacement} onChange={v => updateReport({ accDeplacement: v })} />
          </div>

          <Separator />
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
            <Stethoscope className="w-3.5 h-3.5 text-primary" /> 2.2 Maladies professionnelles
          </h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="MP déclarées à la SS" value={r.mpDecl} onChange={v => updateReport({ mpDecl: v })} />
            <EditableRow label="Maladies à caractère professionnel" value={r.maladieProf} onChange={v => updateReport({ maladieProf: v })} />
            <EditableRow label="Déclarations procédés dangereux" value={r.declProcedesDang} onChange={v => updateReport({ declProcedesDang: v })} />
          </div>

          <Separator />
          <h4 className="text-xs font-semibold text-foreground">2.3 Données communes AT/MP</h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Soins à l'infirmerie" value={r.soinsInf} onChange={v => updateReport({ soinsInf: v })} />
            <EditableRow label="Cotisation AT/MP (taux)" value={r.cotisationTaux} onChange={v => updateReport({ cotisationTaux: v })} />
            <EditableRow label="Cotisation AT/MP (montant)" value={r.cotisationMontant} onChange={v => updateReport({ cotisationMontant: v })} />
            <EditableRow label="Coût indirect estimé" value={r.coutIndirect} onChange={v => updateReport({ coutIndirect: v })} />
          </div>

          <Separator />
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
            <Factory className="w-3.5 h-3.5 text-primary" /> 2.4 Organisation et contenu du travail
          </h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Effectif en équipe" value={r.effectifEquipe} onChange={v => updateReport({ effectifEquipe: v })} />
            <EditableRow label="Effectif de nuit" value={r.effectifNuit} onChange={v => updateReport({ effectifNuit: v })} sub="21h–6h" />
            <EditableRow label="Effectif fin de semaine" value={r.effectifFinSem} onChange={v => updateReport({ effectifFinSem: v })} />
            <EditableRow label="Rémunération liée au rendement" value={r.remuRendement} onChange={v => updateReport({ remuRendement: v })} />
            <EditableRow label="Tâches répétitives" value={r.tachesRepet} onChange={v => updateReport({ tachesRepet: v })} />
          </div>
        </div>
      </Section>

      {/* Section 3 */}
      <Section number="3" title="Faits saillants" icon={AlertTriangle} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-sst-yellow/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-yellow">{nearMisses}</p>
              <p className="text-[10px] text-muted-foreground">Presqu'accidents</p>
            </div>
            <div className="bg-sst-purple/10 rounded-lg p-3">
              <p className="text-2xl font-bold text-sst-purple">{hazardous}</p>
              <p className="text-[10px] text-muted-foreground">Situations dangereuses</p>
            </div>
          </div>
          <h4 className="text-xs font-semibold text-foreground">Faits marquants</h4>
          <Textarea value={r.keyEvents} onChange={e => updateReport({ keyEvents: e.target.value })} placeholder="Décrivez les faits marquants…" rows={4} className="text-xs" />
          <h4 className="text-xs font-semibold text-foreground">Modifications SST</h4>
          <Textarea value={r.modifications} onChange={e => updateReport({ modifications: e.target.value })} placeholder="Nouvelles productions, machines…" rows={3} className="text-xs" />
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Dangers graves signalés" value={r.dangersGraves} onChange={v => updateReport({ dangersGraves: v })} />
            <EditableRow label="Obs. inspection travail" value={r.obsInspection} onChange={v => updateReport({ obsInspection: v })} />
            <EditableRow label="Obs. médecin du travail" value={r.obsMedecin} onChange={v => updateReport({ obsMedecin: v })} />
            <EditableRow label="Mises en demeure" value={r.misesEnDemeure} onChange={v => updateReport({ misesEnDemeure: v })} />
          </div>
        </div>
      </Section>

      {/* Section 4 */}
      <Section number="4" title="Moyens et actions" icon={Shield} defaultOpen={false}>
        <div className="space-y-5">
          <h4 className="text-xs font-semibold text-foreground">4.1 Le CSSCT</h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Réunions ordinaires" value={r.reunionOrd || String(entityCssct.filter(s => s.status === "completed").length)} onChange={v => updateReport({ reunionOrd: v })} />
            <EditableRow label="Réunions extraordinaires" value={r.reunionExtra} onChange={v => updateReport({ reunionExtra: v })} />
            <EditableRow label="Enquêtes menées" value={r.enquetesMenees} onChange={v => updateReport({ enquetesMenees: v })} />
            <EditableRow label="Alertes danger grave" value={r.alertesDanger} onChange={v => updateReport({ alertesDanger: v })} />
          </div>
          <Separator />
          <h4 className="text-xs font-semibold text-foreground">4.2 Moyens de la direction</h4>
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Personnel service SST" value={r.personnelSST} onChange={v => updateReport({ personnelSST: v })} />
            <EditableRow label="Budget prévention (€)" value={r.budgetPrevention} onChange={v => updateReport({ budgetPrevention: v })} />
            <EditableRow label="Variation vs N-1 (%)" value={r.variationBudget} onChange={v => updateReport({ variationBudget: v })} />
          </div>
          <Textarea value={r.directionMeans} onChange={e => updateReport({ directionMeans: e.target.value })} placeholder="Actions d'intégration SST…" rows={3} className="text-xs" />
          <Separator />
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-primary" /> 4.3 Actions menées
          </h4>
          {entityActions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Action</th>
                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">STOP</th>
                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Responsable</th>
                    <th className="text-center px-3 py-2 font-medium text-muted-foreground">Échéance</th>
                    <th className="text-center px-3 py-2 font-medium text-muted-foreground">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {entityActions.map(a => (
                    <tr key={a.id} className="border-b border-border/40">
                      <td className="px-3 py-2 text-foreground">{a.title}</td>
                      <td className="px-3 py-2 text-muted-foreground capitalize">{a.stopLevel.replace("_", " / ")}</td>
                      <td className="px-3 py-2 text-muted-foreground">{a.ownerName}</td>
                      <td className="text-center px-3 py-2 text-muted-foreground">{a.dueDate}</td>
                      <td className="text-center px-3 py-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          a.status === "completed" ? "bg-sst-green/10 text-sst-green" :
                          a.status === "overdue" ? "bg-sst-red/10 text-sst-red" :
                          a.status === "in_progress" ? "bg-sst-blue/10 text-sst-blue" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {a.status === "completed" ? "Terminé" : a.status === "overdue" ? "En retard" : a.status === "in_progress" ? "En cours" : "Non démarré"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">Aucune action pour cette entité.</p>
          )}
          <div className="grid grid-cols-2 gap-x-6 mt-3">
            <EditableRow label="Total salariés formés" value={r.totalFormation} onChange={v => updateReport({ totalFormation: v })} />
            <EditableRow label="Formés à la sécurité" value={r.formationSecurite} onChange={v => updateReport({ formationSecurite: v })} />
            <EditableRow label="Formés secourisme" value={r.formationSecourisme} onChange={v => updateReport({ formationSecourisme: v })} />
          </div>
        </div>
      </Section>

      {/* Section 5 */}
      <Section number="5" title="Annexe – Saisonniers & intérimaires" icon={FileText} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-x-6">
            <EditableRow label="Hommes" value={r.saisH} onChange={v => updateReport({ saisH: v })} />
            <EditableRow label="Femmes" value={r.saisF} onChange={v => updateReport({ saisF: v })} />
            <EditableRow label="Total" value={r.saisTotal} onChange={v => updateReport({ saisTotal: v })} />
            <EditableRow label="Dont étrangers" value={r.saisEtrangers} onChange={v => updateReport({ saisEtrangers: v })} />
            <EditableRow label="AT avec arrêt" value={r.saisATAvec} onChange={v => updateReport({ saisATAvec: v })} />
            <EditableRow label="Jours perdus" value={r.saisJoursPerdus} onChange={v => updateReport({ saisJoursPerdus: v })} />
          </div>
        </div>
      </Section>

      {/* Footer */}
      <div className="text-center py-6 text-[10px] text-muted-foreground">
        <Separator className="mb-4" />
        <p>ALYZIA SST · Bilan annuel {entity?.code} · {site?.code} · {r.year}</p>
        <p>Conforme au modèle officiel (arrêté du 12 déc. 1985) · Généré le {new Date().toLocaleDateString("fr-FR")}</p>
      </div>

      {/* Sticky save bar */}
      <div className="sticky bottom-4 flex justify-center gap-3 print:hidden">
        <Button variant="outline" className="gap-2 shadow-lg" onClick={handleExportPDF}>
          <Printer className="w-4 h-4" /> PDF
        </Button>
        <Button variant="outline" className="gap-2 shadow-lg" onClick={handleExportWord}>
          <FileDown className="w-4 h-4" /> Word
        </Button>
        <Button className="bg-accent text-accent-foreground gap-2 shadow-lg" onClick={handleSave}>
          <Save className="w-4 h-4" /> Sauvegarder
        </Button>
      </div>
    </div>
  );
}
