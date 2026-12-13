
"use client";

import {
  Home,
  Video,
  CalendarDays,
  Users,
  MessageSquare,
  Phone,
  Settings,
} from "lucide-react";
import Logo from "./Logo";

const items = [
  { icon: Home, label: "Home" },
  { icon: Video, label: "Meetings" },
  { icon: CalendarDays, label: "Calendar" },
  { icon: MessageSquare, label: "Team Chat" },
  { icon: Phone, label: "Phone" },
  { icon: Users, label: "Contacts" },
];

export default function Sidebar() {
  function handleNavigation(label: string) {
    if (label === "Home") {
      window.location.href = "/";
    } else {
      window.dispatchEvent(
        new CustomEvent("dashboard-navigation", {
          detail: label,
        })
      );
    }
  }

  return (
    <aside className="hidden w-[220px] shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="px-6 py-5">
        <Logo />
      </div>

      <nav className="flex-1 px-3">
        {items.map(({ icon: Icon, label }) => (
          <button
            key={label}
            onClick={() => handleNavigation(label)}
            className="mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] font-bold text-ink-muted transition-colors hover:bg-slate-100"
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          onClick={() => handleNavigation("Settings")}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-bold text-ink-muted hover:bg-slate-100"
        >
          <Settings size={19} />
          Settings
        </button>
      </div>
    </aside>
  );
}
