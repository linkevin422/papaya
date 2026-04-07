"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Mail, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageProvider";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const { t, lang } = useLanguage();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isEn = lang === "en";

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(t("reset_link_sent"));
    }

    setLoading(false);
  };

  return (
    <main className="min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.12),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_35%)]">
      <div className="mx-auto grid min-h-[calc(100dvh-4.5rem)] w-full max-w-7xl items-center gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:py-12">
        <section className="hidden lg:block">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55">
              <Sparkles className="h-3.5 w-3.5" />
              {isEn ? "Account recovery" : "帳號恢復"}
            </div>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-white">
              {isEn ? "Get back into your workspace." : "回到你的工作區。"}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/58">
              {isEn
                ? "Enter the email tied to your Papaya account and we’ll send you a secure reset link."
                : "輸入你用來註冊 Papaya 的電子郵件，我們會寄出一封安全的重設連結給你。"}
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <Mail className="h-5 w-5 text-sky-300" />
                <h2 className="mt-4 text-xl font-semibold text-white">
                  {isEn ? "Email-first flow" : "以信箱為核心"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {isEn
                    ? "We send a reset link instead of exposing anything sensitive inside the app."
                    : "我們會以信件寄送重設連結，而不是在站內暴露任何敏感資訊。"}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                <h2 className="mt-4 text-xl font-semibold text-white">
                  {isEn ? "Secure reset" : "安全重設"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {isEn
                    ? "Once the link arrives, you can create a new password and continue where you left off."
                    : "收到連結後即可建立新密碼，然後繼續回到原本的使用流程。"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl md:p-8">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              {t("forgot_password")}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {isEn ? "Send a reset link" : "寄送重設連結"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/48">
              {isEn
                ? "We’ll email you a password reset link for your Papaya account."
                : "我們會寄一封密碼重設連結到你的 Papaya 帳號信箱。"}
            </p>
          </div>

          <form onSubmit={handleForgotPassword} className="space-y-4">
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
            {message && (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-300">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? `${t("sending")}…` : t("send_reset_link")}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white/55">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 font-medium text-white transition hover:text-sky-300"
            >
              <RotateCcw className="h-4 w-4" />
              {isEn ? "Back to login" : "回到登入"}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
