"use client";

import { useLanguage } from "@/context/LanguageProvider";

const CONTACT_EMAIL = "peijulink@gmail.com";

export default function PrivacyPage() {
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
              {isEn ? "Privacy & Cookies" : "隱私與 Cookie"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              {isEn
                ? "This page explains what information Papaya may store, how it is used, and how public sharing works."
                : "本頁說明 Papaya 可能儲存哪些資訊、這些資訊如何被使用，以及公開分享功能與資料可見性的基本原則。"}
            </p>
          </div>

          <div className="space-y-8 text-sm leading-7 text-white/70 sm:text-base">
            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "1. Information we store" : "1. 我們儲存的資訊"}
              </h2>
              <p>
                {isEn
                  ? "Papaya may store account details such as your email address, profile settings, flows, node names, notes, and other information you choose to create or save in the product."
                  : "Papaya 可能儲存您的帳號資料，例如電子郵件、個人設定、flows、節點名稱、備註，以及您主動建立或保存於產品內的其他資訊。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "2. How we use data" : "2. 資料如何被使用"}
              </h2>
              <p>
                {isEn
                  ? "We use data to run the product, keep your account working, render your flows, improve performance, and understand usage patterns. We do not sell your personal data."
                  : "我們使用這些資料來提供產品功能、維持帳號運作、呈現您的 flows、改善效能，並了解整體使用情況。我們不會販售您的個人資料。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "3. Public pages and shared flows" : "3. 公開頁面與分享 flow"}
              </h2>
              <p>
                {isEn
                  ? "If you choose to make a page or flow public, the information visible in that view can be accessed by anyone with the link, subject to your selected privacy settings."
                  : "如果您選擇將頁面或 flow 設為公開，該視圖中可見的資訊將可能被任何持有連結的人查看，並以您設定的隱私等級為準。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "4. Cookies and analytics" : "4. Cookie 與分析"}
              </h2>
              <p>
                {isEn
                  ? "Papaya may use cookies or similar storage to keep sessions active, remember preferences, and understand how the site is used. Blocking cookies may affect some features."
                  : "Papaya 可能使用 Cookie 或類似機制來維持登入狀態、記住偏好設定，以及理解網站使用情況。若停用 Cookie，部分功能可能受影響。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "5. Infrastructure and third parties" : "5. 基礎設施與第三方服務"}
              </h2>
              <p>
                {isEn
                  ? "Papaya relies on infrastructure and service providers such as hosting, authentication, storage, and analytics platforms. These providers may process data on our behalf to operate the product."
                  : "Papaya 依賴主機、驗證、儲存與分析等第三方基礎設施服務。這些服務商可能會在提供產品所需的範圍內代表我們處理資料。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "6. Billing status" : "6. 付款功能狀態"}
              </h2>
              <p>
                {isEn
                  ? "Papaya does not currently offer active self-serve paid plans on the public product surface. If payment features are reintroduced later, this page will be updated before those changes take effect."
                  : "Papaya 目前在公開產品介面中未啟用自助式付費方案。若未來重新推出付款功能，我們會在正式生效前更新本頁內容。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "7. Your requests" : "7. 您的請求"}
              </h2>
              <p>
                {isEn ? "For privacy-related questions or requests, email " : "若您有隱私相關問題或請求，請來信至 "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-white underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
