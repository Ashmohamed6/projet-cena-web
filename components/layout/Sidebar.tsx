"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  AlertTriangle,
  ShieldCheck,
  Vote,
  Building2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

function NavLink({
  href,
  label,
  icon: Icon, // ✅ on prend "icon" et on le renomme "Icon"
  active,
}: NavItem & { active: boolean }) {
  return (
    <Link
      href={href}
      className={[
        "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all",
        active
          ? "bg-gradient-to-r from-benin-green-500 to-benin-green-600 text-white shadow-lg shadow-benin-green-500/30"
          : "text-gray-700 hover:bg-benin-green-50 hover:text-benin-green-700",
      ].join(" ")}
    >
      <Icon className={`h-5 w-5 ${active ? "" : "group-hover:scale-110 transition-transform"}`} />
      <span>{label}</span>
    </Link>
  );
}

function ElectionTypeIcon({ type }: { type: string }) {
  const icons: Record<string, LucideIcon> = {
    legislative: Vote,
    communale: Building2,
    presidentielle: Users,
  };

  const colors: Record<string, string> = {
    legislative: "from-blue-500 to-blue-600",
    communale: "from-benin-green-500 to-benin-green-600",
    presidentielle: "from-purple-500 to-purple-600",
  };

  const Icon = icons[type] ?? Vote;
  const color = colors[type] ?? "from-gray-500 to-gray-600";

  return (
    <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${color} text-white shadow-md`}>
      <Icon className="h-5 w-5" />
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { activeElectionType, activeElectionId, elections } = useAuthStore();

  const type = activeElectionType || "legislative";
  const base = `/dashboard/${type}`;

  const activeElection = elections?.find((e) => e.id === activeElectionId);

  const items: NavItem[] = [
    { href: base, label: "Tableau de bord", icon: LayoutDashboard },
    { href: `${base}/pv`, label: "Gestion PV", icon: FileText },
    { href: `${base}/resultats`, label: "Résultats", icon: BarChart3 },
    { href: `${base}/incidents`, label: "Incidents", icon: AlertTriangle },
    { href: `${base}/audit`, label: "Audit Trail", icon: ShieldCheck },
  ];

  const electionLabels: Record<string, string> = {
    legislative: "Législatives",
    communale: "Communales",
    presidentielle: "Présidentielle",
  };

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-white to-gray-50">
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <ElectionTypeIcon type={type} />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-benin-green-600 uppercase tracking-wide">
              {electionLabels[type] || "Élection"}
            </div>
            <div className="truncate text-sm font-bold text-gray-900">
              {activeElection?.nom || "Bénin 2026"}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-3">
          <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Navigation
          </div>
        </div>

        <nav className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.href}
              {...item}
              active={pathname === item.href || pathname.startsWith(item.href + "/")}
            />
          ))}
        </nav>
      </div>

      <div className="border-t border-gray-200 p-4">
        <div className="rounded-lg bg-gradient-to-r from-benin-yellow-50 to-benin-red-50 border border-benin-yellow-200 p-3">
          <div className="text-xs font-semibold text-gray-700 mb-1">Élection active</div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-benin-green-700">
              ID: {activeElectionId ?? "—"}
            </span>
            <div className="h-2 w-2 rounded-full bg-benin-green-500 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
