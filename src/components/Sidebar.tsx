"use client";

import Image from "next/image";
import {
  IconDashboard,
  IconUsers,
  IconHall,
  IconCalendarPlus,
  IconTag,
  IconInvoice,
  IconCash,
  IconCalendar,
  IconExpense,
  IconReport,
} from "./icons";
import { canRead } from "@/lib/permissions";
import type { Role } from "@/db/schema";

export const NAV = [
  { key: "accueil", label: "Accueil", icon: IconDashboard, group: "" },
  { key: "dashboard", label: "Tableau de bord", icon: IconDashboard, group: "Pilotage" },
  { key: "calendrier", label: "Calendrier", icon: IconCalendar, group: "Pilotage" },
  { key: "reservations", label: "Réservations", icon: IconCalendarPlus, group: "Exploitation" },
  { key: "clients", label: "CRM Clients", icon: IconUsers, group: "Exploitation" },
  { key: "salles", label: "Salles", icon: IconHall, group: "Exploitation" },
  { key: "prestations", label: "Prestations", icon: IconTag, group: "Exploitation" },
  { key: "facturation", label: "Facturation", icon: IconInvoice, group: "Finance" },
  { key: "paiements", label: "Paiements", icon: IconCash, group: "Finance" },
  { key: "depenses", label: "Dépenses", icon: IconExpense, group: "Finance" },
  { key: "rapports", label: "Rapports", icon: IconReport, group: "Finance" },
];

export default function Sidebar({
  active,
  onSelect,
  open,
  role,
}: {
  active: string;
  onSelect: (k: string) => void;
  open: boolean;
  role?: Role;
}) {
  const visible = NAV.filter((n) => !n.group || !role || canRead(role, n.key));
  const groups = [...new Set(visible.filter((n) => n.group).map((n) => n.group))];
  return (
    <aside
      className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col text-slate-200 transition-transform lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
      style={{ background: "#241c15" }}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1">
          <Image src="/logo-elfares.png" alt="HOTEL EL FARES" width={40} height={40} className="h-9 w-9 object-contain" />
        </div>
        <div>
          <div className="text-sm font-extrabold tracking-wide text-white">HOTEL EL FARES</div>
          <div className="text-[10px] uppercase tracking-widest text-[#f5a623]">ERP Réception</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <button
          onClick={() => onSelect("accueil")}
          className={`mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            active === "accueil" ? "bg-[#f5a623] text-white" : "text-slate-300 hover:bg-white/10"
          }`}
        >
          <IconDashboard className="h-5 w-5" /> Accueil
        </button>
        {groups.map((g) => (
          <div key={g} className="mb-3">
            <div className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">{g}</div>
            {visible.filter((n) => n.group === g).map((n) => {
              const Ic = n.icon;
              const isActive = active === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => onSelect(n.key)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? "bg-[#f5a623] text-white shadow" : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <Ic className="h-5 w-5" /> {n.label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-5 py-3 text-[10px] text-slate-500">
        ★★★★★ Spa & Conférences<br />© {new Date().getFullYear()} HOTEL EL FARES
      </div>
    </aside>
  );
}
