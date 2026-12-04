"use client";

import { AccountForm } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { MessageKey } from "@task/ui/messages";
import Link from "next/link";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { authPageHref, invitationEmail, postAuthPath } from "../lib/invite-auth";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps): ReactNode {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [next, setNext] = useState("/agent");
  const register = mode === "register";

  useEffect(() => {
    setEmail(invitationEmail(window.location.search));
    setNext(postAuthPath(window.location.search, window.sessionStorage));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const body = {
      ...(register ? { displayName: String(form.get("displayName") ?? "") } : {}),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    try {
      const response = await fetch(`/api/auth/${register ? "register" : "login"}`, {
        body: JSON.stringify(body),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const responseBody: unknown = await response.json().catch((): null => null);
      if (!response.ok) {
        setError(t(readErrorKey(responseBody)));
        return;
      }
      const workspaceStore = useWorkspaceSelectionStore.getState();
      workspaceStore.setSelectedWorkspaceId(null);
      workspaceStore.setSelectedProjectId(null);
      window.location.assign(postAuthPath(window.location.search, window.sessionStorage));
    } catch {
      setError(t("auth.unreachable"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AccountForm
      register={register}
      email={email}
      emailReadOnly={next.startsWith("/invite/")}
      submitting={submitting}
      error={error}
      setEmail={setEmail}
      submit={submit}
      accountLink={
        <Link
          href={authPageHref(register ? "login" : "register", {
            email,
            next,
          })}
        >
          {register ? t("auth.login") : t("auth.register")}
        </Link>
      }
    />
  );
}

function readErrorKey(value: unknown): MessageKey {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return authErrorKeys[value.error] ?? "auth.error.generic";
  }
  return "auth.error.generic";
}

const authErrorKeys: Readonly<Record<string, MessageKey>> = {
  backend_missing: "auth.error.backendMissing",
  unavailable: "auth.error.unavailable",
  email_taken: "auth.error.emailTaken",
  invalid_credentials: "auth.error.invalidCredentials",
  invalid_register: "auth.error.invalidRegister",
  invalid_login: "auth.error.invalidLogin",
  generic: "auth.error.generic",
};
