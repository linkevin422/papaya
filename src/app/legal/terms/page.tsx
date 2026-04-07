"use client";

import { useLanguage } from "@/context/LanguageProvider";

const CONTACT_EMAIL = "peijulink@gmail.com";

export default function TermsPage() {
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
              {isEn ? "Terms of Service" : "服務條款"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              {isEn
                ? "These terms explain how Papaya may be used today, what users are responsible for, and how we handle future changes to the product."
                : "本條款說明目前版本的 Papaya 如何使用、使用者需要負擔哪些責任，以及未來產品調整時的基本原則。"}
            </p>
          </div>

          <div className="space-y-8 text-sm leading-7 text-white/70 sm:text-base">
            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "1. Using Papaya" : "1. 使用 Papaya"}
              </h2>
              <p>
                {isEn
                  ? "Papaya is a visual tool for organizing flows, relationships, and money movement. You agree to use the service lawfully, responsibly, and only for purposes that do not harm Papaya, other users, or third parties."
                  : "Papaya 是一個用來整理 flow、關係與金流結構的視覺化工具。您同意以合法、負責任的方式使用本服務，且不得以損害 Papaya、其他使用者或第三方的方式使用。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "2. Accounts & access" : "2. 帳號與存取"}
              </h2>
              <p>
                {isEn
                  ? "You are responsible for your account credentials and for activity under your account. Please keep your login information secure and contact us if you believe your account has been accessed without permission."
                  : "您需自行保管帳號登入資訊，並對帳號下發生的活動負責。若您懷疑帳號遭到未授權存取，請盡快與我們聯絡。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "3. Your content" : "3. 您的內容"}
              </h2>
              <p>
                {isEn
                  ? "You keep ownership of the flows, notes, labels, and other content you create in Papaya. When you make a flow or page public, you grant Papaya permission to display that content as needed to operate the service."
                  : "您在 Papaya 中建立的 flow、註記、標籤與其他內容，其所有權仍屬於您。當您將 flow 或頁面設為公開時，即表示您授權 Papaya 在提供服務所需的範圍內展示該內容。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "4. Acceptable use" : "4. 可接受的使用方式"}
              </h2>
              <p>
                {isEn
                  ? "You may not abuse the service, attempt unauthorized access, interfere with infrastructure, upload unlawful content, or use Papaya to mislead, impersonate, or exploit others."
                  : "您不得濫用本服務、嘗試未授權存取、干擾基礎設施、上傳違法內容，或利用 Papaya 進行誤導、冒充或剝削他人的行為。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "5. Product changes" : "5. 產品調整"}
              </h2>
              <p>
                {isEn
                  ? "Papaya is still evolving. Features may change, move, or be removed over time. If paid features or billing are introduced in the future, we may publish separate pricing or billing terms before those changes take effect."
                  : "Papaya 仍在持續演進中，功能可能會調整、移動或移除。若未來重新啟用付費功能或帳務機制，我們會在生效前另行公布對應的價格或帳務條款。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "6. Availability & liability" : "6. 可用性與責任限制"}
              </h2>
              <p>
                {isEn
                  ? 'Papaya is provided on an "as is" and "as available" basis. We aim to keep it reliable, but we do not guarantee uninterrupted service, perfect accuracy, or suitability for every use case.'
                  : "Papaya 係以「現況」與「可提供」的基礎提供。我們會盡力維持穩定，但不保證服務不中斷、資訊絕對正確，或適用於所有使用情境。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "7. Suspension or termination" : "7. 暫停或終止"}
              </h2>
              <p>
                {isEn
                  ? "We may suspend or terminate access where necessary to protect the platform, comply with law, or respond to abuse. You may stop using Papaya at any time."
                  : "若為保護平台安全、遵循法律義務或回應濫用行為，我們得在必要時暫停或終止存取權限。您也可以隨時停止使用 Papaya。"}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-semibold text-white">
                {isEn ? "8. Contact" : "8. 聯絡方式"}
              </h2>
              <p>
                {isEn ? "Questions about these terms can be sent to " : "若您對本條款有任何問題，請來信至 "}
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
