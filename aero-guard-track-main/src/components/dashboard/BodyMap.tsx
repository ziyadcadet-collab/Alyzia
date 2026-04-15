import { useMemo } from "react";

interface BodyZone {
  id: string;
  label: string;
  path: string;
  count: number;
}

const BODY_ZONES: Omit<BodyZone, "count">[] = [
  { id: "head", label: "Tête", path: "M 95,18 C 95,8 105,8 105,18 L 105,30 C 105,36 95,36 95,30 Z" },
  { id: "neck", label: "Cou", path: "M 97,36 L 103,36 L 103,42 L 97,42 Z" },
  { id: "shoulder_l", label: "Épaule G", path: "M 80,42 L 97,42 L 97,50 L 82,50 Z" },
  { id: "shoulder_r", label: "Épaule D", path: "M 103,42 L 120,42 L 118,50 L 103,50 Z" },
  { id: "upper_arm_l", label: "Bras G", path: "M 76,50 L 82,50 L 80,72 L 74,72 Z" },
  { id: "upper_arm_r", label: "Bras D", path: "M 118,50 L 124,50 L 126,72 L 120,72 Z" },
  { id: "forearm_l", label: "Avant-bras G", path: "M 72,72 L 80,72 L 76,95 L 70,95 Z" },
  { id: "forearm_r", label: "Avant-bras D", path: "M 120,72 L 128,72 L 130,95 L 124,95 Z" },
  { id: "hand_l", label: "Main G", path: "M 68,95 L 76,95 L 74,108 L 66,108 Z" },
  { id: "hand_r", label: "Main D", path: "M 124,95 L 132,95 L 134,108 L 126,108 Z" },
  { id: "chest", label: "Tronc", path: "M 90,42 Q 100,40 110,42 L 110,72 Q 100,74 90,72 Z" },
  { id: "abdomen", label: "Abdomen", path: "M 90,72 Q 100,74 110,72 L 110,88 Q 100,90 90,88 Z" },
  { id: "upper_leg_l", label: "Cuisse G", path: "M 88,88 L 99,88 L 96,118 L 86,118 Z" },
  { id: "upper_leg_r", label: "Cuisse D", path: "M 101,88 L 112,88 L 114,118 L 104,118 Z" },
  { id: "knee_l", label: "Genou G", path: "M 85,118 L 97,118 L 96,128 L 84,128 Z" },
  { id: "knee_r", label: "Genou D", path: "M 103,118 L 115,118 L 116,128 L 104,128 Z" },
  { id: "lower_leg_l", label: "Jambe G", path: "M 84,128 L 96,128 L 94,155 L 82,155 Z" },
  { id: "lower_leg_r", label: "Jambe D", path: "M 104,128 L 116,128 L 118,155 L 106,155 Z" },
  { id: "foot_l", label: "Pied G", path: "M 80,155 L 94,155 L 92,165 L 78,165 Z" },
  { id: "foot_r", label: "Pied D", path: "M 106,155 L 120,155 L 122,165 L 108,165 Z" },
];

// Map injury types from incidents to body zones
const INJURY_TO_ZONE: Record<string, string> = {
  "Entorse cheville": "foot_l",
  "Brûlure légère main": "hand_r",
  "Cervicalgies": "neck",
  "Lombalgie": "abdomen",
  "Contusion épaule": "shoulder_l",
  "Fracture doigt": "hand_l",
  "Tendinite poignet": "forearm_r",
  "Coupure bras": "upper_arm_l",
  "Contusion genou": "knee_l",
  "Traumatisme crânien": "head",
};

function getHeatColor(count: number, max: number): string {
  if (count === 0) return "hsl(var(--muted))";
  const intensity = Math.min(count / Math.max(max, 1), 1);
  if (intensity <= 0.33) return "hsl(45, 93%, 47%)";   // yellow
  if (intensity <= 0.66) return "hsl(25, 95%, 53%)";   // orange
  return "hsl(0, 72%, 51%)";                            // red
}

interface BodyMapProps {
  injuries: { type?: string; count: number }[];
}

export default function BodyMap({ injuries }: BodyMapProps) {
  const zones = useMemo(() => {
    const counts: Record<string, number> = {};
    injuries.forEach(inj => {
      const zone = INJURY_TO_ZONE[inj.type || ""] || "";
      if (zone) counts[zone] = (counts[zone] || 0) + inj.count;
    });
    return BODY_ZONES.map(z => ({ ...z, count: counts[z.id] || 0 }));
  }, [injuries]);

  const max = Math.max(...zones.map(z => z.count), 1);
  const affected = zones.filter(z => z.count > 0);

  return (
    <div className="flex items-start gap-4">
      <svg viewBox="60 5 80 170" className="w-32 h-52 shrink-0">
        {zones.map(z => (
          <path
            key={z.id}
            d={z.path}
            fill={getHeatColor(z.count, max)}
            stroke="hsl(var(--border))"
            strokeWidth="0.5"
            opacity={z.count > 0 ? 0.85 : 0.3}
            className="transition-all duration-300"
          >
            <title>{z.label}: {z.count}</title>
          </path>
        ))}
      </svg>
      <div className="space-y-1.5 flex-1 min-w-0">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Zones touchées</p>
        {affected.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">Aucune donnée</p>
        ) : (
          affected.sort((a, b) => b.count - a.count).map(z => (
            <div key={z.id} className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: getHeatColor(z.count, max) }} />
              <span className="text-muted-foreground truncate flex-1">{z.label}</span>
              <span className="font-medium text-foreground">{z.count}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
