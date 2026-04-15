// ALYZIA SST – Core Types

export interface Region {
  id: string;
  name: string;
  code: string;
}

export interface Site {
  id: string;
  name: string;
  code: string;
  regionId: string;
}

export interface Activity {
  id: string;
  code: string;
  name: string;
}

export interface Entity {
  id: string;
  code: string;
  name: string;
}

export interface SiteActivityEntity {
  siteId: string;
  activityId: string;
  entityId: string;
}

export interface Process {
  id: string;
  name: string;
  entityId: string;
}

export interface WorkUnit {
  id: string;
  name: string;
  entityId: string;
  processId: string;
}

export type AppRole =
  | "group_qse_admin"
  | "site_qse_admin"
  | "operations_manager"
  | "cssct_member"
  | "reporter"
  | "internal_auditor";

export interface User {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  siteScope: string[];
  entityScope: string[];
}

export type IncidentType =
  | "at_with_stop"
  | "at_without_stop"
  | "commute"
  | "relapse"
  | "near_miss"
  | "hazardous_situation";

export type IncidentStatus =
  | "draft"
  | "reported"
  | "under_investigation"
  | "analyzed"
  | "closed";

export interface Incident {
  id: string;
  type: IncidentType;
  date: string;
  location: string;
  siteId: string;
  entityId: string;
  activityId?: string;
  processId?: string;
  workUnitId?: string;
  description: string;
  injuryType?: string;
  stopWork: boolean;
  daysLost: number;
  tempWorker: boolean;
  commute: boolean;
  relapse: boolean;
  status: IncidentStatus;
  createdAt: string;
  createdBy: string;
}

export type StopLevel = "substitution" | "technical" | "organizational" | "ppe_training";

export type ActionStatus = "not_started" | "in_progress" | "completed" | "overdue" | "cancelled";
export type ActionPriority = "critical" | "high" | "medium" | "low";

export interface Action {
  id: string;
  title: string;
  description: string;
  stopLevel: StopLevel;
  priority: ActionPriority;
  ownerUserId: string;
  ownerName: string;
  dueDate: string;
  cost?: number;
  status: ActionStatus;
  siteId: string;
  entityId: string;
  linkedIncidentId?: string;
  linkedCssctDecisionId?: string;
  linkedPapripactId?: string;
  createdAt: string;
  createdBy: string;
}

export interface CssctSession {
  id: string;
  date: string;
  siteId: string;
  entityId: string;
  agenda: string;
  status: "planned" | "in_progress" | "completed";
  decisionsCount: number;
}

export interface GlobalFilters {
  regionId: string | null;
  siteId: string | null;
  activityId: string | null;
  entityId: string | null;
  period: string;
}

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  at_with_stop: "AT avec arrêt",
  at_without_stop: "AT sans arrêt",
  commute: "Trajet",
  relapse: "Rechute",
  near_miss: "Presqu'accident",
  hazardous_situation: "Situation dangereuse",
};

export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  not_started: "Non démarré",
  in_progress: "En cours",
  completed: "Terminé",
  overdue: "En retard",
  cancelled: "Annulé",
};

export const PRIORITY_LABELS: Record<ActionPriority, string> = {
  critical: "Critique",
  high: "Haute",
  medium: "Moyenne",
  low: "Basse",
};

export const STOP_LEVEL_LABELS: Record<StopLevel, string> = {
  substitution: "Substitution",
  technical: "Technique",
  organizational: "Organisationnel",
  ppe_training: "EPI / Formation",
};

export const ROLE_LABELS: Record<AppRole, string> = {
  group_qse_admin: "Admin QSE Groupe",
  site_qse_admin: "Admin QSE Site",
  operations_manager: "Responsable Opérations",
  cssct_member: "Membre CSSCT/CSE",
  reporter: "Déclarant",
  internal_auditor: "Auditeur Interne",
};
