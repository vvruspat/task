"use client";
import { Theme } from "@radix-ui/themes";
import { type ReactNode, useSyncExternalStore } from "react";

const systemPreference = "(prefers-color-scheme: dark)";

function subscribeToAppearance(notify: () => void): () => void {
  const media = window.matchMedia(systemPreference);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function systemAppearance(): "light" | "dark" {
  return window.matchMedia(systemPreference).matches ? "dark" : "light";
}

function serverAppearance(): "inherit" {
  return "inherit";
}

export function ProductTheme({
  appearance,
  asChild,
  children,
}: Readonly<{
  appearance?: "light" | "dark";
  asChild?: boolean;
  children: ReactNode;
}>): ReactNode {
  const system = useSyncExternalStore<"light" | "dark" | "inherit">(
    subscribeToAppearance,
    systemAppearance,
    serverAppearance,
  );
  return (
    <Theme
      asChild={asChild}
      appearance={appearance ?? system}
      accentColor="orange"
      grayColor="slate"
      panelBackground="solid"
      radius="medium"
    >
      {children}
    </Theme>
  );
}
