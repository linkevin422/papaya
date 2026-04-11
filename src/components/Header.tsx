"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProfile } from "@/context/ProfileProvider";
import { useLanguage } from "@/context/LanguageProvider";
import { createClient } from "@/lib/supabase";
import { PUBLIC_PAGES_ENABLED } from "@/lib/features";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Copy, ExternalLink, LayoutDashboard, LineChart, Menu, X } from "lucide-react";

export default function Header() {
  const { profile } = useProfile();
  const { t } = useLanguage();
  const pathname = usePathname();
  const supabase = createClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const publicPageHref = profile?.handle ? `/${profile.handle}` : "/login";

  const primaryLinks = [
    {
      href: "/dashboard",
      label: t("dashboard"),
      active: pathname.startsWith("/dashboard"),
      icon: LayoutDashboard,
    },
    {
      href: "/analytics",
      label: t("analytics"),
      active: pathname.startsWith("/analytics"),
      icon: LineChart,
    },
  ];

  const secondaryLinks = [
    {
      href: "/about",
      label: t("about"),
      active: pathname.startsWith("/about"),
    },
    {
      href: "/docs/flows",
      label: t("guide"),
      active: pathname.startsWith("/docs/flows"),
    },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const handleCopyPublicUrl = async () => {
    if (!profile?.handle) return;
    const url = `${window.location.origin}/${profile.handle}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-black/70 backdrop-blur-md supports-[backdrop-filter]:bg-black/60 transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        {/* Left: Logo */}
        <Link href="/" className="font-semibold flex items-center gap-2 shrink-0">
          Papaya
          <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-[10px] font-medium text-yellow-400 border border-yellow-500/40">
            Beta
          </span>
        </Link>

        <div className="hidden md:flex min-w-0 flex-1 items-center justify-between gap-6">
          <nav className="flex min-w-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
                  link.active
                    ? "bg-white text-black shadow-sm"
                    : "text-white/72 hover:bg-white/8 hover:text-white"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-4">
            <nav className="flex items-center gap-4 text-sm text-white/56">
              {secondaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition hover:text-white ${
                    link.active ? "text-white" : ""
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Auth controls (desktop) */}
            <div className="flex items-center gap-3 border-l border-white/10 pl-4">
              {profile ? (
                <div className="relative" ref={profileMenuRef}>
                  <button
                    onClick={() => setProfileMenuOpen((open) => !open)}
                    className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition hover:bg-white/[0.06]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-semibold text-black">
                      {(profile.handle ?? profile.name ?? "P").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="leading-tight">
                      <div className="max-w-[120px] truncate text-sm text-white">
                        {profile.name || "Papaya"}
                      </div>
                      <div className="max-w-[120px] truncate text-xs text-white/45">
                        @{profile.handle ?? "user"}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-white/45 transition ${
                        profileMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 top-[calc(100%+0.75rem)] w-64 rounded-2xl border border-white/10 bg-zinc-950/95 p-2 shadow-2xl backdrop-blur-xl">
                      <div className="border-b border-white/10 px-3 py-2">
                        <div className="text-sm text-white">
                          {profile.name || "Papaya"}
                        </div>
                        <div className="text-xs text-white/45">
                          @{profile.handle ?? "user"}
                        </div>
                      </div>

                      {PUBLIC_PAGES_ENABLED && (
                        <div className="py-2">
                          <Link
                            href={publicPageHref}
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white/78 transition hover:bg-white/[0.06] hover:text-white"
                          >
                            <span>公開頁面</span>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={handleCopyPublicUrl}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-white/78 transition hover:bg-white/[0.06] hover:text-white"
                          >
                            <span>{copied ? "已複製連結" : "複製公開連結"}</span>
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      <div className="border-t border-white/10 pt-2">
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center rounded-xl px-3 py-2 text-sm text-white/72 transition hover:bg-white/[0.06] hover:text-white"
                        >
                          {t("logout")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm text-white/72 transition hover:text-white"
                  >
                    {t("login")}
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black hover:bg-gray-200"
                  >
                    {t("signup")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Burger */}
        <div className="ml-auto flex items-center gap-2 md:hidden">
          {/* Mobile menu toggle */}
          <button
            className="p-2 rounded-lg hover:bg-white/10 active:scale-95 transition"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden absolute top-16 left-0 right-0 border-t border-white/10 bg-black/90 backdrop-blur-md animate-in fade-in slide-in-from-top duration-200"
        >
          <div className="space-y-6 px-4 py-5">
            {profile && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="text-sm text-white">{profile.name || "Papaya"}</div>
                <div className="text-xs text-white/45">@{profile.handle ?? "user"}</div>
              </div>
            )}

            <div>
              <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/35">
                App
              </p>
              <div className="space-y-2">
                {primaryLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition ${
                      link.active
                        ? "border-white/15 bg-white text-black"
                        : "border-white/10 bg-white/[0.03] text-white/85 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <link.icon className="h-4 w-4" />
                      <span>{link.label}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {PUBLIC_PAGES_ENABLED && profile?.handle && (
              <div>
                <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/35">
                  Public Page
                </p>
                <div className="space-y-2">
                  <Link
                    href={publicPageHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/85 transition hover:bg-white/[0.06]"
                  >
                    <span>以訪客查看</span>
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={handleCopyPublicUrl}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/85 transition hover:bg-white/[0.06]"
                  >
                    <span>{copied ? "已複製連結" : "複製公開連結"}</span>
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div>
              <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/35">
                Info
              </p>
              <div className="grid grid-cols-2 gap-2">
                {secondaryLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-2xl border px-4 py-3 text-center text-sm transition ${
                      link.active
                        ? "border-white/15 bg-white/10 text-white"
                        : "border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {profile ? (
              <button
                onClick={handleLogout}
                className="w-full rounded-2xl border border-white/10 px-4 py-3 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
              >
                {t("logout")}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-2xl border border-white/10 px-4 py-3 text-center text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-2xl bg-white px-4 py-3 text-center text-sm font-semibold text-black hover:bg-gray-100 transition"
                >
                  {t("signup")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
