import { cleanup, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type * as React from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { LoadingApp } from "@/registry/paradise/blocks/loading-app/loading-app";
import { LoadingBar } from "@/registry/paradise/blocks/loading-bar/loading-bar";
import { loadingAt, loadingDone } from "@/registry/paradise/lib/loading";
import { LoaderDots } from "@/registry/paradise/ui/loader-dots";
import { LoaderNut } from "@/registry/paradise/ui/loader-nut";
import { LoaderRing } from "@/registry/paradise/ui/loader-ring";
import { LOADERS } from "../docs/loaders";
import { LOADING_NAMES as LOADING } from "../loading/names";

const ROOT = resolve(import.meta.dirname, "..");
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

test("a loader says that it runs, or how far it is", () => {
  const { rerender } = render(<LoaderRing label="Counting" />);
  expect(screen.getByRole("status").textContent).toContain("Counting");
  rerender(<LoaderRing label="Counting" value={140} />);
  const bar = screen.getByRole("progressbar", { name: "Counting" });
  expect(bar.getAttribute("aria-valuenow")).toBe("100");
  expect(screen.queryByRole("status")).toBeNull();
  rerender(<LoaderRing label="Counting" value={null} />);
  expect(screen.getByRole("status")).toBeTruthy();
});
test("in the tone of the text it takes no colour of its own", () => {
  render(
    <>
      <LoaderDots data-testid="text" />
      <LoaderDots data-testid="theme" tone="theme" speed={2} />
    </>,
  );
  expect(screen.getByTestId("text").style.getPropertyValue("--l-1")).toBe("");
  const theme = screen.getByTestId("theme").style;
  expect(theme.getPropertyValue("--l-1")).toBe("var(--primary)");
  expect(theme.getPropertyValue("--l-speed")).toBe("2");
});
test("two of a kind on a page do not share the shape they are cut with", () => {
  const { container } = render(
    <>
      <LoaderNut />
      <LoaderNut />
    </>,
  );
  const ids = [...container.querySelectorAll("clipPath")].map((c) => c.id);
  expect(ids.length).toBe(4);
  expect(new Set(ids).size).toBe(4);
  for (const g of container.querySelectorAll("[clip-path]"))
    expect(ids).toContain(g.getAttribute("clip-path")?.slice(5, -1));
});
/** The values of every `transform` and `opacity` of a set of frames, in order. */
const frames = (css: string) =>
  [...css.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].map(([, name, body]) => ({
    name,
    all: [...(body ?? "").matchAll(/([\d.]+)%\{(?:transform:(\w+)\()?[^\d-]*(-?[\d.]+)/g)].map(
      (m) => ({
        at: Number(m[1]),
        what: m[2] ?? "opacity",
        value: Number(m[3]),
      }),
    ),
  }));
test("needles, nuts and arms only go on; home they go while nobody sees them", () => {
  for (const id of ["gauge", "nut", "fitting", "wheel", "loop", "bar"]) {
    const html = read(`docs/loaders/${id}.html`);
    for (const { name, all } of frames(html)) {
      const turns = all.filter((k) => ["rotate", "translateX", "translateY"].includes(k.what));
      if (turns.length < 2) continue;
      const way = Math.sign(
        turns.find((k) => k.value !== turns[0]?.value)!.value - turns[0]!.value,
      );
      const back = turns.filter(
        (k, i) =>
          i && Math.sign(k.value - turns[i - 1]!.value) === -way && k.at - turns[i - 1]!.at > 0.2,
      );
      // The whole fitting slides back to the middle once its second arm is out.
      if (id === "fitting" && back.length === 1 && back[0]!.at < 60) continue;
      expect(back, `${id} ${name}`).toEqual([]);
    }
  }
});
test("every loading screen says what it does, takes a value and what is yours", async () => {
  const files = import.meta.glob<Record<string, React.ComponentType<Record<string, unknown>>>>(
    "../registry/paradise/blocks/loading-*/*.tsx",
    { eager: true },
  );
  expect(Object.keys(files).length).toBe(LOADING.length);
  for (const s of LOADING) {
    const Screen = Object.values(
      files[`../registry/paradise/blocks/${s.id}/${s.id}.tsx`] ?? {},
    )[0]!;
    const { container, unmount } = render(
      <Screen
        name="Rackline"
        logo={<img src="logo.svg" alt="" data-own="" />}
        picture={<i data-pic="" />}
      />,
    );
    expect(screen.getByRole("status").textContent, s.id).toContain(s.label ?? "Loading");
    if (s.name) expect(container.textContent, s.id).toContain("Rackline");
    expect(container.querySelectorAll("[data-own]").length > 0, s.id).toBe(s.logo);
    expect(container.querySelectorAll("[data-pic]").length > 0, s.id).toBe(s.own === "picture");
    loadingAt(40, "Fetching orders");
    for (const line of container.querySelectorAll(".pd-says"))
      expect(line.textContent, s.id).toBe("Fetching orders");
    unmount();
  }
});
const wait = () => vi.advanceTimersByTimeAsync(1000);
test("the bar of a loading screen never goes back, and leaves when the app is there", async () => {
  vi.useFakeTimers();
  render(<LoadingBar name="Rackline" />);
  const el = document.getElementById("pd-loading") as HTMLElement;
  loadingAt(40, "Fetching orders");
  loadingAt(25);
  expect(el.style.getPropertyValue("--p-value")).toBe("40");
  expect(screen.getByRole("status").textContent).toContain("Fetching orders");
  const done = loadingDone();
  await wait();
  await done;
  expect(el.style.getPropertyValue("--p-value")).toBe("100");
  expect(el.hidden).toBe(true);
  // React may own the element, so it stays.
  expect(el.isConnected).toBe(true);
  await expect(loadingDone()).resolves.toBeUndefined();
});
test("without a loading screen nothing happens", async () => {
  loadingAt(10);
  await expect(loadingDone()).resolves.toBeUndefined();
});
test("a screen that is done is not read out", () => {
  render(<LoadingApp done />);
  expect(screen.queryByRole("status")).toBeNull();
});
test("the HTML stands alone: no script, no file, nothing left open", () => {
  for (const s of LOADING) {
    const html = read(`registry/paradise/blocks/${s.id}/${s.id}.html`);
    expect(html).not.toMatch(/<script|https?:|url\(|@import|%[A-Z]+%/);
    expect(html).toContain('id="pd-loading"');
    expect(html).toContain("prefers-reduced-motion");
  }
  for (const id of Object.keys(LOADERS))
    expect(read(`docs/loaders/${id}.html`)).not.toMatch(/<script|https?:|url\((?!#)|@import/);
});
test("our mark and our characters are not in what people install", () => {
  const files = readdirSync(join(ROOT, "registry/paradise/ui"))
    .filter((f) => f.startsWith("loader-"))
    .map((f) => `registry/paradise/ui/${f}`);
  const all = [
    ...files,
    "registry/paradise/ui/spinner.tsx",
    "registry/paradise/lib/loading.ts",
    ...LOADING.flatMap((s) =>
      ["tsx", "html"].map((e) => `registry/paradise/blocks/${s.id}/${s.id}.${e}`),
    ),
  ];
  for (const f of all) expect(read(f), f).not.toMatch(/\bpipo\b|\bflavo\b|\bflo\b|perkasa|glyphs/i);
  // The drawings of the mark and of a face have no place in the list.
  expect(Object.keys(LOADERS)).not.toContain("mark");
  expect(Object.keys(LOADERS)).not.toContain("eyes");
});
