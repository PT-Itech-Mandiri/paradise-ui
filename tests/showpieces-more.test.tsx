import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { confetti, fall, toss } from "@/registry/paradise/lib/confetti";
import { CountUp, signsOf, wheel } from "@/registry/paradise/ui/count-up";
import { aside, Dock, grow } from "@/registry/paradise/ui/dock";
import { DragToBin, lidAt, rowsOf } from "@/registry/paradise/ui/drag-to-bin";
import { dayAfter, Heatmap, levelOf, streaks, weeksTo } from "@/registry/paradise/ui/heatmap";
import { MedalReveal, type Swing, swing } from "@/registry/paradise/ui/medal-reveal";
import { StoryPlayer } from "@/registry/paradise/ui/story-player";
import { SwipeDeck, thrown } from "@/registry/paradise/ui/swipe-deck";

beforeEach(() => {
  // Everything is in sight.
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("a medal falls, shakes when the ribbon is tight, and comes to rest hanging straight", () => {
  let s: Swing = { a: 0.34, av: 0, b: -0.2, bv: 0, y: -1.25, yv: 0 };
  let low = 0;
  for (let i = 0; i < 60 * 8; i++) {
    s = swing(s, 1 / 60);
    low = Math.max(low, s.y);
  }
  // The ribbon gives a little, not more.
  expect(low).toBeGreaterThan(0);
  expect(low).toBeLessThan(0.16);
  for (const k of ["a", "b", "y"] as const) expect(Math.abs(s[k])).toBeLessThan(0.01);
  // Held by a hand it goes where the hand is.
  for (let i = 0; i < 90; i++) s = swing(s, 1 / 60, 0.8);
  expect(s.a).toBeCloseTo(0.8, 1);
});
test("a medal tells when it landed, also without movement", () => {
  const [land, rest] = [vi.fn(), vi.fn()];
  render(<MedalReveal name="Hundred days" onLand={land} onRest={rest} />);
  expect([land.mock.calls.length, rest.mock.calls.length]).toEqual([1, 1]);
  expect(screen.getByText("Hundred days")).toBeTruthy();
});

test("a wheel goes on only while all to its right pass from nine to nought", () => {
  expect(wheel(1234, 0)).toBe(4);
  expect(wheel(1234, 1)).toBe(3);
  expect(wheel(1239.5, 1)).toBeCloseTo(3.5);
  expect(wheel(1299.5, 2)).toBeCloseTo(2.5);
  expect(wheel(1299.5, 3)).toBe(1);
  expect(wheel(1999.5, 3)).toBeCloseTo(1.5);
  expect(wheel(2000, 3)).toBe(2);
});
test("a number is split into its digits and what stands between them", () => {
  const of = (n: number, o?: Intl.NumberFormatOptions) =>
    signsOf(n, new Intl.NumberFormat("en", o)).signs.map((s) => `${s.digit}${s.place}`);
  expect(of(1234)).toEqual(["13", ",-1", "22", "31", "40"]);
  expect(signsOf(0.83, new Intl.NumberFormat("en", { style: "percent" })).digits).toBe(83);
  expect(of(9.6, { minimumFractionDigits: 1 })).toEqual(["91", ".-1", "60"]);
});
test("a screen reader hears the number once, and the wheels stand on it", () => {
  const end = vi.fn();
  const { container } = render(<CountUp value={1207} onEnd={end} />);
  expect(screen.getByText("1,207")).toBeTruthy();
  const at = Array.from(container.querySelectorAll<HTMLElement>(".will-change-transform"), (e) =>
    Math.abs(Math.round((Number(/,(-?[\d.]+)%/.exec(e.style.transform)?.[1]) * 11) / 100)),
  );
  expect(at).toEqual([1, 2, 0, 7]);
  expect(end).toHaveBeenCalledOnce();
});

test("fittings fly up, come down on the floor, jump and lie", () => {
  let n = 0;
  const bits = toss(200, 300, { count: 12 }, () => ((n = (n * 7 + 3) % 11), n / 11));
  expect(bits).toHaveLength(12);
  expect(bits.every((b) => b.vy < 0)).toBe(true);
  let hits = 0;
  for (let t = 0; t < 2.4; t += 1 / 60)
    for (const b of bits) {
      if (fall(b, 1 / 60, 600)) hits++;
      expect(b.y).toBeLessThanOrEqual(600);
    }
  expect(hits).toBeGreaterThanOrEqual(12);
  expect(bits.every((b) => Math.abs(b.vy) < 60)).toBe(true);
});
test("with reduced motion nothing flies", () => {
  confetti({ x: 1, y: 1 });
  expect(document.querySelector("canvas")).toBeNull();
});

const STORIES = ["One", "Two", "Three"].map((title) => ({
  id: title,
  title,
  node: <p>{`Page ${title}`}</p>,
}));
test("stories go by keys and buttons, and close after the last", () => {
  const [close, end] = [vi.fn(), vi.fn()];
  render(<StoryPlayer label="A year" stories={STORIES} open onOpenChange={close} onEnd={end} />);
  const box = screen.getByRole("dialog", { name: "A year" });
  const at = () => box.querySelector("[aria-live]")?.textContent;
  expect(at()).toBe("One, 1 of 3");
  fireEvent.keyDown(box, { key: "ArrowRight" });
  expect(at()).toBe("Two, 2 of 3");
  fireEvent.keyDown(box, { key: "ArrowLeft" });
  fireEvent.keyDown(box, { key: "ArrowLeft" });
  expect(at()).toBe("One, 1 of 3");
  // Without movement nothing goes on by itself, so there is nothing to pause.
  expect(within(box).queryByRole("button", { name: "Pause" })).toBeNull();
  for (let i = 0; i < 3; i++) fireEvent.keyDown(box, { key: "ArrowRight" });
  expect(end).toHaveBeenCalledOnce();
  expect(close).toHaveBeenLastCalledWith(false);
});

test("weeks begin on the right day and stop at the last one", () => {
  // The fourth of March 2026 is a Wednesday.
  const weeks = weeksTo("2026-03-04", 2);
  expect(weeks[0]).toEqual(Array.from({ length: 7 }, (_, i) => dayAfter("2026-02-23", i)));
  expect(weeks[1]).toEqual(["2026-03-02", "2026-03-03", "2026-03-04", null, null, null, null]);
  expect(weeksTo("2026-03-04", 1, 0)[0]?.[0]).toBe("2026-03-01");
});
test("a run of days is counted, and today may still be empty", () => {
  const days = {
    "2026-02-26": 1,
    "2026-02-27": 1,
    "2026-02-28": 4,
    "2026-03-01": 1,
    "2026-03-03": 2,
  };
  expect(streaks(days, "2026-03-04")).toEqual({ now: 1, best: 4 });
  expect(streaks(days, "2026-03-05")).toEqual({ now: 0, best: 4 });
  expect(streaks({}, "2026-03-05")).toEqual({ now: 0, best: 0 });
  expect([0, 1, 2, 3, 99].map((n) => levelOf(n, [1, 3, 6, 10]))).toEqual([0, 1, 1, 2, 4]);
});
test("one day of the heatmap is a stop for Tab, and arrows go from day to day", () => {
  const pick = vi.fn();
  render(
    <Heatmap
      label="Pages"
      days={{ "2026-03-03": 1 }}
      end="2026-03-04"
      weeks={10}
      unit={["page", "pages"]}
      onPick={pick}
    />,
  );
  const grid = screen.getByRole("grid", { name: "Pages" });
  expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  (grid.querySelector('[tabindex="0"]') as HTMLElement).focus();
  const go = (key: string) => fireEvent.keyDown(document.activeElement as Element, { key });
  go("ArrowUp");
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "1 page on Tuesday, 3 March 2026",
  );
  go("Enter");
  expect(pick).toHaveBeenLastCalledWith("2026-03-03", 1);
  go("ArrowLeft");
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "No pages on Tuesday, 24 February 2026",
  );
  // Past the last day it stays there.
  go("End");
  go("ArrowRight");
  expect((document.activeElement as HTMLElement).dataset.day).toBe("2026-03-04");
});

test("the lid opens by distance, and things lie in rows in the middle", () => {
  expect([0, 90, 155, 300].map(lidAt)).toEqual([1, 1, 0.5, 0]);
  const { rows, places } = rowsOf(3, 220, [92, 92]);
  expect(rows).toBe(2);
  expect(places).toEqual([
    { x: 11, y: 0 },
    { x: 117, y: 0 },
    { x: 64, y: 106 },
  ]);
});
test("things go into the bin and come back, and the keyboard stays with them", () => {
  const [remove, restore] = [vi.fn(), vi.fn()];
  const items = ["Map", "Key", "Cup"].map((name) => ({ id: name, name, node: name }));
  render(<DragToBin label="Things" items={items} onRemove={remove} onRestore={restore} />);
  button("Throw Map away").focus();
  fireEvent.click(button("Throw Map away"));
  expect(remove).toHaveBeenLastCalledWith("Map");
  expect(screen.getByText("Map is in the bin. 2 left.")).toBeTruthy();
  expect(document.activeElement).toBe(button("Throw Key away"));
  fireEvent.keyDown(document.activeElement as Element, { key: "Delete" });
  fireEvent.keyDown(document.activeElement as Element, { key: "Delete" });
  expect(screen.getByText("Nothing left")).toBeTruthy();
  expect(document.activeElement).toBe(button("Take it back"));
  fireEvent.keyDown(document.activeElement as Element, { key: "z", ctrlKey: true });
  expect(restore).toHaveBeenLastCalledWith("Cup");
  expect(button("Throw Cup away")).toBeTruthy();
});

test("icons grow round the hand and the one under it stays there", () => {
  expect(grow(5, null, 1.6)).toEqual([1, 1, 1, 1, 1]);
  const sizes = grow(7, 3.5, 1.6);
  expect(sizes[3]).toBeCloseTo(1.6);
  expect(sizes[2]).toBeCloseTo(sizes[4] as number);
  expect(sizes[2]).toBeGreaterThan(sizes[1] as number);
  const way = aside(sizes, 3.5);
  expect(way[3]).toBeCloseTo(0);
  expect(way[0]).toBeLessThan(-0.3);
  // No two of them touch: the way between two middles is half of each.
  for (let i = 1; i < 7; i++)
    expect(1 + (way[i] as number) - (way[i - 1] as number)).toBeCloseTo(
      ((sizes[i] as number) + (sizes[i - 1] as number)) / 2,
    );
});
test("arrows go along the dock and round its end", () => {
  const click = vi.fn();
  render(
    <Dock
      label="Places"
      items={[
        { id: "a", label: "Home", icon: null, current: true, onClick: click },
        { id: "b", label: "Map", icon: null, href: "#map" },
      ]}
    />,
  );
  expect(button("Home").getAttribute("aria-current")).toBe("page");
  button("Home").focus();
  fireEvent.keyDown(button("Home"), { key: "ArrowLeft" });
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Map" }));
});

test("a card is thrown by way or by speed, and not when it comes back", () => {
  expect(thrown(150, 0, 240)).toBe("right");
  expect(thrown(-40, -900, 240)).toBe("left");
  expect(thrown(40, 0, 240)).toBeNull();
  expect(thrown(90, -1400, 240)).toBeNull();
});
test("the deck is decided by keys and buttons, and each choice can be taken back", () => {
  const [decide, undo] = [vi.fn(), vi.fn()];
  render(
    <SwipeDeck
      label="Prints"
      cards={["Map", "Key"].map((name) => ({ id: name, name, face: null }))}
      onDecide={decide}
      onUndo={undo}
      done={(all) => `${all.length} decided`}
    />,
  );
  const deck = screen.getByRole("group", { name: /^Map, 1 of 2/ });
  act(() => deck.focus());
  fireEvent.keyDown(deck, { key: "ArrowRight" });
  expect(decide).toHaveBeenLastCalledWith({ id: "Map", side: "right" });
  fireEvent.click(button("Pass"));
  expect(screen.getByText("2 decided")).toBeTruthy();
  fireEvent.keyDown(deck, { key: "Backspace" });
  expect(undo).toHaveBeenLastCalledWith({ id: "Key", side: "left" });
  expect(screen.getByRole("group", { name: /^Key, 2 of 2/ })).toBeTruthy();
  expect(screen.getByText("Key is back. 2 of 2")).toBeTruthy();
});
