import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  AlertTriangle,
  Brain,
  ClipboardList,
  FileText,
  Users,
  BarChart3,
  Settings,
  ChevronLeft,
} from "lucide-react";
import alyziaLogo from "@/assets/logo-alyzia.png";

const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/incidents", label: "Incidents", icon: AlertTriangle },
  { to: "/analysis", label: "Analyse AT", icon: Brain },
  { to: "/actions", label: "Plan d'actions", icon: ClipboardList },
  { to: "/papripact", label: "PAPRIPACT", icon: FileText },
  { to: "/cssct", label: "CSSCT", icon: Users },
  { to: "/annual-report", label: "Bilan Annuel", icon: BarChart3 },
  { to: "/admin", label: "Administration", icon: Settings },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 ${
        collapsed ? "w-[68px]" : "w-[260px]"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border shrink-0">
        <img src={alyziaLogo} alt="Alyzia" className="w-9 h-9 rounded-lg shrink-0 object-cover" />
        {!collapsed && (
          <div className="animate-slide-in-left">
            <h1 className="text-base font-bold text-sidebar-accent-foreground tracking-tight">ALYZIA SST</h1>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`sidebar-link ${isActive ? "sidebar-link-active" : "sidebar-link-inactive"}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2.5 py-3 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-link sidebar-link-inactive w-full justify-center"
        >
          <ChevronLeft
            className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
          />
          {!collapsed && <span className="text-xs">Réduire</span>}
        </button>
      </div>
    </aside>
  );
}
