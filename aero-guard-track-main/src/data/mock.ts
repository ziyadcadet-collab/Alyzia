import type { Region, Site, Activity, Entity, SiteActivityEntity, Incident, Action, CssctSession } from "@/types";

// ===================== REGIONS =====================
export const REGIONS: Region[] = [
  { id: "r1", name: "Paris (IDF)", code: "PARIS" },
  { id: "r2", name: "Province", code: "PROVINCE" },
  { id: "r3", name: "Belgique", code: "BELGIQUE" },
  { id: "r4", name: "Espagne", code: "ESPAGNE" },
];

// ===================== SITES =====================
export const SITES: Site[] = [
  // PARIS
  { id: "s-cdg", name: "CDG (Roissy)", code: "CDG", regionId: "r1" },
  { id: "s-ory", name: "ORY (Orly)", code: "ORY", regionId: "r1" },
  { id: "s-bva", name: "BVA (Beauvais)", code: "BVA", regionId: "r1" },
  // PROVINCE
  { id: "s-mpl", name: "Montpellier", code: "MPL", regionId: "r2" },
  { id: "s-mrs", name: "Marseille", code: "MRS", regionId: "r2" },
  { id: "s-nce", name: "Nice", code: "NCE", regionId: "r2" },
  { id: "s-bes", name: "Brest", code: "BES", regionId: "r2" },
  { id: "s-nte", name: "Nantes", code: "NTE", regionId: "r2" },
  { id: "s-bod", name: "Bordeaux", code: "BOD", regionId: "r2" },
  { id: "s-tls", name: "Toulouse", code: "TLS", regionId: "r2" },
  { id: "s-lys", name: "Lyon", code: "LYS", regionId: "r2" },
  // BELGIQUE
  { id: "s-bru", name: "Bruxelles", code: "BRU", regionId: "r3" },
  // ESPAGNE
  { id: "s-agp", name: "Malaga", code: "AGP", regionId: "r4" },
  { id: "s-alc", name: "Alicante", code: "ALC", regionId: "r4" },
  { id: "s-bio", name: "Bilbao", code: "BIO", regionId: "r4" },
  { id: "s-svq", name: "Séville", code: "SVQ", regionId: "r4" },
  { id: "s-vlc", name: "Valence", code: "VLC", regionId: "r4" },
  { id: "s-aal", name: "AAL", code: "AAL", regionId: "r4" },
];

// ===================== ACTIVITIES =====================
export const ACTIVITIES: Activity[] = [
  { id: "act-passage", code: "PASSAGE", name: "Passage" },
  { id: "act-piste", code: "PISTE", name: "Piste" },
  { id: "act-trafic", code: "TRAFIC", name: "Trafic" },
  { id: "act-phmr", code: "PHMR", name: "PHMR" },
  { id: "act-fret", code: "FRET_POSTE", name: "Fret & Poste" },
  { id: "act-cargo", code: "CARGO", name: "Cargo" },
  { id: "act-degivrage", code: "DEGIVRAGE", name: "Dégivrage" },
  { id: "act-nett-avion", code: "NETTOYAGE_AVION", name: "Nettoyage avion" },
  { id: "act-nett-locaux", code: "NETTOYAGE_LOCAUX", name: "Nettoyage locaux" },
  { id: "act-recyclage", code: "RECYCLAGE_CHARIOTS", name: "Recyclage chariots" },
  { id: "act-eau", code: "EAU_VIDANGE", name: "Eau & Vidange" },
  { id: "act-galerie", code: "GALERIE", name: "Galerie" },
  { id: "act-catering", code: "CATERING", name: "Catering" },
  { id: "act-surete", code: "SURETE", name: "Sûreté" },
  { id: "act-support", code: "SUPPORT", name: "Support" },
  { id: "act-piste-gal-ev", code: "PISTE_GALERIE_EV", name: "Piste / Galerie / EV" },
  { id: "act-nett-cab-loc", code: "NETTOYAGE_CABINE_LOCAUX", name: "Nettoyage cabine & locaux" },
];

// ===================== ENTITIES =====================
export const ENTITIES: Entity[] = [
  { id: "ent-arc2", code: "ARC2", name: "ARC2" },
  { id: "ent-aoc", code: "AOC", name: "AOC" },
  { id: "ent-gigald", code: "GIGALD", name: "GIGALD" },
  { id: "ent-gimap", code: "GIMAP", name: "GIMAP" },
  { id: "ent-ahp", code: "AHP", name: "AHP" },
  { id: "ent-arp2", code: "ARP2", name: "ARP2" },
  { id: "ent-arp3", code: "ARP3", name: "ARP3" },
  { id: "ent-sfh", code: "SFH", name: "SFH" },
  { id: "ent-aop", code: "AOP", name: "AOP" },
  { id: "ent-aot", code: "AOT", name: "AOT" },
  { id: "ent-art", code: "ART", name: "ART" },
  { id: "ent-arf", code: "ARF", name: "ARF" },
  { id: "ent-ach", code: "ACH", name: "ACH" },
  { id: "ent-gid", code: "GID", name: "GID" },
  { id: "ent-psn", code: "PSN", name: "PSN (ASP)" },
  { id: "ent-sgb", code: "SGB", name: "SGB" },
  { id: "ent-airvance", code: "AIRVANCE", name: "Airvance" },
  { id: "ent-scp", code: "SCP", name: "SCP" },
  { id: "ent-sah", code: "SAH", name: "SAH" },
  { id: "ent-sbh", code: "SBH", name: "SBH" },
  { id: "ent-scb", code: "SCB", name: "SCB" },
  { id: "ent-3fs", code: "3FS", name: "3FS" },
  { id: "ent-gimas", code: "GIMAS", name: "GIMAS" },
  { id: "ent-amh", code: "AMH", name: "AMH" },
  { id: "ent-aas", code: "AAS", name: "AAS" },
  { id: "ent-alzp", code: "ALZP", name: "ALZP" },
  { id: "ent-anh", code: "ANH", name: "ANH" },
  { id: "ent-abh", code: "ABH", name: "ABH" },
  { id: "ent-gimns", code: "GIMN'S", name: "GIMN'S" },
  { id: "ent-gimns-r", code: "GIMN'S Région", name: "GIMN'S Région" },
  { id: "ent-alz-be", code: "ALZ Belgium", name: "ALZ Belgium" },
];

// ===================== SITE ↔ ACTIVITY ↔ ENTITY MAPPING =====================
export const SITE_ACTIVITY_ENTITIES: SiteActivityEntity[] = [
  // CDG
  { siteId: "s-cdg", activityId: "act-passage", entityId: "ent-arc2" },
  { siteId: "s-cdg", activityId: "act-passage", entityId: "ent-aoc" },
  { siteId: "s-cdg", activityId: "act-passage", entityId: "ent-gigald" },
  { siteId: "s-cdg", activityId: "act-phmr", entityId: "ent-gimap" },
  { siteId: "s-cdg", activityId: "act-phmr", entityId: "ent-ahp" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-arp2" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-arp3" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-sfh" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-gigald" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-aop" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-ahp" },
  { siteId: "s-cdg", activityId: "act-piste", entityId: "ent-aot" },
  { siteId: "s-cdg", activityId: "act-trafic", entityId: "ent-art" },
  { siteId: "s-cdg", activityId: "act-trafic", entityId: "ent-aot" },
  { siteId: "s-cdg", activityId: "act-fret", entityId: "ent-arf" },
  { siteId: "s-cdg", activityId: "act-fret", entityId: "ent-aop" },
  { siteId: "s-cdg", activityId: "act-cargo", entityId: "ent-ach" },
  { siteId: "s-cdg", activityId: "act-degivrage", entityId: "ent-gid" },
  { siteId: "s-cdg", activityId: "act-nett-avion", entityId: "ent-psn" },
  { siteId: "s-cdg", activityId: "act-recyclage", entityId: "ent-sgb" },
  { siteId: "s-cdg", activityId: "act-recyclage", entityId: "ent-airvance" },
  { siteId: "s-cdg", activityId: "act-eau", entityId: "ent-aop" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-scp" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-sah" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-sbh" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-scb" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-3fs" },
  { siteId: "s-cdg", activityId: "act-galerie", entityId: "ent-gimas" },
  // ORY
  { siteId: "s-ory", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-ory", activityId: "act-piste", entityId: "ent-alzp" },
  { siteId: "s-ory", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-ory", activityId: "act-galerie", entityId: "ent-alzp" },
  { siteId: "s-ory", activityId: "act-recyclage", entityId: "ent-alzp" },
  { siteId: "s-ory", activityId: "act-eau", entityId: "ent-alzp" },
  // BVA
  { siteId: "s-bva", activityId: "act-phmr", entityId: "ent-ahp" },
  // MPL
  { siteId: "s-mpl", activityId: "act-passage", entityId: "ent-amh" },
  { siteId: "s-mpl", activityId: "act-trafic", entityId: "ent-amh" },
  { siteId: "s-mpl", activityId: "act-piste-gal-ev", entityId: "ent-amh" },
  { siteId: "s-mpl", activityId: "act-catering", entityId: "ent-gimas" },
  { siteId: "s-mpl", activityId: "act-nett-avion", entityId: "ent-gimas" },
  { siteId: "s-mpl", activityId: "act-surete", entityId: "ent-aas" },
  { siteId: "s-mpl", activityId: "act-nett-locaux", entityId: "ent-gimas" },
  // MRS
  { siteId: "s-mrs", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-mrs", activityId: "act-piste", entityId: "ent-alzp" },
  { siteId: "s-mrs", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-mrs", activityId: "act-galerie", entityId: "ent-alzp" },
  { siteId: "s-mrs", activityId: "act-cargo", entityId: "ent-ach" },
  // NCE
  { siteId: "s-nce", activityId: "act-passage", entityId: "ent-anh" },
  { siteId: "s-nce", activityId: "act-piste", entityId: "ent-anh" },
  { siteId: "s-nce", activityId: "act-trafic", entityId: "ent-anh" },
  { siteId: "s-nce", activityId: "act-galerie", entityId: "ent-anh" },
  { siteId: "s-nce", activityId: "act-cargo", entityId: "ent-ach" },
  // BES
  { siteId: "s-bes", activityId: "act-passage", entityId: "ent-abh" },
  { siteId: "s-bes", activityId: "act-piste", entityId: "ent-abh" },
  { siteId: "s-bes", activityId: "act-trafic", entityId: "ent-abh" },
  // NTE
  { siteId: "s-nte", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-nte", activityId: "act-piste", entityId: "ent-alzp" },
  { siteId: "s-nte", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-nte", activityId: "act-degivrage", entityId: "ent-alzp" },
  { siteId: "s-nte", activityId: "act-phmr", entityId: "ent-gimns-r" },
  { siteId: "s-nte", activityId: "act-nett-avion", entityId: "ent-gimns" },
  { siteId: "s-nte", activityId: "act-nett-locaux", entityId: "ent-gimns" },
  { siteId: "s-nte", activityId: "act-recyclage", entityId: "ent-gimns" },
  { siteId: "s-nte", activityId: "act-cargo", entityId: "ent-ach" },
  // BOD
  { siteId: "s-bod", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-bod", activityId: "act-piste", entityId: "ent-alzp" },
  { siteId: "s-bod", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-bod", activityId: "act-degivrage", entityId: "ent-alzp" },
  { siteId: "s-bod", activityId: "act-fret", entityId: "ent-alzp" },
  { siteId: "s-bod", activityId: "act-piste-gal-ev", entityId: "ent-ahp" },
  { siteId: "s-bod", activityId: "act-galerie", entityId: "ent-gimas" },
  { siteId: "s-bod", activityId: "act-nett-cab-loc", entityId: "ent-gimns-r" },
  // TLS
  { siteId: "s-tls", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-tls", activityId: "act-piste", entityId: "ent-alzp" },
  { siteId: "s-tls", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-tls", activityId: "act-degivrage", entityId: "ent-alzp" },
  // LYS
  { siteId: "s-lys", activityId: "act-passage", entityId: "ent-alzp" },
  { siteId: "s-lys", activityId: "act-piste-gal-ev", entityId: "ent-alzp" },
  { siteId: "s-lys", activityId: "act-trafic", entityId: "ent-alzp" },
  { siteId: "s-lys", activityId: "act-degivrage", entityId: "ent-alzp" },
  { siteId: "s-lys", activityId: "act-piste-gal-ev", entityId: "ent-gimas" },
  { siteId: "s-lys", activityId: "act-phmr", entityId: "ent-gimap" },
  { siteId: "s-lys", activityId: "act-nett-avion", entityId: "ent-gimns-r" },
  // BRU
  { siteId: "s-bru", activityId: "act-passage", entityId: "ent-alz-be" },
  { siteId: "s-bru", activityId: "act-piste-gal-ev", entityId: "ent-alz-be" },
  { siteId: "s-bru", activityId: "act-trafic", entityId: "ent-alz-be" },
  // ESPAGNE — PHMR on all Spanish sites
  { siteId: "s-agp", activityId: "act-phmr", entityId: "ent-alzp" },
  { siteId: "s-alc", activityId: "act-phmr", entityId: "ent-alzp" },
  { siteId: "s-bio", activityId: "act-phmr", entityId: "ent-alzp" },
  { siteId: "s-svq", activityId: "act-phmr", entityId: "ent-alzp" },
  { siteId: "s-vlc", activityId: "act-phmr", entityId: "ent-alzp" },
  { siteId: "s-aal", activityId: "act-phmr", entityId: "ent-alzp" },
];

// ===================== HELPER FUNCTIONS =====================
export function getSitesForRegion(regionId: string): Site[] {
  return SITES.filter((s) => s.regionId === regionId);
}

export function getActivitiesForSite(siteId: string): Activity[] {
  const activityIds = [...new Set(SITE_ACTIVITY_ENTITIES.filter((m) => m.siteId === siteId).map((m) => m.activityId))];
  return ACTIVITIES.filter((a) => activityIds.includes(a.id));
}

export function getEntitiesForSiteActivity(siteId: string, activityId?: string | null): Entity[] {
  let mappings = SITE_ACTIVITY_ENTITIES.filter((m) => m.siteId === siteId);
  if (activityId) mappings = mappings.filter((m) => m.activityId === activityId);
  const entityIds = [...new Set(mappings.map((m) => m.entityId))];
  return ENTITIES.filter((e) => entityIds.includes(e.id));
}

// ===================== MOCK INCIDENTS =====================
export const MOCK_INCIDENTS: Incident[] = [
  {
    id: "inc-001", type: "at_with_stop", date: "2025-11-15", location: "Piste 3, Gate B42",
    siteId: "s-cdg", entityId: "ent-arp2", activityId: "act-piste",
    description: "Chute de plain-pied lors du déchargement bagages en zone piste. Sol mouillé, absence de balisage.",
    injuryType: "Entorse cheville", stopWork: true, daysLost: 12, tempWorker: false, commute: false, relapse: false,
    status: "analyzed", createdAt: "2025-11-15T08:30:00Z", createdBy: "user-1",
  },
  {
    id: "inc-002", type: "at_without_stop", date: "2025-12-03", location: "Hangar technique H2",
    siteId: "s-cdg", entityId: "ent-gimap", activityId: "act-phmr",
    description: "Contact avec surface chaude lors de la maintenance d'un véhicule tracteur.",
    injuryType: "Brûlure légère main", stopWork: false, daysLost: 0, tempWorker: false, commute: false, relapse: false,
    status: "under_investigation", createdAt: "2025-12-03T14:20:00Z", createdBy: "user-3",
  },
  {
    id: "inc-003", type: "near_miss", date: "2025-12-10", location: "Zone de tri bagages T2",
    siteId: "s-ory", entityId: "ent-alzp", activityId: "act-passage",
    description: "Convoyeur à bagages redémarré sans signal sonore pendant intervention de nettoyage.",
    stopWork: false, daysLost: 0, tempWorker: true, commute: false, relapse: false,
    status: "reported", createdAt: "2025-12-10T06:45:00Z", createdBy: "user-5",
  },
  {
    id: "inc-004", type: "commute", date: "2026-01-08", location: "Accès parking P3 Orly",
    siteId: "s-ory", entityId: "ent-alzp", activityId: "act-piste",
    description: "Collision véhicule personnel avec borne de parking à l'entrée du site. Verglas.",
    injuryType: "Cervicalgies", stopWork: true, daysLost: 5, tempWorker: false, commute: true, relapse: false,
    status: "reported", createdAt: "2026-01-08T07:10:00Z", createdBy: "user-2",
  },
  {
    id: "inc-005", type: "hazardous_situation", date: "2026-01-22", location: "Aire de stationnement avions, poste 14",
    siteId: "s-cdg", entityId: "ent-art", activityId: "act-trafic",
    description: "Fuite hydraulique détectée sur un push-back, risque de glissade. Signalé par chef d'équipe.",
    stopWork: false, daysLost: 0, tempWorker: false, commute: false, relapse: false,
    status: "draft", createdAt: "2026-01-22T16:00:00Z", createdBy: "user-4",
  },
  {
    id: "inc-006", type: "at_with_stop", date: "2026-02-05", location: "Zone fret, quai 7",
    siteId: "s-cdg", entityId: "ent-arf", activityId: "act-fret",
    description: "Lombalgie aiguë suite à manutention manuelle de colis hors gabarit (32 kg). Gestes et postures non respectés.",
    injuryType: "Lombalgie", stopWork: true, daysLost: 21, tempWorker: false, commute: false, relapse: false,
    status: "under_investigation", createdAt: "2026-02-05T11:30:00Z", createdBy: "user-1",
  },
];

// ===================== MOCK ACTIONS =====================
export const MOCK_ACTIONS: Action[] = [
  {
    id: "act-001", title: "Installer balisage antidérapant piste 3", description: "Pose de marquage au sol et balisage lumineux zone mouillée",
    stopLevel: "technical", priority: "high", ownerUserId: "user-2", ownerName: "Marc Dupont",
    dueDate: "2026-03-01", cost: 4500, status: "in_progress", siteId: "s-cdg", entityId: "ent-arp2",
    linkedIncidentId: "inc-001", createdAt: "2025-11-20T10:00:00Z", createdBy: "user-1",
  },
  {
    id: "act-002", title: "Formation gestes et postures fret", description: "Session de recyclage manutention manuelle pour équipes quai fret",
    stopLevel: "ppe_training", priority: "critical", ownerUserId: "user-3", ownerName: "Sophie Martin",
    dueDate: "2026-02-28", cost: 2200, status: "not_started", siteId: "s-cdg", entityId: "ent-arf",
    linkedIncidentId: "inc-006", createdAt: "2026-02-06T09:00:00Z", createdBy: "user-1",
  },
  {
    id: "act-003", title: "Remplacement système d'alerte convoyeurs T2", description: "Installer signal sonore et lumineux avant redémarrage automatique",
    stopLevel: "technical", priority: "critical", ownerUserId: "user-4", ownerName: "Jean Leroy",
    dueDate: "2026-01-31", status: "overdue", siteId: "s-ory", entityId: "ent-alzp",
    linkedIncidentId: "inc-003", createdAt: "2025-12-12T14:00:00Z", createdBy: "user-5",
  },
  {
    id: "act-004", title: "Audit mensuel états de surfaces pistes", description: "Check-list état des sols zones d'opération. Rapport mensuel.",
    stopLevel: "organizational", priority: "medium", ownerUserId: "user-2", ownerName: "Marc Dupont",
    dueDate: "2026-06-30", status: "in_progress", siteId: "s-cdg", entityId: "ent-arp2",
    createdAt: "2025-10-01T08:00:00Z", createdBy: "user-1",
  },
  {
    id: "act-005", title: "Mise à jour procédure maintenance tracteurs", description: "Intégrer check EPI thermiques avant intervention sur surfaces chaudes",
    stopLevel: "organizational", priority: "high", ownerUserId: "user-3", ownerName: "Sophie Martin",
    dueDate: "2026-03-15", status: "not_started", siteId: "s-cdg", entityId: "ent-gimap",
    linkedIncidentId: "inc-002", createdAt: "2025-12-05T10:00:00Z", createdBy: "user-3",
  },
  {
    id: "act-006", title: "Traitement verglas accès parking P3", description: "Convention déneigement / salage avec prestataire. Contrat annuel.",
    stopLevel: "substitution", priority: "high", ownerUserId: "user-6", ownerName: "Claire Moreau",
    dueDate: "2026-04-01", cost: 8000, status: "in_progress", siteId: "s-ory", entityId: "ent-alzp",
    linkedIncidentId: "inc-004", createdAt: "2026-01-10T09:00:00Z", createdBy: "user-2",
  },
];

// ===================== MOCK CSSCT =====================
export const MOCK_CSSCT_SESSIONS: CssctSession[] = [
  { id: "css-001", date: "2026-01-15", siteId: "s-cdg", entityId: "ent-arp2", agenda: "Bilan AT Q4 2025, Plan prévention hiver, Suivi actions piste", status: "completed", decisionsCount: 4 },
  { id: "css-002", date: "2026-02-12", siteId: "s-ory", entityId: "ent-alzp", agenda: "Retour presqu'accident convoyeurs, EPI, Formation intérimaires", status: "completed", decisionsCount: 3 },
  { id: "css-003", date: "2026-03-20", siteId: "s-cdg", entityId: "ent-arf", agenda: "Manutention fret, ergonomie postes, PAPRIPACT suivi", status: "planned", decisionsCount: 0 },
];

// ===================== DASHBOARD KPIs =====================
export const DASHBOARD_STATS = {
  totalIncidents: 6,
  atWithStop: 2,
  atWithoutStop: 1,
  daysLost: 38,
  frequencyRate: 18.5,
  gravityRate: 1.2,
  totalActions: 6,
  actionsOverdue: 1,
  actionsCompleted: 0,
  nearMisses: 1,
  hazardousSituations: 1,
};

export const MONTHLY_TREND = [
  { month: "Sep", incidents: 1, daysLost: 3, actions: 2 },
  { month: "Oct", incidents: 2, daysLost: 8, actions: 3 },
  { month: "Nov", incidents: 3, daysLost: 15, actions: 4 },
  { month: "Déc", incidents: 2, daysLost: 0, actions: 3 },
  { month: "Jan", incidents: 3, daysLost: 5, actions: 5 },
  { month: "Fév", incidents: 1, daysLost: 21, actions: 2 },
];

export const TOP_CAUSES = [
  { cause: "Manutention manuelle", count: 8, percentage: 28 },
  { cause: "Chute de plain-pied", count: 6, percentage: 21 },
  { cause: "Contact objet/surface", count: 5, percentage: 17 },
  { cause: "Circulation véhicules", count: 4, percentage: 14 },
  { cause: "Équipements défectueux", count: 3, percentage: 10 },
  { cause: "Autres", count: 3, percentage: 10 },
];
