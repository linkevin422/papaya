"use client";

import { useLanguage } from "@/context/LanguageProvider";

export default function DisclaimerPage() {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  return (
    <main className="min-h-dvh bg-black text-white">
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-6 sm:py-16">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-8">
          <div className="mb-10 border-b border-white/10 pb-6">
            <p className="mb-3 text-xs uppercase tracking-[0.22em] text-white/40">
              Papaya
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {isEn ? "Disclaimer" : "免責聲明"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              {isEn
                ? "Papaya helps people visualize and organize information, but it should not be treated as professional advice or a guarantee of outcomes."
                : "Papaya 的用途是協助使用者整理與視覺化資訊，但不應被視為專業建議，也不代表任何結果保證。"}
            </p>
          </div>

          <div className="space-y-8 text-sm leading-7 text-white/70 sm:text-base">
            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "1. Informational tool only" : "1. 僅為資訊整理工具"}
              </h2>
              <p>
                {isEn
                  ? "Papaya is designed to help you map, organize, and review flows or structures. It does not automatically validate whether your data is complete, correct, or appropriate."
                  : "Papaya 的設計目的是協助您整理、描繪與檢視各種 flow 或結構。它不會自動保證您的資料完整、正確或適合特定用途。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "2. Not financial, legal, or tax advice" : "2. 非財務、法律或稅務建議"}
              </h2>
              <p>
                {isEn
                  ? "Nothing in Papaya should be interpreted as financial, investment, legal, accounting, or tax advice. You remain responsible for your own decisions."
                  : "Papaya 上的任何內容都不應被解讀為財務、投資、法律、會計或稅務建議。所有決策仍由您自行負責。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "3. Availability" : "3. 服務可用性"}
              </h2>
              <p>
                {isEn
                  ? "We try to keep Papaya stable and available, but bugs, downtime, design changes, or incomplete states may happen while the product evolves."
                  : "我們會盡力維持 Papaya 的穩定與可用性，但在產品持續演進的過程中，仍可能出現 bug、停機、設計調整或功能尚未完善的情況。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "4. External services" : "4. 外部服務"}
              </h2>
              <p>
                {isEn
                  ? "Papaya may rely on or link to third-party infrastructure and services. We are not responsible for the policies, availability, or content of those third parties."
                  : "Papaya 可能依賴或連結至第三方基礎設施與服務。我們不對這些第三方的政策、可用性或內容負責。"}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
