"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe2, LockKeyhole, Plus, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useProfile } from "@/context/ProfileProvider";
import { useLanguage } from "@/context/LanguageProvider";
import { MAX_FLOWS } from "@/lib/limits";

type Flow = {
  id: string;
  name: string;
  created_at: string;
  privacy: "private" | "public";
  public_mode: number | null;
};

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();
  const { profile } = useProfile();
  const { t } = useLanguage();
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("flows")
        .select("id, name, created_at, privacy, public_mode")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setFlows(data ?? []);
      setLoading(false);
    };

    load();
  }, [supabase, router]);

  const canCreateFlow = () => !!profile && flows.length < MAX_FLOWS;
  const publicCount = flows.filter((f) => f.privacy === "public").length;
  const privateCount = flows.length - publicCount;
  const remainingFlows = Math.max(MAX_FLOWS - flows.length, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.22)] md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              {t("overview")}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {t("dashboard_overview_title")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/55">
              {t("dashboard_overview_copy")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canCreateFlow() ? (
              <Link
                href="/flows/new"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
              >
                <Plus className="h-4 w-4" />
                {t("new_flow")}
              </Link>
            ) : (
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/55">
                {t("flow_limit_reached", { max: String(MAX_FLOWS) })}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="text-sm text-white/45">{t("dashboard_stat_total")}</div>
            <div className="mt-3 text-3xl font-semibold text-white">{flows.length}</div>
            <div className="mt-2 text-xs text-white/45">
              {t("dashboard_stat_remaining", { count: String(remainingFlows) })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center gap-2 text-sm text-white/45">
              <Globe2 className="h-4 w-4" />
              {t("public")}
            </div>
            <div className="mt-3 text-3xl font-semibold text-white">{publicCount}</div>
            <div className="mt-2 text-xs text-white/45">
              {t("dashboard_public_hint")}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center gap-2 text-sm text-white/45">
              <LockKeyhole className="h-4 w-4" />
              {t("private")}
            </div>
            <div className="mt-3 text-3xl font-semibold text-white">{privateCount}</div>
            <div className="mt-2 text-xs text-white/45">
              {t("dashboard_private_hint")}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5 md:p-6">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white">
              {t("your_flows")}
            </h3>
            <p className="mt-1 text-sm text-white/45">
              {t("dashboard_flows_copy")}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/50">
            <Sparkles className="h-3.5 w-3.5" />
            {t("dashboard_flow_usage", {
              used: String(flows.length),
              max: String(MAX_FLOWS),
            })}
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            <div className="h-44 rounded-[1.75rem] bg-neutral-900/70 animate-pulse" />
            <div className="h-44 rounded-[1.75rem] bg-neutral-900/70 animate-pulse" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
            {t("error_loading_flows")}: {error}
          </div>
        )}

        {!loading && !error && flows.length === 0 && (
          <div className="rounded-[1.75rem] border border-dashed border-white/10 bg-black/20 px-6 py-12 text-center">
            <p className="text-lg font-medium text-white">{t("no_flows")}</p>
            <p className="mt-2 text-sm text-white/45">
              {t("dashboard_empty_copy")}
            </p>
            <Link
              href="/flows/new"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
            >
              <Plus className="h-4 w-4" />
              {t("create_first_flow")}
            </Link>
          </div>
        )}

        {!loading && !error && flows.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {flows.map((f) => (
              <li key={f.id}>
                <Link
                  href={`/flows/${f.id}`}
                  className="group relative block overflow-hidden rounded-[1.75rem] border border-amber-500/18 bg-[linear-gradient(180deg,rgba(255,214,102,0.08),rgba(0,0,0,0.18))] p-5 shadow-[0_0_0_1px_rgba(255,214,102,0.04),0_18px_40px_rgba(0,0,0,0.24)] transition hover:-translate-y-1 hover:border-amber-400/40 hover:bg-[linear-gradient(180deg,rgba(255,214,102,0.14),rgba(0,0,0,0.2))] hover:shadow-[0_0_0_1px_rgba(251,191,36,0.08),0_22px_48px_rgba(120,53,15,0.18)]"
                >
                  <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent opacity-70" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            f.privacy === "public"
                              ? "bg-emerald-500/12 text-emerald-300"
                              : "bg-amber-200/10 text-amber-100/85"
                          }`}
                        >
                          {f.privacy === "public" ? t("public") : t("private")}
                        </span>
                      </div>
                      <p className="mt-4 truncate text-xl font-semibold tracking-tight text-white transition group-hover:text-amber-50">
                        {f.name || t("untitled_flow")}
                      </p>
                      <p className="mt-2 text-sm text-amber-50/45 transition group-hover:text-amber-50/60">
                        {t("dashboard_flow_created_at")}:{" "}
                        {new Date(f.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-full border border-amber-300/18 bg-amber-200/6 p-2 text-amber-100/55 transition group-hover:border-amber-300/35 group-hover:bg-amber-200/10 group-hover:text-amber-50">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
