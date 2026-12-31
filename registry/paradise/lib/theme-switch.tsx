"use client";
import * as React from "react";
import "./paradise-themes.css";

export type Look = {
  style: "lobby" | "steel" | "outline" | "pop" | "console" | "space" | "foundry" | "brand";
  accent: "red" | "navy" | "teal" | "orange";
  density: "compact" | "regular" | "roomy" | null;
  mode: "light" | "dark";
};
export const FIRST_LOOK: Look = { style: "lobby", accent: "red", density: null, mode: "light" };
const Context = React.createContext<{ look: Look; setLook: (next: Partial<Look>) => void } | null>(
  null,
);
/** Puts the look on `<html>`, so menus and dialogs have it too. `density: null` keeps that of the style. */
export function wear(look: Look, root: HTMLElement = document.documentElement) {
  root.dataset.style = look.style;
  root.dataset.accent = look.accent;
  if (look.density) root.dataset.density = look.density;
  else delete root.dataset.density;
  root.classList.toggle("dark", look.mode === "dark");
  root.style.colorScheme = look.mode;
}
/** Only for an app that lets people choose. An app with one style needs the theme and not this. */
export function LookProvider({
  children,
  first,
  remember = "paradise-look",
  onChange,
}: {
  children: React.ReactNode;
  first?: Partial<Look>;
  remember?: string | null;
  /** When somebody chooses, not when the page opens. */
  onChange?: (look: Look) => void;
}) {
  // The first render is the one a server made. What was remembered comes in before anything is painted.
  const [look, set] = React.useState<Look>({ ...FIRST_LOOK, ...first });
  const [asked, setAsked] = React.useState(false);
  React.useLayoutEffect(() => {
    try {
      const kept =
        remember && (JSON.parse(localStorage.getItem(remember) ?? "null") as Look | null);
      if (kept) set((l) => ({ ...l, ...kept }));
    } catch {
      // Nothing readable is remembered.
    }
    setAsked(true);
  }, [remember]);
  React.useLayoutEffect(() => {
    if (!asked) return;
    wear(look);
    try {
      if (remember) localStorage.setItem(remember, JSON.stringify(look));
    } catch {
      // A private window keeps nothing. The look still changes.
    }
  }, [asked, look, remember]);
  const value = React.useMemo(
    () => ({
      look,
      setLook: (next: Partial<Look>) => {
        set((l) => ({ ...l, ...next }));
        onChange?.({ ...look, ...next });
      },
    }),
    [look, onChange],
  );
  return <Context value={value}>{children}</Context>;
}
export function useLook() {
  const c = React.use(Context);
  if (!c) throw new Error("useLook needs a LookProvider above it");
  return c;
}
