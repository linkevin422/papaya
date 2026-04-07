"use client";

import Link from "next/link";
import { PauseCircle, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageProvider";

export default function PricingPage() {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  return (
    <main className="min-h-[calc(100dvh-4.5rem)] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.06),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_30%)]">
      <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-4xl items-center justify-center px-4 py-10 md:px-6">
        <section className="w-full rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.06] text-white">
            <PauseCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white md:text-4xl">
            {isEn ? "Pricing is paused for now." : "方案頁目前暫停開放。"}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-white/58 md:text-base">
            {isEn
              ? "Papaya is currently operating without active public upgrade or checkout flows. When paid plans return, the pricing page will be updated here."
              : "Papaya 目前未開放公開升級或結帳流程。若未來重新啟用付費方案，這個頁面會在正式開放前更新。"}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
            >
              {isEn ? "Go to dashboard" : "前往控制台"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/legal/refund"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
            >
              {isEn ? "View billing status" : "查看付款狀態"}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
