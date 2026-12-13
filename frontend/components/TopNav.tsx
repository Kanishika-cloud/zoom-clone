
"use client";

import { useState } from "react";
import { Search, Settings, Bell } from "lucide-react";
import Logo from "./Logo";

export default function TopNav({ name }: { name: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="md:hidden">
        <Logo />
      </div>

      <div className="relative hidden w-full max-w-md items-center md:flex">
        <Search size={17} className="absolute left-3 text-slate-400" />
        <input
          className="field !rounded-full !bg-slate-100 !py-2 pl-10"
          placeholder="Search"
          aria-label="Search"
        />
      </div>

      <div className="relative flex items-center gap-1">
        <button
          aria-label="Notifications"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("dashboard-navigation", {
                detail: "Notifications",
              })
            )
          }
          className="rounded-full p-2 text-ink-muted hover:bg-slate-100"
        >
          <Bell size={20} />
        </button>

        <button
          aria-label="Settings"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("dashboard-navigation", {
                detail: "Settings",
              })
            )
          }
          className="rounded-full p-2 text-ink-muted hover:bg-slate-100"
        >
          <Settings size={20} />
        </button>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Profile"
          className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-zoom text-sm font-bold text-white"
        >
          {name.slice(0, 1).toUpperCase()}
        </button>

        {open && (
          <div className="absolute right-0 top-12 z-30 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zoom font-bold text-white">
                {name.slice(0, 1)}
              </div>

              <div>
                <div className="font-bold">{name}</div>
                <div className="text-sm text-ink-muted">
                  user@example.com
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-md bg-zoom-light px-3 py-2 text-xs font-bold text-zoom">
              Basic · Free
            </div>

            <button
              className="mt-3 w-full rounded-lg border border-slate-300 py-2 text-sm font-bold hover:bg-slate-50"
              onClick={() => setOpen(false)}
            >
              Sign out (placeholder)
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
