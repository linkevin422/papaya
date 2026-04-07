"use client";

import { useLanguage } from "@/context/LanguageProvider";

const CONTACT_EMAIL = "peijulink@gmail.com";

export default function ContactPage() {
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
              {isEn ? "Contact" : "聯絡我們"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              {isEn
                ? "For product questions, account issues, privacy requests, or historical billing questions, use the contact below."
                : "如果您有產品問題、帳號問題、隱私請求或過去帳務相關疑問，可透過以下方式聯絡。"}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/40">
                {isEn ? "Email" : "電子郵件"}
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-lg font-medium text-white underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/40">
                {isEn ? "Operator" : "營運者"}
              </p>
              <p className="text-lg font-medium text-white">Link 林沛儒</p>
              <p className="mt-2 text-sm text-white/55">
                {isEn ? "Based in Taiwan" : "位於台灣"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
