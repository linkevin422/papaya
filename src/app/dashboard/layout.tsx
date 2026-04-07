"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageProvider";
import { LayoutGrid, Settings } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const navItems = [
    {
      href: "/dashboard",
      label: t("overview"),
      icon: LayoutGrid,
      active: pathname === "/dashboard",
    },
    {
      href: "/dashboard/settings",
      label: t("settings"),
      icon: Settings,
      active: pathname.startsWith("/dashboard/settings"),
    },
  ];

  return (
    <div className="min-h-[calc(100dvh-4.5rem)] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_30%)] text-neutral-100">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 md:grid-cols-[260px_minmax(0,1fr)] md:px-6 md:py-8">
        <aside className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.24)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              Workspace
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {t("dashboard")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/55">
              {t("dashboard_shell_copy")}
            </p>
          </div>

          <nav className="hidden rounded-3xl border border-white/10 bg-white/[0.02] p-3 md:block">
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    item.active
                      ? "bg-white text-black shadow-sm"
                      : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          <nav className="flex gap-2 overflow-x-auto pb-1 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                  item.active
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/[0.03] text-white/70"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
