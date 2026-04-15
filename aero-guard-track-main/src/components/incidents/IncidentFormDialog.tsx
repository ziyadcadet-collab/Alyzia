import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { REGIONS, SITES, ACTIVITIES, ENTITIES, getSitesForRegion, getActivitiesForSite, getEntitiesForSiteActivity } from "@/data/mock";
import { INCIDENT_TYPE_LABELS } from "@/types";
import { INJURY_NATURE_OPTIONS, BODY_PARTS_OPTIONS, MECHANISM_OPTIONS } from "@/data/sst-fields";
import type { IncidentType, IncidentStatus } from "@/types";
import { AlertTriangle, MapPin, Building2, Upload, Calendar, Pencil, Stethoscope } from "lucide-react";
import { useCreateIncident, useUpdateIncident, type DbIncident } from "@/hooks/useIncidents";

interface IncidentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  incident?: DbIncident | null;
}

const STATUS_WORKFLOW: { value: IncidentStatus; label: string }[] = [
  { value: "draft", label: "Brouillon" },
  { value: "reported", label: "Déclaré" },
  { value: "under_investigation", label: "En enquête" },
  { value: "analyzed", label: "Analysé" },
  { value: "closed", label: "Clôturé" },
];

export default function IncidentFormDialog({ open, onOpenChange, incident }: IncidentFormDialogProps) {
  const createIncident = useCreateIncident();
  const updateIncident = useUpdateIncident();
  const isEditing = !!incident;

  const [regionId, setRegionId] = useState<string>("");
  const [siteId, setSiteId] = useState<string>("");
  const [activityId, setActivityId] = useState<string>("");
  const [entityId, setEntityId] = useState<string>("");
  const [type, setType] = useState<IncidentType | "">("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [injuryType, setInjuryType] = useState("");
  const [stopWork, setStopWork] = useState(false);
  const [daysLost, setDaysLost] = useState(0);
  const [tempWorker, setTempWorker] = useState(false);
  const [commute, setCommute] = useState(false);
  const [relapse, setRelapse] = useState(false);
  const [status, setStatus] = useState<IncidentStatus>("draft");

  // New SST fields
  const [injuryNature, setInjuryNature] = useState("");
  const [injuryNatureOther, setInjuryNatureOther] = useState("");
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [bodyPartsOther, setBodyPartsOther] = useState("");
  const [mechanism, setMechanism] = useState("");
  const [mechanismOther, setMechanismOther] = useState("");

  useEffect(() => {
    if (incident) {
      setType(incident.type as IncidentType);
      setDate(incident.date);
      setLocation(incident.location);
      setDescription(incident.description);
      setInjuryType(incident.injury_type || "");
      setStopWork(incident.stop_work);
      setDaysLost(incident.days_lost);
      setTempWorker(incident.temp_worker);
      setCommute(incident.commute);
      setRelapse(incident.relapse);
      setStatus(incident.status as IncidentStatus);
      setRegionId(incident.region_id || "");
      setSiteId(incident.site_id);
      setActivityId(incident.activity_id || "");
      setEntityId(incident.entity_id);
      setInjuryNature((incident as any).injury_nature || "");
      setInjuryNatureOther((incident as any).injury_nature_other || "");
      setBodyParts((incident as any).body_parts || []);
      setBodyPartsOther((incident as any).body_parts_other || "");
      setMechanism((incident as any).mechanism || "");
      setMechanismOther((incident as any).mechanism_other || "");
    } else {
      resetForm();
    }
  }, [incident, open]);

  const resetForm = () => {
    setType(""); setDate(""); setLocation(""); setDescription("");
    setInjuryType(""); setStopWork(false); setDaysLost(0);
    setTempWorker(false); setCommute(false); setRelapse(false);
    setStatus("draft"); setRegionId(""); setSiteId(""); setActivityId(""); setEntityId("");
    setInjuryNature(""); setInjuryNatureOther("");
    setBodyParts([]); setBodyPartsOther("");
    setMechanism(""); setMechanismOther("");
  };

  const filteredSites = regionId ? getSitesForRegion(regionId) : SITES;
  const filteredActivities = siteId ? getActivitiesForSite(siteId) : ACTIVITIES;
  const filteredEntities = siteId ? getEntitiesForSiteActivity(siteId, activityId || null) : ENTITIES;

  const handleRegionChange = (v: string) => { setRegionId(v); setSiteId(""); setActivityId(""); setEntityId(""); };
  const handleSiteChange = (v: string) => { setSiteId(v); setActivityId(""); setEntityId(""); };
  const handleActivityChange = (v: string) => { setActivityId(v); setEntityId(""); };

  const toggleBodyPart = (part: string) => {
    setBodyParts((prev) =>
      prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!type || !siteId || !entityId || !date || !location || !description) return;

    const payload: any = {
      type: type as IncidentType,
      date,
      location,
      description,
      site_id: siteId,
      entity_id: entityId,
      activity_id: activityId || null,
      region_id: regionId || null,
      injury_type: injuryType || null,
      stop_work: stopWork,
      days_lost: daysLost,
      temp_worker: tempWorker,
      commute,
      relapse,
      status,
      injury_nature: injuryNature || null,
      injury_nature_other: injuryNature === "Autre (préciser)" ? injuryNatureOther : null,
      body_parts: bodyParts,
      body_parts_other: bodyParts.includes("Autre (préciser)") ? bodyPartsOther : null,
      mechanism: mechanism || null,
      mechanism_other: mechanism === "Autre (préciser)" ? mechanismOther : null,
    };

    if (isEditing) {
      updateIncident.mutate({ id: incident.id, ...payload }, {
        onSuccess: () => onOpenChange(false),
      });
    } else {
      createIncident.mutate(payload, {
        onSuccess: () => { onOpenChange(false); resetForm(); },
      });
    }
  };

  const isPending = isEditing ? updateIncident.isPending : createIncident.isPending;
  const showInjuryFields = type === "at_with_stop" || type === "at_without_stop" || type === "commute" || type === "relapse";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            {isEditing ? <Pencil className="w-5 h-5 text-primary" /> : <AlertTriangle className="w-5 h-5 text-accent" />}
            {isEditing ? "Modifier l'incident" : "Déclarer un incident"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-2">
          {/* Section 1: Type & Date */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Identification
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="type" className="text-xs">Type d'événement *</Label>
                <Select value={type} onValueChange={(v) => setType(v as IncidentType)}>
                  <SelectTrigger id="type" className="h-9 text-xs"><SelectValue placeholder="Sélectionner le type" /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(INCIDENT_TYPE_LABELS) as [IncidentType, string][]).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date" className="text-xs">Date de l'événement *</Label>
                <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-xs" required />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="status" className="text-xs">Statut</Label>
                <div className="flex gap-1.5">
                  {STATUS_WORKFLOW.map((s) => (
                    <button key={s.value} type="button" onClick={() => setStatus(s.value)}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors ${status === s.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Section 2: Localisation */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              Localisation organisationnelle
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Région</Label>
                <Select value={regionId} onValueChange={handleRegionChange}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Toutes régions" /></SelectTrigger>
                  <SelectContent>{REGIONS.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Site *</Label>
                <Select value={siteId} onValueChange={handleSiteChange}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner le site" /></SelectTrigger>
                  <SelectContent>{filteredSites.map((s) => <SelectItem key={s.id} value={s.id}>{s.code} – {s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Activité</Label>
                <Select value={activityId} onValueChange={handleActivityChange}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner l'activité" /></SelectTrigger>
                  <SelectContent>{filteredActivities.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Entité *</Label>
                <Select value={entityId} onValueChange={setEntityId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner l'entité" /></SelectTrigger>
                  <SelectContent>{filteredEntities.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} – {e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Section 3: Details */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Description de l'événement
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs">Lieu précis *</Label>
                <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex: Piste 3, Gate B42" className="h-9 text-xs" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs">Description détaillée *</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez les circonstances de l'événement…" rows={4} className="text-xs resize-none" required />
              </div>
            </div>
          </div>

          <Separator />

          {/* Section 4: SST Categorization */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-primary" />
              Catégorisation SST
            </h3>
            <div className="space-y-4">
              {/* Nature / Type de lésion */}
              <div className="space-y-1.5">
                <Label className="text-xs">Nature / Type de lésion *</Label>
                <Select value={injuryNature} onValueChange={setInjuryNature}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner la nature de la lésion" /></SelectTrigger>
                  <SelectContent>
                    {INJURY_NATURE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {injuryNature === "Autre (préciser)" && (
                  <Input value={injuryNatureOther} onChange={(e) => setInjuryNatureOther(e.target.value)}
                    placeholder="Précisez la nature de la lésion…" className="h-9 text-xs mt-1.5" />
                )}
              </div>

              {/* Partie du corps touchée – multi-select */}
              <div className="space-y-1.5">
                <Label className="text-xs">Partie(s) du corps touchée(s) * <span className="text-muted-foreground">(multi-sélection)</span></Label>
                <div className="border border-border rounded-lg p-1">
                  <ScrollArea className="h-[140px]">
                    <div className="grid grid-cols-2 gap-0.5 p-1">
                      {BODY_PARTS_OPTIONS.map((part) => (
                        <label key={part} className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/50 cursor-pointer text-xs">
                          <Checkbox
                            checked={bodyParts.includes(part)}
                            onCheckedChange={() => toggleBodyPart(part)}
                          />
                          {part}
                        </label>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
                {bodyParts.length > 0 && (
                  <p className="text-[10px] text-muted-foreground">{bodyParts.length} sélection(s)</p>
                )}
                {bodyParts.includes("Autre (préciser)") && (
                  <Input value={bodyPartsOther} onChange={(e) => setBodyPartsOther(e.target.value)}
                    placeholder="Précisez la partie du corps…" className="h-9 text-xs mt-1.5" />
                )}
              </div>

              {/* Mécanisme de survenue */}
              <div className="space-y-1.5">
                <Label className="text-xs">Mécanisme de survenue *</Label>
                <Select value={mechanism} onValueChange={setMechanism}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Sélectionner le mécanisme" /></SelectTrigger>
                  <SelectContent>
                    {MECHANISM_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {mechanism === "Autre (préciser)" && (
                  <Input value={mechanismOther} onChange={(e) => setMechanismOther(e.target.value)}
                    placeholder="Précisez le mécanisme…" className="h-9 text-xs mt-1.5" />
                )}
              </div>
            </div>
          </div>

          {/* Section 5: Injury & Stop (conditional) */}
          {showInjuryFields && (
            <>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Conséquences corporelles</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="injuryType" className="text-xs">Type de blessure</Label>
                    <Input id="injuryType" value={injuryType} onChange={(e) => setInjuryType(e.target.value)} placeholder="Ex: Entorse cheville" className="h-9 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="daysLost" className="text-xs">Jours d'arrêt</Label>
                    <Input id="daysLost" type="number" min={0} value={daysLost} onChange={(e) => setDaysLost(Number(e.target.value))} className="h-9 text-xs" />
                  </div>
                </div>
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <Switch id="stopWork" checked={stopWork} onCheckedChange={setStopWork} />
                    <Label htmlFor="stopWork" className="text-xs">Arrêt de travail</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="tempWorker" checked={tempWorker} onCheckedChange={setTempWorker} />
                    <Label htmlFor="tempWorker" className="text-xs">Intérimaire</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="commute" checked={commute} onCheckedChange={setCommute} />
                    <Label htmlFor="commute" className="text-xs">Trajet</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="relapse" checked={relapse} onCheckedChange={setRelapse} />
                    <Label htmlFor="relapse" className="text-xs">Rechute</Label>
                  </div>
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Section 6: Attachments */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4 text-primary" />
              Pièces jointes
            </h3>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-xs text-muted-foreground">
                Glissez vos fichiers ici ou <span className="text-primary underline cursor-pointer">parcourir</span>
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">Photos, PDF, documents (max. 10 Mo)</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">Annuler</Button>
            <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-sst-orange-light text-xs gap-1.5">
              {isEditing ? <Pencil className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              {isPending ? "Enregistrement…" : isEditing ? "Enregistrer les modifications" : "Déclarer l'incident"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
