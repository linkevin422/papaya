"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Compass,
  Globe2,
  LayoutDashboard,
  Plus,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageProvider";
import { useProfile } from "@/context/ProfileProvider";
import { PUBLIC_PAGES_ENABLED } from "@/lib/features";
import { MAX_FLOWS } from "@/lib/limits";

type Flow = {
  id: string;
  name: string;
  created_at: string;
  privacy: "public" | "private";
};

export default function Home() {
  const supabase = createClient();
  const { t } = useLanguage();
  const { profile, loading: profileLoading } = useProfile();
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loadingFlows, setLoadingFlows] = useState(false);

  useEffect(() => {
    const loadFlows = async () => {
      if (!profile) {
        setFlows([]);
        return;
      }

      setLoadingFlows(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setFlows([]);
        setLoadingFlows(false);
        return;
      }

      const { data, error } = await supabase
        .from("flows")
        .select("id,name,created_at,privacy")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(4);

      if (!error) setFlows((data ?? []) as Flow[]);
      setLoadingFlows(false);
    };

    if (!profileLoading) loadFlows();
  }, [profile, profileLoading, supabase]);

  const publicPageHref = profile?.handle ? `/${profile.handle}` : "/login";
  const remaining = Math.max(MAX_FLOWS - flows.length, 0);
  const publicCount = flows.filter((flow) => flow.privacy === "public").length;
  const privateCount = flows.length - publicCount;

  const guestFeatures = useMemo(
    () => [
      {
        title: t("home_guest_feature_1_title"),
        copy: t("home_guest_feature_1_copy"),
      },
      {
        title: t("home_guest_feature_2_title"),
        copy: t("home_guest_feature_2_copy"),
      },
      {
        title: t("home_guest_feature_3_title"),
        copy: t("home_guest_feature_3_copy"),
      },
    ],
    [t]
  );

  if (profileLoading) {
    return <div className="min-h-[calc(100dvh-4.5rem)]" />;
  }

  if (profile) {
    return (
      <main className="min-h-[calc(100dvh-4.5rem)] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_30%)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
          <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.24)] md:p-7">
            <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 text-xs text-white/55">
                  <Sparkles className="h-3.5 w-3.5" />
                  @{profile.handle}
                </div>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-5xl">
                  {t("home_logged_title", {
                    name: profile.name || profile.handle || "Papaya",
                  })}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/55 md:text-base">
                  {t("home_logged_copy")}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t("dashboard")}
                </Link>
                <Link
                  href="/flows/new"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                  {t("new_flow")}
                </Link>
                {PUBLIC_PAGES_ENABLED && (
                  <Link
                    href={publicPageHref}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <Globe2 className="h-4 w-4" />
                    {t("home_open_public_page")}
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                <div className="text-sm text-white/45">{t("home_stat_flows")}</div>
                <div className="mt-3 text-3xl font-semibold text-white">{flows.length}</div>
                <div className="mt-2 text-xs text-white/42">
                  {t("home_stat_flows_hint", { count: String(remaining) })}
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                <div className="text-sm text-white/45">{t("home_stat_public")}</div>
                <div className="mt-3 text-3xl font-semibold text-white">{publicCount}</div>
                <div className="mt-2 text-xs text-white/42">
                  {t("home_stat_public_hint")}
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                <div className="text-sm text-white/45">{t("home_stat_private")}</div>
                <div className="mt-3 text-3xl font-semibold text-white">{privateCount}</div>
                <div className="mt-2 text-xs text-white/42">
                  {t("home_stat_private_hint")}
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_360px]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-white">
                    {t("home_recent_flows_title")}
                  </h2>
                  <p className="mt-1 text-sm text-white/45">
                    {t("home_recent_flows_copy")}
                  </p>
                </div>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
                >
                  {t("home_view_all")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {loadingFlows ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="h-40 rounded-[1.75rem] bg-neutral-900/70 animate-pulse" />
                  <div className="h-40 rounded-[1.75rem] bg-neutral-900/70 animate-pulse" />
                </div>
              ) : flows.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {flows.map((flow) => (
                    <Link
                      key={flow.id}
                      href={`/flows/${flow.id}`}
                      className="group relative overflow-hidden rounded-[1.75rem] border border-amber-500/18 bg-[linear-gradient(180deg,rgba(255,214,102,0.08),rgba(0,0,0,0.18))] p-5 shadow-[0_0_0_1px_rgba(255,214,102,0.04),0_18px_40px_rgba(0,0,0,0.24)] transition hover:-translate-y-1 hover:border-amber-400/40 hover:bg-[linear-gradient(180deg,rgba(255,214,102,0.14),rgba(0,0,0,0.2))] hover:shadow-[0_0_0_1px_rgba(251,191,36,0.08),0_22px_48px_rgba(120,53,15,0.18)]"
                    >
                      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent opacity-70" />
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            flow.privacy === "public"
                              ? "bg-emerald-500/12 text-emerald-300"
                              : "bg-amber-200/10 text-amber-100/85"
                          }`}
                        >
                          {flow.privacy === "public" ? t("public") : t("private")}
                        </span>
                        <div className="rounded-full border border-amber-300/18 bg-amber-200/6 p-2 text-amber-100/55 transition group-hover:border-amber-300/35 group-hover:bg-amber-200/10 group-hover:text-amber-50">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-8">
                        <div className="text-xl font-semibold tracking-tight text-white transition group-hover:text-amber-50">
                          {flow.name || t("untitled_flow")}
                        </div>
                        <div className="mt-2 text-sm text-amber-50/45 transition group-hover:text-amber-50/60">
                          {new Date(flow.created_at).toLocaleString()}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-[1.75rem] border border-dashed border-white/10 bg-black/20 px-6 py-12 text-center">
                  <div className="text-lg font-medium text-white">
                    {t("home_no_flows_title")}
                  </div>
                  <div className="mt-2 text-sm text-white/45">
                    {t("home_no_flows_copy")}
                  </div>
                  <Link
                    href="/flows/new"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
                  >
                    <Plus className="h-4 w-4" />
                    {t("create_first_flow")}
                  </Link>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <section className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {t("home_quick_actions_title")}
                </h2>
                <div className="mt-5 space-y-3">
                  <Link
                    href="/dashboard"
                    className="flex items-center justify-between rounded-3xl border border-white/10 bg-black/20 px-4 py-4 text-sm text-white/75 transition hover:bg-white/[0.05] hover:text-white"
                  >
                    <div className="flex items-center gap-3">
                      <LayoutDashboard className="h-4 w-4" />
                      {t("home_action_dashboard")}
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/analytics"
                    className="flex items-center justify-between rounded-3xl border border-white/10 bg-black/20 px-4 py-4 text-sm text-white/75 transition hover:bg-white/[0.05] hover:text-white"
                  >
                    <div className="flex items-center gap-3">
                      <ChartNoAxesCombined className="h-4 w-4" />
                      {t("home_action_analytics")}
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {PUBLIC_PAGES_ENABLED && (
                    <Link
                      href={publicPageHref}
                      className="flex items-center justify-between rounded-3xl border border-white/10 bg-black/20 px-4 py-4 text-sm text-white/75 transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <div className="flex items-center gap-3">
                        <Globe2 className="h-4 w-4" />
                        {t("home_action_public_page")}
                      </div>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </section>

              <section className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {t("home_next_step_title")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  {t("home_next_step_copy")}
                </p>
              </section>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.12),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_35%)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 md:px-6 md:py-12">
        <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_480px]">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55">
              <Compass className="h-3.5 w-3.5" />
              {t("home_guest_badge")}
            </div>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-white md:text-7xl">
              {t("home_guest_title")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/58 md:text-lg">
              {t("home_guest_copy")}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
              >
                {t("get_started")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
              >
                {t("login")}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.28)]">
              <div className="rounded-[1.5rem] border border-white/10 bg-black/30 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-white/45">{t("home_guest_preview_title")}</div>
                    <div className="mt-1 text-xl font-semibold text-white">
                      {t("home_guest_preview_subtitle")}
                    </div>
                  </div>
                  <div className="rounded-full bg-emerald-500/12 px-3 py-1 text-xs text-emerald-300">
                    {t("home_guest_preview_tag")}
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-xs text-white/40">{t("home_guest_preview_stat_1")}</div>
                    <div className="mt-2 text-2xl font-semibold text-white">NT$58,420</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="text-xs text-white/40">{t("home_guest_preview_stat_2")}</div>
                      <div className="mt-2 text-2xl font-semibold text-white">12</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="text-xs text-white/40">{t("home_guest_preview_stat_3")}</div>
                      <div className="mt-2 text-2xl font-semibold text-white">4</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {guestFeatures.map((feature) => (
            <div
              key={feature.title}
              className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5"
            >
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/48">
                {feature.copy}
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
