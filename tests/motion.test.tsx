import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { useWork } from "@/registry/paradise/hooks/use-work";
import { Presence, read, useOrder } from "@/registry/paradise/lib/motion";
import { Spring, SPRINGS } from "@/registry/paradise/lib/spring";
import { LookProvider, useLook } from "@/registry/paradise/lib/theme-switch";
import { Button } from "@/registry/paradise/ui/button";
import { PaperTray } from "@/registry/paradise/ui/paper-tray";
import { STYLE_IDS } from "../themes/colours";
import { styleVars } from "../themes/css";
import { CORE } from "../themes/shape";

/** A browser that moves only when the test says so. */
type Move = { el: Element; frames: Keyframe[]; done: () => void; cancelled: boolean };
let moves: Move[] = [];
beforeEach(() => {
  moves = [];
  // This one does not hand values down from the root, as a browser does.
  const real = globalThis.getComputedStyle.bind(globalThis);
  vi.spyOn(globalThis, "getComputedStyle").mockImplementation((el, pseudo) => {
    const s = real(el, pseudo);
    const own = s.getPropertyValue.bind(s);
    s.getPropertyValue = (name) =>
      own(name) || document.documentElement.style.getPropertyValue(name);
    return s;
  });
  Element.prototype.animate = function animate(this: Element, frames) {
    const a = {
      cancel: () => (move.cancelled = true),
      effect: { updateTiming: () => undefined },
      onfinish: null as (() => void) | null,
    };
    const move: Move = {
      el: this,
      frames: frames as Keyframe[],
      done: () => a.onfinish?.(),
      cancelled: false,
    };
    moves.push(move);
    return a as unknown as Animation;
  };
  for (const [k, v] of Object.entries({
    "--m-glide": "190ms",
    "--m-pop": "180ms",
    "--m-out": "100ms",
    "--m-slide": "14px",
  }))
    document.documentElement.style.setProperty(k, v);
});
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
  Reflect.deleteProperty(Element.prototype, "animate");
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("a time of the style is read with everything it is multiplied by", () => {
  const el = document.createElement("div");
  document.body.append(el);
  for (const [value, is] of [
    ["calc(180ms * 0.5)", 90],
    ["calc(.2s * 1 * 1)", 200],
    ["calc(14px * 0)", 0],
  ] as const) {
    el.style.setProperty("--m-x", value);
    expect(read(el, "--m-x")).toBeCloseTo(is);
  }
  expect(read(el, "--m-nothing")).toBe(0);
  el.remove();
});

function Tags({ start = ["a", "b", "c"] }) {
  const [all, setAll] = React.useState(start);
  return (
    <div>
      <Presence>
        {all.map((t) => (
          <button key={t} type="button" onClick={() => setAll((s) => s.filter((x) => x !== t))}>
            {t}
          </button>
        ))}
      </Presence>
      <button type="button" onClick={() => setAll(start)}>
        back
      </button>
    </div>
  );
}
test("what is taken away stays until it has gone, and cannot be pressed on the way", async () => {
  const user = userEvent.setup();
  render(<Tags />);
  expect(moves).toHaveLength(0);
  await user.click(screen.getByText("b"));
  expect(screen.getByText("b").closest("[inert]")).not.toBeNull();
  act(() => moves.at(-1)?.done());
  expect(screen.queryByText("b")).toBeNull();
  expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["a", "c", "back"]);
});
test("what comes back half way turns round, and is not thrown out by the way it was on", async () => {
  const user = userEvent.setup();
  render(<Tags />);
  const b = screen.getByText("b");
  await user.click(b);
  const leaving = moves.at(-1);
  await user.click(screen.getByText("back"));
  expect(leaving?.cancelled).toBe(true);
  act(() => leaving?.done());
  expect(screen.getByText("b")).toBe(b);
  expect(b.closest("[inert]")).toBeNull();
});
test("the focus goes to the one beside it", async () => {
  const user = userEvent.setup();
  render(<Tags />);
  screen.getByText("b").focus();
  await user.keyboard("{Enter}");
  expect(document.activeElement?.textContent).toBe("c");
  act(() => moves.at(-1)?.done());
  await user.keyboard("{Enter}");
  expect(document.activeElement?.textContent).toBe("a");
});
test("without movement it goes at once", async () => {
  document.documentElement.style.setProperty("--m-glide", "calc(190ms * 0)");
  document.documentElement.style.setProperty("--m-out", "calc(100ms * 0)");
  const user = userEvent.setup();
  render(<Tags />);
  await user.click(screen.getByText("b"));
  expect(screen.queryByText("b")).toBeNull();
  expect(moves).toHaveLength(0);
});

function Save({ work }: { work: () => Promise<unknown> }) {
  const save = useWork(work, { rest: 1000 });
  return (
    <Button state={save.state} onClick={save.run}>
      Save
    </Button>
  );
}
test("the work behind a button runs once, says how it ended and gives the words back", async () => {
  vi.useFakeTimers();
  let end: ((v?: unknown) => void)[] = [];
  const work = vi.fn(() => new Promise((yes, no) => (end = [yes, no])));
  render(<Save work={work} />);
  const button = screen.getByRole("button");
  fireEvent.click(button);
  fireEvent.click(button);
  expect(work).toHaveBeenCalledTimes(1);
  await act(async () => end[1]?.(new Error("no")));
  expect(button.closest("body")?.textContent).toContain("That did not work");
  act(() => void vi.advanceTimersByTime(1000));
  expect(document.body.textContent).not.toContain("That did not work");
  fireEvent.click(button);
  expect(work).toHaveBeenCalledTimes(2);
  await act(async () => end[0]?.(null));
  expect(document.body.textContent).toContain("Done");
});

function Rows({ n }: { n: number }) {
  const [up, setUp] = React.useState(true);
  const box = useOrder<HTMLUListElement>(up);
  const all = Array.from({ length: n }, (_, i) => i);
  return (
    <>
      <button type="button" onClick={() => setUp(!up)}>
        turn
      </button>
      <ul ref={box}>
        {(up ? all : all.toReversed()).map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </>
  );
}
test("rows glide to their new place, and a long list fades in as one", async () => {
  // Nothing is laid out here: a line is twenty pixels under the one before.
  const top = vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function at(
    this: HTMLElement,
  ) {
    return this.tagName === "LI" ? [...(this.parentElement?.children ?? [])].indexOf(this) * 20 : 0;
  });
  const user = userEvent.setup();
  const { unmount } = render(<Rows n={3} />);
  await user.click(screen.getByText("turn"));
  expect(moves.map((m) => m.frames[0]?.transform)).toEqual([
    "translate(0px,40px)",
    "translate(0px,-40px)",
  ]);
  unmount();
  moves = [];
  render(<Rows n={80} />);
  await user.click(screen.getByText("turn"));
  expect(moves.map((m) => m.frames[0])).toEqual([{ opacity: 0.35 }]);
  top.mockRestore();
});

test("every style closes quicker than it opens and stays quick", () => {
  for (const id of STYLE_IDS) {
    const v = { ...CORE, ...styleVars(id, "light") } as Record<string, string>;
    const ms = (k: string) => Number.parseFloat(v[k] ?? "");
    expect(ms("t-out"), id).toBeLessThan(ms("t-pop"));
    expect(ms("t-pop"), id).toBeLessThanOrEqual(200);
    expect(ms("t-glide"), id).toBeLessThanOrEqual(260);
    expect(ms("t-box"), id).toBeLessThanOrEqual(280);
    expect(ms("t-press"), id).toBeLessThanOrEqual(80);
  }
});
test("no part writes a time of its own", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = `${import.meta.dirname}/../registry/paradise/ui`;
  const own = readdirSync(dir).flatMap((f) =>
    [
      ...readFileSync(`${dir}/${f}`, "utf8").matchAll(
        /(?<![\w-])(?:duration|delay)-(?:\[\d+m?s\]|[1-9]\d*)(?![\w-])|--t-[a-z]+/g,
      ),
    ].map((m) => `${f}: ${m[0]}`),
  );
  expect(own).toEqual([]);
});

const written = async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = `${import.meta.dirname}/../registry/paradise`;
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => [f, readFileSync(`${dir}/${f}`, "utf8")] as const);
};
test("nothing waits for a frame of a script to be seen", async () => {
  // Base UI takes `data-starting-style` away in a frame, and a busy computer gives none. Only ticks and folds may use it: they
  // would otherwise move on the first page as well.
  const wait = (await written()).flatMap(([f, text]) =>
    [...text.matchAll(/[^\s"`]*starting-style:[^\s"`]*/g)].map((m) => `${f}: ${m[0]}`),
  );
  expect(
    wait.filter(
      (w) => !/^lib\/look.ts: data-starting-style:(?:scale-\(--m-tick\)|opacity-0|h-0)$/.test(w),
    ),
  ).toEqual([]);
});
test("no class makes the browser try a rule on every element of the page", async () => {
  // `*:`, `space-y-*` and `divide-*` end in `> *`. Fifty of them made every change of a table take twice as long.
  const any = (await written()).flatMap(([f, text]) =>
    [
      ...text.matchAll(
        /(?<=[\s"`])(?:[a-z0-9-]+:)*(?:\*{1,2}:(?=[a-z[-])|-?space-[xy]-|divide-(?:[xy]|[a-z]+)\b)[^\s"`]*/g,
      ),
    ].map((m) => `${f}: ${m[0]}`),
  );
  expect(any).toEqual([]);
});

test("a spring is as quick as the app says, and stands at once when it wants none", () => {
  const frames: FrameRequestCallback[] = [];
  vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((f) => frames.push(f));
  const steps = (motion: string) => {
    document.documentElement.style.setProperty("--motion", motion);
    const spring = new Spring(0, SPRINGS.follow, () => undefined);
    spring.to(1);
    let n = 0;
    for (let t = performance.now(); frames.length && n < 2000; n++) frames.shift()?.((t += 8));
    expect(spring.at, motion).toBe(1);
    return n;
  };
  const [whole, half] = [steps("1"), steps("0.5")];
  expect(half / whole).toBeGreaterThan(0.4);
  expect(half / whole).toBeLessThan(0.6);
  expect(steps("0")).toBe(0);
});
test("a sheet that is taken out of the tray is seen on its way, and the keys go on with the next", async () => {
  const user = userEvent.setup();
  const file = (name: string) => new File(["x"], name, { lastModified: 1 });
  // Two of one name are two sheets.
  const { container } = render(
    <PaperTray label="Papers" defaultValue={[file("a.pdf"), file("a.pdf"), file("b.pdf")]} />,
  );
  const sheets = () => container.querySelectorAll("[data-sheet]");
  expect(sheets()).toHaveLength(3);
  const first = screen.getAllByRole("button", { name: "Take out a.pdf" })[0];
  first?.focus();
  await user.keyboard("{Enter}");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(container.querySelectorAll("[data-sheet=out]")).toHaveLength(1);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Take out a.pdf");
  await vi.waitFor(() => expect(sheets()).toHaveLength(2));
});

test("nothing stands in the middle by moving half of itself", () => {
  // It would lie between two pixels at every other window height. tools/heights.mjs looks at the result.
  const parts = import.meta.glob<string>("../registry/paradise/ui/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  expect(Object.keys(parts).length).toBeGreaterThan(50);
  for (const [file, text] of Object.entries(parts))
    for (const classes of text.match(/"[^"\n]*(?<![\w-])fixed[^"\n]*"|modal,\s*"[^"]*"/g) ?? [])
      expect(classes, file).not.toMatch(/(?<!:)-translate-(?:[xy]-)?1\/2/);
});
test("a look that somebody chose fades, the system going dark does not", () => {
  const fade = vi.fn((change: () => void) => {
    change();
    return { ready: Promise.resolve(), finished: Promise.resolve() };
  });
  Object.assign(document, { startViewTransition: fade });
  function Two() {
    const { look, setLook } = useLook();
    return (
      <>
        <button type="button" onClick={() => setLook({ mode: "dark" }, { fade: false })}>
          {look.mode}
        </button>
        <button type="button" onClick={() => setLook({ mode: "light" })}>
          Choose light
        </button>
      </>
    );
  }
  render(
    <LookProvider remember={null}>
      <Two />
    </LookProvider>,
  );
  fireEvent.click(screen.getByText("light"));
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  // At the start of a Tauri app the window is not shown yet.
  expect(fade).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Choose light"));
  expect(document.documentElement.classList.contains("dark")).toBe(false);
  expect(fade).toHaveBeenCalledOnce();
  // A Tauri window on Linux: the look changes there without a fade, because WebKit can crash on it.
  const gtk =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";
  const agent = vi.spyOn(navigator, "userAgent", "get").mockReturnValue(gtk);
  fireEvent.click(screen.getByText("light"));
  fireEvent.click(screen.getByText("Choose light"));
  expect(document.documentElement.classList.contains("dark")).toBe(false);
  expect(fade).toHaveBeenCalledOnce();
  agent.mockRestore();
  Reflect.deleteProperty(document, "startViewTransition");
});

test("no ready spring goes far past its goal, and a frame older than the request runs nothing backwards", () => {
  for (const s of Object.values(SPRINGS))
    expect(s.damping / (2 * Math.sqrt(s.stiffness))).toBeGreaterThanOrEqual(0.75);
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => frames.push(f));
  const at: number[] = [];
  const spring = new Spring(0, SPRINGS.press, (x) => at.push(x));
  spring.to(1, { kick: 5 });
  frames.shift()?.(performance.now() - 50);
  expect(at.at(-1)).toBeGreaterThanOrEqual(0);
  spring.stop();
  vi.unstubAllGlobals();
});
