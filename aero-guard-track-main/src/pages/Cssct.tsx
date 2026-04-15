import { motion } from "framer-motion";
import { Users, Plus, Download, Eye, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MOCK_CSSCT_SESSIONS, SITES, ENTITIES } from "@/data/mock";

const STATUS_STYLES = {
  planned: { label: "Planifiée", class: "bg-sst-yellow/10 text-sst-yellow" },
  in_progress: { label: "En cours", class: "bg-sst-blue/10 text-sst-blue" },
  completed: { label: "Terminée", class: "bg-sst-green/10 text-sst-green" },
};

export default function Cssct() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CSSCT</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Réunions, PV, décisions et suivi des actions</p>
        </div>
        <Button className="bg-accent text-accent-foreground hover:bg-sst-orange-light gap-2">
          <Plus className="w-4 h-4" />
          Nouvelle session
        </Button>
      </div>

      <div className="space-y-3">
        {MOCK_CSSCT_SESSIONS.map((session, i) => {
          const site = SITES.find((s) => s.id === session.siteId);
          const entity = ENTITIES.find((e) => e.id === session.entityId);

          return (
            <motion.div
              key={session.id}
              className="stat-card flex items-center gap-4 cursor-pointer hover:border-accent/40"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="w-11 h-11 rounded-lg bg-sst-green/10 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-sst-green" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">{session.date}</p>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">{site?.name} — {entity?.code}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{session.agenda}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{session.decisionsCount} décision(s)</span>
                </div>
                <span className={`badge-status text-[10px] ${STATUS_STYLES[session.status].class}`}>
                  {STATUS_STYLES[session.status].label}
                </span>
                <Button variant="outline" size="sm" className="text-xs gap-1">
                  <Eye className="w-3 h-3" /> Ouvrir
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
