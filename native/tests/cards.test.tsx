import { act, fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Text, View } from "react-native";
import CardFanDemo from "@/demos/card-fan";
import CardInspectorDemo from "@/demos/card-inspector";
import CardStackDemo from "@/demos/card-stack";
import FlipBookDemo from "@/demos/flip-book";
import MedalRevealDemo from "@/demos/medal-reveal";
import PackOpeningDemo from "@/demos/pack-opening";
import SwipeDeckDemo from "@/demos/swipe-deck";
import TiltCardDemo from "@/demos/tilt-card";
import { CardFan, fan, fanAt } from "@/registry/paradise/ui/card-fan";
import { CardInspector, settle, sideAt } from "@/registry/paradise/ui/card-inspector";
import { CardStack, depthOf, wayRound } from "@/registry/paradise/ui/card-stack";
import { BookPage, FlipBook, layout, wayTo } from "@/registry/paradise/ui/flip-book";
import { MedalReveal, swing } from "@/registry/paradise/ui/medal-reveal";
import { curl, flow, PackOpening, spread } from "@/registry/paradise/ui/pack-opening";
import { SwipeDeck, thrown } from "@/registry/paradise/ui/swipe-deck";
import { TiltCard, TiltLayer } from "@/registry/paradise/ui/tilt-card";
import { show } from "./look";

const DEMOS = [
  CardFanDemo,
  CardInspectorDemo,
  CardStackDemo,
  SwipeDeckDemo,
  TiltCardDemo,
  MedalRevealDemo,
  PackOpeningDemo,
  FlipBookDemo,
];
const wait = (ms = 2000) => act(() => jest.advanceTimersByTimeAsync(ms));
const action = (node: Parameters<typeof fireEvent>[0], actionName: string) =>
  fireEvent(node, "accessibilityAction", { nativeEvent: { actionName } });
const CARDS = ["One", "Two", "Three"].map((name) => ({
  id: name,
  name,
  face: <Text>{name} face</Text>,
}));

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("the examples draw in a few looks", async () => {
  for (const Demo of DEMOS)
    for (const [style, mode, rtl] of [
      ["lobby", "light", false],
      ["steel", "dark", true],
      ["pop", "light", false],
    ] as const) {
      const r = await show(<Demo />, { style, mode }, rtl);
      await wait(200);
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
}, 120_000);

test("the sums behind the cards", () => {
  expect(fan(3, 360, { w: 100, h: 140 })[1]).toMatchObject({ x: 0, turn: 0 });
  expect(fanAt(3, 360, { w: 100, h: 140 }, 500)).toBeNull();
  expect([depthOf(0, 1, 3), wayRound(0, 2, 3)]).toEqual([2, -1]);
  expect([thrown(200, 0, 200), thrown(-10, 0, 200), thrown(200, -2000, 200)]).toEqual([
    "right",
    null,
    null,
  ]);
  expect([sideAt(180), settle(100, 0), settle(10, 2000)]).toEqual([1, 180, 540]);
  expect(flow({ phase: "cards", at: 1, up: true }, "next", 2).phase).toBe("end");
  expect(spread(5, 340, 460, { w: 160, h: 224 })).toHaveLength(5);
  expect(curl(0).every((a) => a === 0)).toBe(true);
  expect(wayTo(0, 5)).toEqual([1, 4, 5]);
  expect(layout(6, true, true).last).toBe(5);
  expect(swing({ a: 0, av: 0, b: 0, bv: 0, y: -1, yv: 0 }, 0.1).y).toBeGreaterThan(-1);
});

test("a card of the hand is chosen and laid back", async () => {
  const chose = jest.fn();
  await show(<CardFan label="Hand" cards={CARDS} onValueChange={chose} />);
  await wait();
  await action(screen.getByRole("button", { name: "Two" }), "activate");
  expect(chose).toHaveBeenLastCalledWith("Two");
  expect(screen.getByRole("button", { name: "Two" })).toBeSelected();
  await action(screen.getByRole("button", { name: "Two" }), "activate");
  expect(chose).toHaveBeenLastCalledWith(null);
});

test("the pile goes on and back", async () => {
  const to = jest.fn();
  await show(<CardStack label="Pile" cards={CARDS} onIndexChange={to} />);
  await fireEvent.press(screen.getByRole("button", { name: "Next card" }));
  await wait();
  expect(to).toHaveBeenLastCalledWith(1);
  expect(screen.getByText("2 of 3")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Card before" }));
  await fireEvent.press(screen.getByRole("button", { name: "Card before" }));
  await wait();
  expect(screen.getByText("3 of 3")).toBeTruthy();
});

test("a deck is decided, undone and ended", async () => {
  const decided = jest.fn();
  await show(<SwipeDeck label="Deck" cards={CARDS.slice(0, 2)} onDecide={decided} />);
  await fireEvent.press(screen.getByRole("button", { name: "Keep" }));
  expect(decided).toHaveBeenLastCalledWith({ id: "One", side: "right" });
  await fireEvent.press(screen.getByRole("button", { name: "Take the last one back" }));
  expect(screen.getByText(/One is back/)).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Pass" }));
  await fireEvent.press(screen.getByRole("button", { name: "Pass" }));
  await wait();
  expect(screen.getAllByText(/All decided/).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: "Keep" })).toBeDisabled();
});

test("a card is picked up, turned and put back", async () => {
  const open = jest.fn();
  await show(
    <CardInspector
      name="Whale"
      front={<Text>front</Text>}
      back={<Text>back</Text>}
      onOpenChange={open}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Look at Whale" }));
  expect(open).toHaveBeenLastCalledWith(true);
  expect(screen.getByLabelText("Whale, its front")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Turn it over" }));
  expect(screen.getByLabelText("Whale, its back")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Put it back" }));
  await wait();
  expect(open).toHaveBeenLastCalledWith(false);
  expect(screen.queryByRole("button", { name: "Put it back" })).toBeNull();
});

test("a tilt card shows its layers", async () => {
  await show(
    <TiltCard foil>
      <TiltLayer>
        <Text>on it</Text>
      </TiltLayer>
    </TiltCard>,
  );
  expect(screen.getByText("on it")).toBeTruthy();
});

test("with less movement the medal simply hangs there", async () => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  const land = jest.fn();
  const rest = jest.fn();
  await show(<MedalReveal name="Hundred days" onLand={land} onRest={rest} />);
  await wait();
  expect(land).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Hundred days")).toBeTruthy();
});

test("a pack is opened, each card turned, and all laid out", async () => {
  const end = jest.fn();
  const reveal = jest.fn();
  const pack = {
    id: "p",
    label: "Sea",
    front: <View />,
    cards: [
      { id: "a", name: "Crab", rarity: "common", face: <View /> },
      { id: "b", name: "Comet", rarity: "legendary", face: <View />, mark: "New" },
    ],
  };
  await show(<PackOpening packs={[pack]} back={<View />} onEnd={end} onReveal={reveal} />);
  await fireEvent.press(screen.getByRole("button", { name: "Tear it open" }));
  await wait();
  expect(screen.getByText("Card 1 of 2, face down")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Turn it over" }));
  expect(screen.getByText("Card 1 of 2: Crab, Common")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Next card" }));
  await fireEvent.press(screen.getByRole("button", { name: "Turn it over" }));
  await wait();
  expect(reveal).toHaveBeenCalledTimes(2);
  await fireEvent.press(screen.getByRole("button", { name: "See them all" }));
  await wait();
  expect(end).toHaveBeenCalled();
  expect(screen.getByLabelText("Comet, Legendary, New")).toBeTruthy();
});

test("a book turns page by page, and quick presses all count", async () => {
  const page = jest.fn();
  await show(
    <FlipBook label="Book" cover={<Text>Cover</Text>} onPageChange={page}>
      {[1, 2, 3].map((n) => (
        <BookPage key={n} title={`Part ${n}`} />
      ))}
    </FlipBook>,
  );
  expect(screen.getByText("Front cover")).toBeTruthy();
  const on = screen.getByRole("button", { name: "Page on" });
  await fireEvent.press(on);
  await fireEvent.press(on);
  expect(page).toHaveBeenLastCalledWith(2);
  expect(screen.getByText("Page 2 of 3")).toBeTruthy();
  await wait();
  expect(screen.getByText("Part 2")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Page back" }));
  await wait();
  expect(screen.getByText("Page 1 of 3")).toBeTruthy();
});
