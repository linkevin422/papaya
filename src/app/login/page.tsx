"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChartNoAxesCombined,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <main className="min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.12),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_35%)]">
      <div className="mx-auto grid min-h-[calc(100dvh-4.5rem)] w-full max-w-7xl items-center gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:py-12">
        <section className="hidden lg:block">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55">
              <Sparkles className="h-3.5 w-3.5" />
              {t("auth_login_badge")}
            </div>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-white">
              {t("auth_login_title")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/58">
              {t("auth_login_copy")}
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <ChartNoAxesCombined className="h-5 w-5 text-sky-300" />
                <h2 className="mt-4 text-xl font-semibold text-white">
                  {t("auth_login_feature_1_title")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {t("auth_login_feature_1_copy")}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <KeyRound className="h-5 w-5 text-amber-300" />
                <h2 className="mt-4 text-xl font-semibold text-white">
                  {t("auth_login_feature_2_title")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {t("auth_login_feature_2_copy")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl md:p-8">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              {t("login")}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {t("auth_login_form_title")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/48">
              {t("auth_login_form_copy")}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-white/68">
                {t("email")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition focus-within:border-white/20">
                <Mail className="h-4 w-4 text-white/35" />
                <input
                  id="email"
                  type="email"
                  placeholder={t("email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  suppressHydrationWarning
                  className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-white/68">
                {t("password")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition focus-within:border-white/20">
                <Lock className="h-4 w-4 text-white/35" />
                <input
                  id="password"
                  type="password"
                  placeholder={t("password")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  suppressHydrationWarning
                  className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs text-white/35">{t("auth_login_hint")}</div>
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm text-white/62 transition hover:text-white"
              >
                {t("forgot_password")}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? `${t("login")}…` : t("login")}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white/55">
            {t("no_account")}{" "}
            <Link href="/register" className="font-medium text-white transition hover:text-sky-300">
              {t("signup")}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
