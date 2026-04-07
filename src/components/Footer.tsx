"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageProvider";

export default function Footer() {
  const { lang, setLang, t } = useLanguage();

  return (
    <footer className="w-full border-t border-white/10 bg-black/80 text-gray-400 backdrop-blur-sm supports-[backdrop-filter]:bg-black/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-sm font-medium text-white/88">Papaya</p>
            <p className="mt-1 text-xs text-white/45">
              {lang === "en"
                ? "Visual flows for money, structure, and systems."
                : "把金流、結構與系統整理成清楚的視覺 flow。"}
            </p>
          </div>

          <button
            onClick={() => setLang(lang === "en" ? "zh_tw" : "en")}
            className="self-center rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] tracking-wide transition hover:bg-white/10 hover:text-white sm:self-auto"
          >
            {lang === "en" ? "中文" : "EN"}
          </button>
        </div>

        <nav className="flex flex-wrap justify-center gap-2 text-xs sm:justify-start">
          <Link href="/legal/terms" className="hover:text-white transition">
            {t("footer_terms")}
          </Link>
          <Link href="/legal/privacy" className="hover:text-white transition">
            {t("footer_privacy")}
          </Link>
          <Link href="/legal/refund" className="hover:text-white transition">
            {t("footer_refund")}
          </Link>
          <Link
            href="/legal/disclaimer"
            className="hover:text-white transition"
          >
            {t("footer_disclaimer")}
          </Link>
          <Link href="/legal/contact" className="hover:text-white transition">
            {t("footer_contact")}
          </Link>
        </nav>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-4 text-center text-[11px] text-white/38 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Papaya</p>
          <p>
            <a
              href="mailto:peijulink@gmail.com"
              className="transition hover:text-white"
            >
              peijulink@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
