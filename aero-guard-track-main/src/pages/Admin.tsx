import { motion } from "framer-motion";
import { Settings, Building2, Users, Layers, Shield, Tag, Gauge, MapPin } from "lucide-react";
import { SITES, ENTITIES, ACTIVITIES, REGIONS } from "@/data/mock";

const ADMIN_SECTIONS = [
  { icon: MapPin, label: "Régions", count: REGIONS.length, desc: "Gérer les régions opérationnelles" },
  { icon: Building2, label: "Sites", count: SITES.length, desc: "Gérer les sites et escales" },
  { icon: Tag, label: "Activités", count: ACTIVITIES.length, desc: "Catégories d'activité" },
  { icon: Layers, label: "Entités", count: ENTITIES.length, desc: "Codes entités opérationnelles" },
  { icon: Users, label: "Utilisateurs & Rôles", count: 24, desc: "RBAC, périmètres" },
  { icon: Shield, label: "Familles de risques", count: 8, desc: "Classification des risques" },
  { icon: Gauge, label: "Matrice gravité/probabilité", count: 1, desc: "Cotation des risques" },
];

export default function Admin() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Administration</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Données de référence, utilisateurs et paramètres</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ADMIN_SECTIONS.map((section, i) => (
          <motion.div
            key={section.label}
            className="stat-card cursor-pointer hover:border-accent/40"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <section.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{section.label}</p>
                <p className="text-[10px] text-muted-foreground">{section.desc}</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="text-xs text-muted-foreground">{section.count} éléments</span>
              <span className="text-xs text-accent font-medium cursor-pointer hover:underline">Gérer →</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Sites by region */}
      <motion.div
        className="stat-card"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
      >
        <h3 className="text-sm font-semibold text-foreground mb-3">Sites par région</h3>
        <div className="space-y-3">
          {REGIONS.map((region) => {
            const regionSites = SITES.filter((s) => s.regionId === region.id);
            return (
              <div key={region.id}>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5">{region.name}</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                  {regionSites.map((site) => (
                    <div key={site.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/50">
                      <div className="w-2 h-2 rounded-full bg-sst-green shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-foreground">{site.code}</p>
                        <p className="text-[10px] text-muted-foreground">{site.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
