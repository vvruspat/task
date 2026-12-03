"use client";

import { ProfileForm } from "@task/ui";
import { type LocalePreference, useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";

type ProfileUser = {
  id: string;
  displayName: string;
  email: string;
  locale: "en" | "ru" | null;
};

export function ProfileSettings(): ReactNode {
  const { setPreference, t } = useI18n();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [locale, setLocale] = useState<LocalePreference>("system");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);

  useEffect(() => {
    void fetch("/api/auth/session", { cache: "no-store" })
      .then(async (response): Promise<unknown> => response.json())
      .then((value) => {
        const loaded = readProfileUser(value);
        if (loaded === null) return;
        setUser(loaded);
        setDisplayName(loaded.displayName);
        setLocale(loaded.locale ?? "system");
        setPreference(loaded.locale ?? "system");
      });
  }, [setPreference]);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/auth/profile", {
        body: JSON.stringify({ displayName, locale: locale === "system" ? null : locale }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      const body: unknown = await response.json().catch((): null => null);
      const updated = readProfileUser(body);
      if (!response.ok || updated === null) throw new Error("profile_update_failed");
      setUser(updated);
      setDisplayName(updated.displayName);
      setLocale(updated.locale ?? "system");
      setPreference(updated.locale ?? "system");
      setFeedback({ error: false, message: t("profile.saved") });
    } catch {
      setFeedback({ error: true, message: t("profile.saveError") });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ProfileForm
      email={user?.email ?? null}
      displayName={displayName}
      setDisplayName={setDisplayName}
      locale={locale}
      setLocale={setLocale}
      feedback={feedback}
      saving={saving}
      submit={submit}
    />
  );
}

function readProfileUser(value: unknown): ProfileUser | null {
  if (typeof value !== "object" || value === null) return null;
  const candidate = "user" in value ? value.user : value;
  if (
    typeof candidate !== "object" ||
    candidate === null ||
    !("id" in candidate) ||
    typeof candidate.id !== "string" ||
    !("displayName" in candidate) ||
    typeof candidate.displayName !== "string" ||
    !("email" in candidate) ||
    typeof candidate.email !== "string" ||
    !("locale" in candidate) ||
    (candidate.locale !== null && candidate.locale !== "en" && candidate.locale !== "ru")
  )
    return null;
  return {
    id: candidate.id,
    displayName: candidate.displayName,
    email: candidate.email,
    locale: candidate.locale,
  };
}
