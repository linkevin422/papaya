"use client";

import { useLanguage } from "@/context/LanguageProvider";

const CONTACT_EMAIL = "peijulink@gmail.com";

export default function RefundPage() {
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
              {isEn ? "Billing Status" : "付款狀態"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              {isEn
                ? "A quick note on the current state of payments, subscriptions, and any historical billing questions."
                : "說明目前 Papaya 的付款、訂閱狀態，以及若有過去帳務問題時該如何聯絡。"}
            </p>
          </div>

          <div className="space-y-8 text-sm leading-7 text-white/70 sm:text-base">
            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "1. Current product status" : "1. 目前產品狀態"}
              </h2>
              <p>
                {isEn
                  ? "Papaya is currently operating without active public checkout or subscription flows in the main product experience."
                  : "Papaya 目前在主要產品體驗中未啟用公開的付款結帳或訂閱流程。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "2. New charges" : "2. 新收費"}
              </h2>
              <p>
                {isEn
                  ? "At this time, users should not expect new recurring charges through the current public app surface. If paid plans return later, we will publish the applicable pricing and billing terms first."
                  : "以目前的公開產品版本來說，使用者不應預期會產生新的循環收費。若未來重新推出付費方案，我們會先公開相應的價格與帳務條款。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "3. Refunds and old billing questions" : "3. 退款與舊帳務問題"}
              </h2>
              <p>
                {isEn
                  ? "If you have a question about a past charge, a test transaction, or any billing issue from an earlier version of Papaya, please contact us directly and include as much context as possible."
                  : "如果您對 Papaya 較早版本中的付款、測試交易或任何舊帳務紀錄有疑問，請直接與我們聯絡，並盡量提供完整背景資訊。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "4. Contact" : "4. 聯絡方式"}
              </h2>
              <p>
                {isEn ? "Please email " : "請來信至 "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-white underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                {isEn
                  ? " for any billing-related question."
                  : " 以處理與付款或帳務相關的問題。"}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
