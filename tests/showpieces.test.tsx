import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { leafAngles, leafPoint, overAt } from "@/registry/paradise/lib/page-turn";
import { bend, moved, pageFolds, pieces, Sheet, shade } from "@/registry/paradise/lib/paper";
import { FlipBook, layout, wayTo } from "@/registry/paradise/ui/flip-book";
import { curl, flow, PackOpening, spread } from "@/registry/paradise/ui/pack-opening";

const calmly = (on: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: on && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
beforeEach(() => calmly(true));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the pieces of a bent page stay joined, and the bound edge stays where it is", () => {
  for (const apex of [undefined, -300, -2000, 900]) {
    const folds = pageFolds(300, 400, 9, apex);
    const places = bend(folds, leafAngles(0.4, 0.9, 9));
    for (const y of [0, 130, 400]) {
      const [x, , z] = moved(places[0]!, 0, y);
      expect(Math.hypot(x, z)).toBeLessThan(0.001);
      for (let k = 1; k < 9; k++) {
        const f = folds[k]!;
        const at = f.x + (f.dx / f.dy) * (y - f.y);
        const [a, b] = [moved(places[k - 1]!, at, y), moved(places[k]!, at, y)];
        expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeLessThan(0.01);
      }
    }
  }
});
test("the pieces cover the page", () => {
  const area = (p: readonly (readonly [number, number])[]) =>
    Math.abs(
      p.reduce(
        (s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1],
        0,
      ),
    ) / 2;
  const all = pieces(300, 400, pageFolds(300, 400, 11, -600)).reduce((s, p) => s + area(p), 0);
  // A little more than the page: they reach under each other.
  expect(all).toBeGreaterThan(300 * 400);
  expect(all).toBeLessThan(300 * 400 * 1.08);
});
test("paper never goes through the book, however it is bent", () => {
  for (let p = 0; p <= 1; p += 0.05)
    for (const curl of [-2.5, -1, 0, 1, 2.5])
      for (let s = 0; s <= 1; s += 0.1)
        expect(leafPoint(leafAngles(p, curl, 11), s, 300)[1]).toBeGreaterThan(-0.001);
});
test("a leaf lies flat at both ends", () => {
  expect(leafPoint(leafAngles(0, 0, 11), 1, 300)[0]).toBeCloseTo(300);
  expect(leafPoint(leafAngles(1, 0, 11), 1, 300)[0]).toBeCloseTo(-300);
  expect(shade(0, 0, 1)).toBe(0);
});
test("the point in the hand stays under the hand", () => {
  const curl = (p: number) => 1.1 * Math.sin(Math.PI * p);
  for (const x of [250, 100, 0, -120, -250]) {
    const p = overAt(x, 0.9, 300, curl, 11);
    const [px, pz] = leafPoint(leafAngles(p, curl(p), 11), 0.9, 300);
    expect(Math.abs((px * 2300) / (2300 - pz) - x)).toBeLessThan(1.5);
  }
});
test("a sheet is printed a few pieces at a time, each with only the drawings it shows", () => {
  const face = document.createElement("div");
  face.innerHTML =
    '<svg><defs><path id="p"/></defs><circle/><rect/><text><tspan>one</tspan></text></svg>';
  const at = (e: Element | null, left: number, width: number) =>
    vi
      .spyOn(e as Element, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(left, 0, width, 50));
  at(face, 0, 300);
  Object.defineProperty(face, "offsetWidth", { value: 300 });
  at(face.querySelector("circle"), 10, 20);
  at(face.querySelector("rect"), 250, 40);
  const host = document.createElement("div");
  const folds = pageFolds(300, 400, 6);
  const o = { w: 300, h: 400, folds, front: face, back: document.createElement("div") };
  const slow = new Sheet(host, { ...o, patient: true });
  slow.bend([0, 0, 0, 0, 0, 0]);
  expect(slow.ready).toBe(false);
  expect(host.querySelectorAll("circle, rect")).not.toHaveLength(0);
  slow.bend([0, 0, 0, 0, 0, 0]);
  expect(slow.ready).toBe(true);
  // Of six pieces the first two are near the circle and the last two near the box. A pattern and a text stay whole.
  const count = (s: string) => host.querySelectorAll(s).length;
  expect([count("circle"), count("rect"), count("defs path"), count("tspan")]).toEqual([
    2, 2, 6, 6,
  ]);
  slow.remove();
  const whole = new Sheet(host, o);
  whole.bend([0, 0, 0, 0, 0, 0]);
  expect(whole.ready).toBe(true);
});
test("pages lie on the right sides, with covers and without", () => {
  const book = layout(5, true, true);
  expect(book.sides.map((s) => s.key)).toEqual([
    "front",
    "in-front",
    "p0",
    "p1",
    "p2",
    "p3",
    "p4",
    "blank",
    "in-back",
    "back",
  ]);
  expect(book.at(0)).toEqual([null, 0]);
  expect(book.at(book.last)).toEqual([9, null]);
  const open = layout(4, false, true);
  expect(open.at(open.first)).toEqual([1, 2]);
  expect(open.at(open.last)).toEqual([3, 4]);
  expect(layout(3, true, false).sides).toHaveLength(5);
});
test("a jump passes the next view and the last but one", () => {
  expect(wayTo(0, 9)).toEqual([1, 8, 9]);
  expect(wayTo(5, 3)).toEqual([4, 3]);
  expect(wayTo(3, 4)).toEqual([4]);
});
test("the book goes with buttons and keys, and only what is open can be reached", () => {
  const change = vi.fn();
  render(
    <FlipBook label="Notes" cover="Notes" onPageChange={change}>
      {["one", "two", "three", "four"].map((t) => (
        <button key={t} type="button">
          {t}
        </button>
      ))}
    </FlipBook>,
  );
  expect(screen.getByText("Front cover")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Page on" }));
  expect(change).toHaveBeenLastCalledWith(1);
  expect(screen.getByText("one").closest("[data-side-no]")?.hasAttribute("inert")).toBe(false);
  expect(screen.getByText("two").closest("[data-side-no]")?.hasAttribute("inert")).toBe(true);
  const book = screen.getByRole("group", { name: "Notes" });
  fireEvent.keyDown(book, { key: "ArrowRight" });
  expect(change).toHaveBeenLastCalledWith(2);
  expect(screen.getByText("Page 2 and 3 of 4")).toBeTruthy();
  fireEvent.keyDown(book, { key: "End" });
  expect(screen.getByText("Back cover")).toBeTruthy();
  fireEvent.keyDown(book, { key: "Home" });
  expect(change).toHaveBeenLastCalledWith(0);
});

test("a pack goes from sealed to the last card and can be skipped at any card", () => {
  const sealed = { phase: "sealed", at: 0, up: false } as const;
  const first = flow(sealed, "open", 2);
  expect(first).toEqual({ phase: "cards", at: 0, up: false });
  expect(flow(first, "next", 2)).toBe(first);
  const second = flow(flow(first, "turn", 2), "next", 2);
  expect(second).toEqual({ phase: "cards", at: 1, up: false });
  expect(flow(flow(second, "turn", 2), "next", 2).phase).toBe("end");
  expect(flow(first, "skip", 2).phase).toBe("end");
  expect(flow(sealed, "skip", 2)).toBe(sealed);
  expect(flow(sealed, "open", 0).phase).toBe("end");
});
test("the cards at the end fit the room and do not lie on each other", () => {
  for (const [n, w, h] of [
    [1, 600, 400],
    [5, 1000, 460],
    [9, 336, 460],
    [12, 1000, 420],
  ] as const) {
    const seats = spread(n, w, h, { w: 265, h: 372 });
    expect(seats).toHaveLength(n);
    for (const [i, a] of seats.entries()) {
      expect(Math.abs(a.x) + (265 * a.scale) / 2).toBeLessThanOrEqual(w / 2 + 0.5);
      expect(Math.abs(a.y + 15) + (372 * a.scale) / 2).toBeLessThanOrEqual(h / 2 + 0.5);
      for (const b of seats.slice(i + 1))
        expect(
          Math.abs(a.x - b.x) >= 265 * a.scale || Math.abs(a.y - b.y) >= 372 * a.scale + 30,
        ).toBe(true);
    }
  }
});
test("the strip of a pack lies flat where it is not torn yet", () => {
  expect(Math.max(...curl(0))).toBeLessThan(0.001);
  const half = curl(0.5);
  expect(Math.max(...half.slice(0, 9))).toBe(0);
  expect(half.slice(11).every((a) => a > 0)).toBe(true);
  expect(half.reduce((a, b) => a + b, 0)).toBeLessThan(Math.PI * 1.1);
});
test("packs are opened with buttons alone, and every card is told once", () => {
  const [reveal, end, finish] = [vi.fn(), vi.fn(), vi.fn()];
  const card = (id: string) => ({ id, name: `Card ${id}`, rarity: "rare", face: id });
  const packs = [
    { id: "a", label: "First", front: "First", cards: [card("a1"), card("a2")] },
    { id: "b", label: "Second", front: "Second", cards: [card("b1"), card("b2")] },
  ];
  render(<PackOpening packs={packs} back="back" onReveal={reveal} onEnd={end} onFinish={finish} />);
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  press("Tear it open");
  expect(screen.getByText("Card 1 of 2, face down")).toBeTruthy();
  press("Turn it over");
  expect(screen.getByText("Card 1 of 2: Card a1, Rare")).toBeTruthy();
  press("Next card");
  press("Turn it over");
  press("See them all");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  press("Next pack, 1 left");
  press("Tear it open");
  press("Skip to all");
  expect(end).toHaveBeenCalledTimes(2);
  expect(reveal).toHaveBeenCalledTimes(2);
  press("Done");
  expect(finish).toHaveBeenCalledTimes(1);
  expect(screen.getByText("First, sealed")).toBeTruthy();
});
