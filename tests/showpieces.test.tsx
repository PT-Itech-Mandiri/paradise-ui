import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { leafAngles, leafPoint, overAt, PageTurner } from "@/registry/paradise/lib/page-turn";
import {
  bend,
  moved,
  pageFolds,
  pieces,
  Sheet,
  shade,
  shades,
  slope,
} from "@/registry/paradise/lib/paper";
import { depthOf, wayRound, CardStack } from "@/registry/paradise/ui/card-stack";
import { CardFan, fan, fanAt, fanStep } from "@/registry/paradise/ui/card-fan";
import { CardInspector, settle, sideAt } from "@/registry/paradise/ui/card-inspector";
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
  // First it only looks where everything is.
  slow.bend([0, 0, 0, 0, 0, 0]);
  expect(host.querySelectorAll("circle, rect")).toHaveLength(0);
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

test("the shade of a piece runs from one fold to the next without a lighter middle", () => {
  for (const [a, b] of [
    [0.1, 0.4],
    [0.5, 0.2],
    [0.3, 0.3],
    [0, 0.6],
  ] as const) {
    const [even, first, second] = shades(a, b);
    // What three layers of the same dark make together at `t` of the way.
    const dark = (t: number) => 1 - (1 - even) * (1 - first * (1 - t)) * (1 - second * t);
    for (const t of [0, 0.25, 0.5, 1]) expect(dark(t)).toBeCloseTo(a + (b - a) * t, 5);
  }
});
test("a shade follows the folds: round their point, or straight across", () => {
  const [, a, b] = pageFolds(300, 400, 6, -540);
  // From the point, straight down is 180 degrees; the folds to the right of it have less.
  const deg = (s: string) => [...s.matchAll(/([\d.]+)deg/g)].map((m) => Number(m[1]));
  const [from = 0, clear = 0, dark = 0] = deg(slope(a!, b!, 40, 70, 400));
  const angle = (k: number) => 180 - (Math.atan(((k / 6) * 300) / 540) * 180) / Math.PI;
  expect(from + dark).toBeCloseTo(angle(1), 1);
  expect(from + clear).toBeCloseTo(angle(2), 1);
  expect(slope(a!, b!, 40, 70, 400)).toContain("at -40.00px -540.00px");
  const [, c, d] = pageFolds(300, 400, 6);
  expect(slope(c!, d!, 50, 50, 400)).toMatch(
    /^linear-gradient\(90\.000deg,rgb\(8 6 14\) 0\.000px,rgb\(8 6 14\/0\) 50\.000px\)$/,
  );
});
test("a sheet that rests is printed whenever there is time, what is in front first", () => {
  const host = document.createElement("div");
  const [front, back] = [document.createElement("b"), document.createElement("i")];
  const sheet = new Sheet(host, {
    w: 300,
    h: 400,
    folds: pageFolds(300, 400, 4),
    front,
    back,
    patient: true,
  });
  sheet.rest([0, 0, 0, 0]);
  expect(host.querySelectorAll("b, i")).toHaveLength(0);
  // First it looks where the drawings are.
  expect(sheet.print(3)).toBe(false);
  expect(host.querySelectorAll("b, i")).toHaveLength(0);
  expect(sheet.print(3)).toBe(false);
  expect([host.querySelectorAll("b").length, host.querySelectorAll("i").length]).toEqual([3, 0]);
  expect(sheet.whole).toBe(false);
  let more = 0;
  while (!sheet.print(3)) more++;
  expect(more).toBeLessThan(8);
  expect(sheet.whole).toBe(true);
  expect(host.querySelectorAll("b, i")).toHaveLength(8);
  expect(sheet.el.style.opacity).toBe("0.001");
  sheet.bend([0.1, 0, 0, 0]);
  expect(sheet.ready).toBe(true);
  expect(sheet.el.style.opacity).toBe("");
});

test("a card in the hand comes to rest on a side", () => {
  expect([0, 180, -180, 360, 540].map(sideAt)).toEqual([0, 1, 1, 0, 1]);
  expect(settle(70, 0)).toBe(0);
  expect(settle(70, 300)).toBe(180);
  expect(settle(-110, 0)).toBe(-180);
  expect(settle(0, 99999)).toBe(540);
});
test("a card is picked up, turned and put back with the keyboard, and the focus goes with it", async () => {
  const [open, moment] = [vi.fn(), vi.fn()];
  render(
    <CardInspector
      name="Comet"
      front={<b>face</b>}
      back={<i>pattern</i>}
      onOpenChange={open}
      onMoment={moment}
    />,
  );
  const place = screen.getByRole("button", { name: "Look at Comet" });
  expect(open).not.toHaveBeenCalled();
  place.focus();
  fireEvent.click(place);
  expect(screen.getByRole("dialog", { name: "Comet" })).toBeTruthy();
  expect(screen.getByText("Its front")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Turn it over" }));
  expect(screen.getByText("Its back")).toBeTruthy();
  expect(screen.getByText("pattern").parentElement?.hasAttribute("inert")).toBe(false);
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "ArrowLeft" });
  expect(screen.getByText("Its front")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Put it back" }));
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(open.mock.calls).toEqual([[true], [false]]);
  expect(moment.mock.calls.flat()).toEqual(["pick", "turn", "turn", "put"]);
});

test("a hand of cards fits its room, and the one that is up is not covered", () => {
  for (const [n, room, w] of [
    [2, 300, 90],
    [5, 640, 168],
    [7, 300, 90],
    [12, 900, 168],
  ] as const) {
    const card = { w, h: w * 1.4 };
    for (let up = 0; up < n; up++) {
      const at = fan(n, room, card, up);
      // With its corners, which stand out as it leans.
      for (const p of at) {
        const a = (Math.abs(p.turn) * Math.PI) / 180;
        const half = (w * Math.cos(a) + card.h * Math.sin(a)) / 2;
        expect(Math.abs(p.x) + half * p.scale).toBeLessThanOrEqual(room / 2 + 1);
      }
      // The next one lies over it, so it has to be beside it.
      if (up < n - 1) expect(at[up + 1]!.x - at[up]!.x).toBeGreaterThanOrEqual(w * 1.04);
    }
  }
});
test("a card that rises stays under the hand", () => {
  const card = { w: 100, h: 140 };
  const step = fanStep(7, 500, card);
  for (let i = 0; i < 7; i++) {
    const rest = fan(7, 500, card)[i]!.x - card.w / 2;
    for (const x of [rest + 1, rest + step - 1]) {
      expect(fanAt(7, 500, card, x)).toBe(i);
      expect(Math.abs(fan(7, 500, card, i)[i]!.x - x)).toBeLessThanOrEqual(card.w / 2 + 3);
    }
  }
  expect(fanAt(7, 500, card, 400)).toBeNull();
});
test("a card of the hand is chosen with the keys and laid back again", () => {
  const change = vi.fn();
  const cards = ["Ace", "King", "Queen"].map((name) => ({ id: name, name, face: name }));
  render(<CardFan label="Hand" cards={cards} onValueChange={change} />);
  const hand = screen.getByRole("listbox", { name: "Hand" });
  fireEvent.keyDown(hand, { key: "ArrowRight" });
  fireEvent.keyDown(hand, { key: "ArrowRight" });
  expect(hand.getAttribute("aria-activedescendant")).toBe(
    screen.getByRole("option", { name: "King" }).id,
  );
  fireEvent.keyDown(hand, { key: "Enter" });
  expect(change).toHaveBeenLastCalledWith("King");
  expect(screen.getByRole("option", { selected: true }).getAttribute("aria-label")).toBe("King");
  fireEvent.keyDown(hand, { key: " " });
  expect(change).toHaveBeenLastCalledWith(null);
});

test("a pile goes round and round in both directions", () => {
  expect([0, 1, 2, 3].map((i) => depthOf(i, 5, 4))).toEqual([3, 0, 1, 2]);
  expect(depthOf(3, -1, 4)).toBe(0);
  expect([wayRound(0, 3, 4), wayRound(7, 0, 4), wayRound(1, 2, 8)]).toEqual([-1, 1, 1]);
  const change = vi.fn();
  const cards = ["one", "two", "three"].map((name) => ({ id: name, name, face: <i>{name}</i> }));
  render(<CardStack label="Notes" cards={cards} onIndexChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: "Card before" }));
  expect(change).toHaveBeenLastCalledWith(2);
  expect(screen.getByText("3 of 3")).toBeTruthy();
  const pile = screen.getByRole("group", { name: /^Notes, card 3 of 3, three/ });
  fireEvent.keyDown(pile, { key: "ArrowRight" });
  fireEvent.keyDown(pile, { key: "ArrowRight" });
  expect(change).toHaveBeenLastCalledWith(1);
  const deep = [...pile.querySelectorAll<HTMLElement>("[data-deep]")];
  expect(deep.map((e) => e.dataset.deep)).toEqual(["2", "0", "1"]);
  // The one with the most above it has the lowest place.
  const z = deep.map((e) => Number(e.style.zIndex));
  expect(z[1]).toBeGreaterThan(z[2]!);
  expect(z[2]).toBeGreaterThan(z[0]!);
  expect(deep.filter((e) => !e.hasAttribute("inert"))).toHaveLength(1);
});

test("a button that is pressed faster than the leaves go still ends at the right page", () => {
  const host = document.createElement("div");
  const face = () => document.createElement("div");
  const turner = new PageTurner(0, {
    host,
    faces: () => ({ front: face(), back: face() }),
    show: () => undefined,
  });
  const never = () => false;
  turner.press(1, never);
  turner.press(1, never);
  turner.press(1, never);
  expect(turner.view).toBe(3);
  turner.press(-1, never);
  expect(turner.view).toBe(2);
  expect(host.childElementCount).toBe(0);
  turner.press(-1, never);
  turner.press(-1, never);
  expect(turner.view).toBe(0);
  expect(turner.moving).toBe(false);
  turner.riffle([1, 8, 9], never);
  turner.press(-1, never);
  expect(turner.view).toBe(8);
  turner.stop();
});
