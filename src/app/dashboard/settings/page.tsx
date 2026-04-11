"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import Link from "next/link";
import { PUBLIC_PAGES_ENABLED } from "@/lib/features";
import { ExternalLink, Pencil, Save, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/context/LanguageProvider";

const supabase = createClient();

type Profile = {
  handle: string;
  name: string;
  email?: string;
};

export default function SettingsPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<Profile>({ handle: "", name: "" });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState<{ name: boolean; handle: boolean }>({
    name: false,
    handle: false,
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        window.location.href = "/login";
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("handle, name")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;

      if (data) {
        setProfile({
          handle: data.handle || "",
          name: data.name || "",
          email: session.user.email || "",
        });
      } else if (error) {
        console.error("Profile load error:", error.message);
        setMsg(t("failed_load"));
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [t]);

  async function save() {
    setMsg(null);

    // validate handle
    const handleOk = /^[a-zA-Z0-9_-]{3,20}$/.test(profile.handle);
    if (!handleOk) {
      setMsg(t("handle_invalid"));
      return;
    }

    // ensure handle is unique
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("handle", profile.handle);

    const { data: userData } = await supabase.auth.getUser();
    const id = userData.user?.id;

    if (existing && existing.length > 0) {
      const taken = existing.some((row) => row.id !== id);
      if (taken) {
        setMsg(t("handle_taken"));
        return;
      }
    }

    const { error } = await supabase
      .from("profiles")
      .upsert({ id, ...profile });
    setMsg(error ? error.message : t("saved"));
    setEditing({ name: false, handle: false });
  }

  async function deleteAccount() {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return;

    await supabase.from("profiles").delete().eq("id", userId);
    const { error } = await supabase.auth.admin.deleteUser(userId);
    if (error) {
      setMsg("Error deleting user: " + error.message);
    } else {
      setMsg(t("deleted"));
      window.location.href = "/";
    }
  }

  if (loading)
    return <p className="opacity-70 text-sm px-4 py-6">{t("loading")}</p>;

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.22)] md:p-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
          {t("settings")}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {t("settings_title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
          {t("settings_copy")}
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_360px]">
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {t("settings_profile_title")}
              </h2>
              <p className="mt-1 text-sm text-white/45">
                {t("settings_profile_copy")}
              </p>
            </div>

            <button
              onClick={save}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-neutral-200"
            >
              <Save className="h-4 w-4" />
              {t("save")}
            </button>
          </div>

          <div className="mt-6 grid gap-4">
            <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-white/45">{t("name")}</div>
                  <div className="mt-1 text-lg font-medium text-white">
                    {profile.name || "Papaya"}
                  </div>
                </div>
                <button
                  onClick={() => setEditing((e) => ({ ...e, name: !e.name }))}
                  className="rounded-full border border-white/10 p-2 text-white/55 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Pencil size={14} />
                </button>
              </div>
              <input
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/20 disabled:opacity-45"
                value={profile.name}
                disabled={!editing.name}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-white/45">{t("handle")}</div>
                  <div className="mt-1 text-lg font-medium text-white">
                    @{profile.handle || "your-handle"}
                  </div>
                </div>
                <button
                  onClick={() => setEditing((e) => ({ ...e, handle: !e.handle }))}
                  className="rounded-full border border-white/10 p-2 text-white/55 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Pencil size={14} />
                </button>
              </div>
              <input
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/20 disabled:opacity-45"
                value={profile.handle}
                disabled={!editing.handle}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, handle: e.target.value }))
                }
              />
              <p className="mt-2 text-xs text-white/40">{t("handle_hint")}</p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
              <div className="text-sm text-white/45">{t("email")}</div>
              <div className="mt-2 text-base text-white/80">
                {profile.email || " "}
              </div>
            </div>

            {msg && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/75">
                {msg}
              </div>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-5 md:p-6">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t("settings_public_page_title")}
            </h2>
            <p className="mt-1 text-sm text-white/45">
              {PUBLIC_PAGES_ENABLED
                ? t("settings_public_page_copy")
                : t("settings_public_page_hidden_copy")}
            </p>

            <div className="mt-5 rounded-3xl border border-white/10 bg-black/25 p-4">
              <div className="text-xs uppercase tracking-[0.22em] text-white/35">
                {PUBLIC_PAGES_ENABLED ? "URL" : t("settings_public_page_status")}
              </div>
              <div className="mt-3 break-all text-sm text-white/72">
                {PUBLIC_PAGES_ENABLED
                  ? profile.handle
                    ? `papaya.im/${profile.handle}`
                    : "papaya.im/your-handle"
                  : t("settings_public_page_hidden_status")}
              </div>
              {PUBLIC_PAGES_ENABLED && profile.handle && (
                <Link
                  href={`/${profile.handle}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {t("settings_open_public_page")}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-red-500/20 bg-red-500/[0.04] p-5 md:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-red-500/10 p-2 text-red-300">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tight text-white">
                  {t("danger_zone")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-white/55">
                  {t("settings_danger_copy")}
                </p>
              </div>
            </div>

            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="mt-5 rounded-full border border-red-500/20 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10"
              >
                {t("delete_account")}
              </button>
            ) : (
              <div className="mt-5 rounded-3xl border border-red-500/20 bg-black/20 p-4">
                <p className="text-sm text-white/75">{t("delete_warning")}</p>
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={deleteAccount}
                    className="rounded-full bg-red-600 px-4 py-2 text-sm text-white"
                  >
                    {t("confirm_delete")}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    {t("cancel")}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
