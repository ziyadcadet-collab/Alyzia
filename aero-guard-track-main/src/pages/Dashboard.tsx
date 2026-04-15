import { motion } from "framer-motion";
import {
  AlertTriangle, TrendingUp, Clock, Activity, ShieldAlert, CalendarDays,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import BodyMap from "@/components/dashboard/BodyMap";
import { useIncidents } from "@/hooks/useIncidents";
import { useMemo } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35 } }),
};

export default function Dashboard() {
  const { data: incidents = [], isLoading } = useIncidents();

  const stats = useMemo(() => {
    const atWithStop = incidents.filter(i => i.type === "at_with_stop").length;
    const daysLost = incidents.reduce((s, i) => s + (i.days_lost || 0), 0);
    const nearMisses = incidents.filter(i => i.type === "near_miss").length;
    const hazardous = incidents.filter(i => i.type === "hazardous_situation").length;
    return { total: incidents.length, atWithStop, daysLost, nearMisses, hazardous, frequencyRate: 0, gravityRate: 0 };
  }, [incidents]);

  const injuries = useMemo(() => {
    const counts: Record<string, number> = {};
    incidents.forEach(i => {
      if (i.injury_type) counts[i.injury_type] = (counts[i.injury_type] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({ type, count }));
  }, [incidents]);

  const monthlyTrend = useMemo(() => {
    const months: Record<string, { incidents: number; daysLost: number }> = {};
    incidents.forEach(inc => {
      const m = inc.date.slice(0, 7);
      if (!months[m]) months[m] = { incidents: 0, daysLost: 0 };
      months[m].incidents++;
      months[m].daysLost += inc.days_lost || 0;
    });
    return Object.entries(months).sort().slice(-12).map(([month, data]) => ({ month: month.slice(5), ...data }));
  }, [incidents]);

  // Top 10 injury natures
  const topInjuryNatures = useMemo(() => {
    const counts: Record<string, number> = {};
    incidents.forEach(i => {
      const val = (i as any).injury_nature;
      if (val) counts[val] = (counts[val] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name: name.length > 25 ? name.slice(0, 22) + "…" : name, count, fullName: name }));
  }, [incidents]);

  // Top 10 body parts
  const topBodyParts = useMemo(() => {
    const counts: Record<string, number> = {};
    incidents.forEach(i => {
      const parts = (i as any).body_parts as string[] | null;
      if (parts) parts.forEach(p => { counts[p] = (counts[p] || 0) + 1; });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name: name.length > 25 ? name.slice(0, 22) + "…" : name, count, fullName: name }));
  }, [incidents]);

  // Top 10 mechanisms
  const topMechanisms = useMemo(() => {
    const counts: Record<string, number> = {};
    incidents.forEach(i => {
      const val = (i as any).mechanism;
      if (val) counts[val] = (counts[val] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name: name.length > 30 ? name.slice(0, 27) + "…" : name, count, fullName: name }));
  }, [incidents]);

  const KPI_CARDS = [
    { label: "Accidents avec arrêt", value: stats.atWithStop, icon: AlertTriangle, color: "text-sst-red", bg: "bg-sst-red/10" },
    { label: "Jours perdus", value: stats.daysLost, icon: CalendarDays, color: "text-sst-orange", bg: "bg-sst-orange/10", unit: "j" },
    { label: "Taux de fréquence", value: stats.frequencyRate, icon: Activity, color: "text-sst-blue", bg: "bg-sst-blue/10" },
    { label: "Taux de gravité", value: stats.gravityRate, icon: TrendingUp, color: "text-sst-purple", bg: "bg-sst-purple/10" },
    { label: "Total incidents", value: stats.total, icon: Clock, color: "text-sst-yellow", bg: "bg-sst-yellow/10" },
    { label: "Presqu'accidents", value: stats.nearMisses + stats.hazardous, icon: ShieldAlert, color: "text-sst-green", bg: "bg-sst-green/10" },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-md">
          <p className="text-xs font-medium text-foreground">{payload[0]?.payload?.fullName || payload[0]?.payload?.name}</p>
          <p className="text-xs text-muted-foreground">{payload[0]?.value} incident(s)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Tableau de bord</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Vue d'ensemble Santé & Sécurité au Travail</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {KPI_CARDS.map((kpi, i) => (
          <motion.div key={kpi.label} className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={i}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon className={`w-[18px] h-[18px] ${kpi.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">{isLoading ? "…" : kpi.value}{kpi.unit || ""}</div>
            <div className="text-xs text-muted-foreground mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <motion.div className="stat-card lg:col-span-2" variants={fadeUp} initial="hidden" animate="show" custom={6}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Tendance incidents & jours perdus</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="gradIncidents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(25,95%,53%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(25,95%,53%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradDays" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(210,80%,55%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(210,80%,55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215,16%,47%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(215,16%,47%)" }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid hsl(214,20%,88%)" }} />
              <Area type="monotone" dataKey="incidents" stroke="hsl(25,95%,53%)" fill="url(#gradIncidents)" strokeWidth={2} name="Incidents" />
              <Area type="monotone" dataKey="daysLost" stroke="hsl(210,80%,55%)" fill="url(#gradDays)" strokeWidth={2} name="Jours perdus" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={7}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Derniers incidents</h3>
          <div className="space-y-2">
            {incidents.slice(0, 5).map(inc => (
              <div key={inc.id} className="flex items-start gap-2 p-2 rounded-lg bg-muted/50">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${inc.stop_work ? "bg-sst-red" : inc.type === "near_miss" ? "bg-sst-yellow" : "bg-sst-orange"}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-foreground truncate">{inc.description.slice(0, 60)}…</p>
                  <p className="text-[10px] text-muted-foreground">{inc.location} · {inc.date}</p>
                </div>
              </div>
            ))}
            {incidents.length === 0 && !isLoading && <p className="text-xs text-muted-foreground text-center py-4">Aucun incident</p>}
          </div>
        </motion.div>

        <motion.div className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={7.5}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Nature des lésions</h3>
          <BodyMap injuries={injuries} />
        </motion.div>
      </div>

      {/* Charts row 2: SST Top 10 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={8}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Top lésions</h3>
          {topInjuryNatures.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topInjuryNatures} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} width={120} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="hsl(0,72%,51%)" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={9}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Top parties du corps</h3>
          {topBodyParts.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topBodyParts} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} width={120} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="hsl(210,80%,55%)" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div className="stat-card" variants={fadeUp} initial="hidden" animate="show" custom={10}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Top mécanismes</h3>
          {topMechanisms.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topMechanisms} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} width={130} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="hsl(25,95%,53%)" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  );
}
