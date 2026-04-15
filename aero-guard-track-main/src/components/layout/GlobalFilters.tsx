import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFilters } from "@/hooks/useFilters";
import { REGIONS, SITES, ACTIVITIES, ENTITIES, getSitesForRegion, getActivitiesForSite, getEntitiesForSiteActivity } from "@/data/mock";
import { Filter, Calendar } from "lucide-react";

export default function GlobalFilters() {
  const { filters, setFilters } = useFilters();

  const filteredSites = filters.regionId
    ? getSitesForRegion(filters.regionId)
    : SITES;

  const filteredActivities = filters.siteId
    ? getActivitiesForSite(filters.siteId)
    : ACTIVITIES;

  const filteredEntities = filters.siteId
    ? getEntitiesForSiteActivity(filters.siteId, filters.activityId)
    : ENTITIES;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Filter className="w-3.5 h-3.5" />
        <span>Filtres</span>
      </div>

      {/* Region */}
      <Select
        value={filters.regionId || "all"}
        onValueChange={(v) =>
          setFilters({ ...filters, regionId: v === "all" ? null : v, siteId: null, activityId: null, entityId: null })
        }
      >
        <SelectTrigger className="h-8 w-[140px] text-xs">
          <SelectValue placeholder="Toutes régions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes régions</SelectItem>
          {REGIONS.map((r) => (
            <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Site */}
      <Select
        value={filters.siteId || "all"}
        onValueChange={(v) =>
          setFilters({ ...filters, siteId: v === "all" ? null : v, activityId: null, entityId: null })
        }
      >
        <SelectTrigger className="h-8 w-[150px] text-xs">
          <SelectValue placeholder="Tous les sites" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tous les sites</SelectItem>
          {filteredSites.map((s) => (
            <SelectItem key={s.id} value={s.id}>{s.code} – {s.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Activity */}
      <Select
        value={filters.activityId || "all"}
        onValueChange={(v) =>
          setFilters({ ...filters, activityId: v === "all" ? null : v, entityId: null })
        }
      >
        <SelectTrigger className="h-8 w-[150px] text-xs">
          <SelectValue placeholder="Toutes activités" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes activités</SelectItem>
          {filteredActivities.map((a) => (
            <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Entity */}
      <Select
        value={filters.entityId || "all"}
        onValueChange={(v) =>
          setFilters({ ...filters, entityId: v === "all" ? null : v })
        }
      >
        <SelectTrigger className="h-8 w-[140px] text-xs">
          <SelectValue placeholder="Toutes entités" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes entités</SelectItem>
          {filteredEntities.map((e) => (
            <SelectItem key={e.id} value={e.id}>{e.code}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Period */}
      <Select
        value={filters.period}
        onValueChange={(v) => setFilters({ ...filters, period: v })}
      >
        <SelectTrigger className="h-8 w-[130px] text-xs">
          <Calendar className="w-3 h-3 mr-1" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="2025-2026">2025–2026</SelectItem>
          <SelectItem value="2024-2025">2024–2025</SelectItem>
          <SelectItem value="2023-2024">2023–2024</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
