import { act, fireEvent, screen } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import { Text, View } from "react-native";
import Bento from "@/demos/bento";
import Carousel from "@/demos/carousel";
import Bubble from "@/demos/chat-bubble";
import Composer from "@/demos/chat-composer";
import Comment from "@/demos/comment";
import Gallery from "@/demos/gallery";
import Compare from "@/demos/image-compare";
import KanbanDemo from "@/demos/kanban";
import Lightbox from "@/demos/lightbox";
import Notifications from "@/demos/notification-list";
import ReactionsDemo from "@/demos/reactions";
import Sortable from "@/demos/sortable-list";
import { placeTiles } from "@/registry/paradise/ui/bento";
import { ChatBubble } from "@/registry/paradise/ui/chat-bubble";
import { ChatComposer } from "@/registry/paradise/ui/chat-composer";
import { ImageCompare } from "@/registry/paradise/ui/image-compare";
import { Kanban } from "@/registry/paradise/ui/kanban";
import { byDay, dayName } from "@/registry/paradise/ui/notification-list";
import { toggleReaction } from "@/registry/paradise/ui/reactions";
import { SortableList } from "@/registry/paradise/ui/sortable-list";
import { show } from "./look";

const DEMOS = {
  Bento,
  Carousel,
  Bubble,
  Composer,
  Comment,
  Gallery,
  Compare,
  KanbanDemo,
  Lightbox,
  Notifications,
  ReactionsDemo,
  Sortable,
};
/** Gives every box that asks a width, as a phone would. */
const layout = async (width = 360) => {
  for (const node of screen.root!.queryAll((n) => Boolean(n.props.onLayout)))
    await fireEvent(node, "layout", {
      nativeEvent: { layout: { width, height: 200, x: 0, y: 0 } },
    });
};
const action = (name: string, actionName: string) =>
  fireEvent(screen.getByRole("button", { name }), "accessibilityAction", {
    nativeEvent: { actionName },
  });

test("every example draws in a few looks", async () => {
  for (const [, Demo] of Object.entries(DEMOS))
    for (const look of [
      { style: "lobby", mode: "light" },
      { style: "pop", mode: "dark" },
      { style: "console", mode: "light" },
    ] as const) {
      const r = await show(<Demo />, look, look.mode === "dark");
      await layout();
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
}, 120_000);

test("the carousel goes on by its buttons and numbers, and loops", async () => {
  await show(<Carousel />);
  await layout();
  expect(screen.getByRole("button", { name: "Slide 1" })).toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("button", { name: "Slide 2" })).toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Show blue hills in the morning" }));
  expect(screen.getByRole("button", { name: "Slide 4" })).toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("button", { name: "Slide 1" })).toBeSelected();
  expect(screen.getByRole("button", { name: "Stop the slides" })).toBeTruthy();
});

test("the gallery comes in pages and opens a picture large", async () => {
  await show(<Gallery />);
  await layout();
  expect(screen.getByRole("button", { name: "Open drawing 1" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Open drawing 9" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  await fireEvent.press(screen.getByRole("button", { name: "Open drawing 9" }));
  expect(screen.getByText("9 of 14")).toBeTruthy();
});

test("the lightbox goes round, zooms and closes", async () => {
  await show(<Lightbox />);
  await fireEvent.press(screen.getByRole("button", { name: "Open the last one" }));
  expect(screen.getByText("3 of 3")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("1 of 3")).toBeTruthy();
  expect(screen.getByText("Double tap or pinch to zoom.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Zoom out" })).toBeDisabled();
  await fireEvent.press(screen.getByRole("button", { name: "Zoom in" }));
  expect(screen.getByRole("button", { name: "Zoom out" })).toBeEnabled();
  await fireEvent.press(screen.getByRole("button", { name: "Close" }));
});

test("image compare moves by a screen reader and stops at the ends", async () => {
  const change = jest.fn();
  await show(
    <ImageCompare
      before={{ src: "data:image/svg+xml,<svg/>", alt: "day" }}
      after={{ src: "data:image/svg+xml,<svg/>", alt: "night" }}
      defaultValue={95}
      onValueChange={change}
    />,
  );
  const handle = screen.getByRole("adjustable", { name: "Compare the two pictures" });
  const add = (actionName: string) =>
    fireEvent(handle, "accessibilityAction", { nativeEvent: { actionName } });
  await add("increment");
  expect(change).toHaveBeenLastCalledWith(100);
  await add("increment");
  expect(change).toHaveBeenCalledTimes(1);
  await add("decrement");
  expect(change).toHaveBeenLastCalledWith(90);
});

test("a chat bubble says who, when and whether it was read", async () => {
  await show(
    <ChatBubble name="Planner" time="10:02" state="read" mine>
      On its way
    </ChatBubble>,
  );
  expect(screen.getByText("On its way")).toBeTruthy();
  expect(screen.getByLabelText("10:02, read")).toBeTruthy();
});

test("the composer sends what was written, keeps it when that fails and adds files", async () => {
  const send = jest.fn(() => Promise.reject(new Error("no")));
  (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValueOnce({
    canceled: false,
    assets: [{ name: "report.pdf", uri: "file:///report.pdf", size: 2000 }],
  });
  await show(<ChatComposer onSend={send} />);
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  await fireEvent.changeText(screen.getByPlaceholderText("Write a message"), "  Ready  ");
  await act(async () => {
    await fireEvent.press(screen.getByRole("button", { name: "Attach files" }));
  });
  await act(async () => {
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
  });
  expect(send).toHaveBeenCalledWith({
    text: "Ready",
    files: [expect.objectContaining({ name: "report.pdf" })],
  });
  expect(screen.getByText("Not sent. Try again.")).toBeTruthy();
  expect(screen.getByPlaceholderText("Write a message").props.value).toBe("  Ready  ");
  expect(screen.getByRole("button", { name: "Remove report.pdf" })).toBeTruthy();
});

test("a comment is named after its writer, with the reply inside", async () => {
  await show(<Comment />);
  expect(screen.getByLabelText("Comment by Purchasing")).toBeTruthy();
  expect(screen.getByLabelText("Comment by Sales")).toBeTruthy();
});

test("a reaction of yours is taken back, and the last one leaves", async () => {
  expect(toggleReaction([{ emoji: "a", count: 1, mine: true }], "a")).toEqual([]);
  await show(<ReactionsDemo />);
  const mine = screen.getByRole("button", { name: "Thumbs up, 4" });
  expect(mine).toBeSelected();
  await fireEvent.press(mine);
  expect(screen.getByRole("button", { name: "Thumbs up, 3" })).not.toBeSelected();
  expect(screen.getByRole("button", { name: "Add reaction" })).toBeTruthy();
});

test("notices are marked one by one or all at once, by day and page", async () => {
  const now = new Date(2026, 11, 30, 12);
  expect(dayName(new Date(2026, 11, 29, 23), now)).toBe("Yesterday");
  expect(dayName(new Date(2025, 0, 5), now)).toBe("5 January 2025");
  expect(byDay([{ id: "1", title: "x", at: new Date("no") }])[0]?.[0]).toBe(0);
  await show(<Notifications />);
  expect(screen.getByText("3 unread")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Mark A file is ready as read" }));
  expect(screen.getByText("2 unread")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Mark all as read" }));
  expect(screen.getByText("All read")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Page 3" })).toBeTruthy();
});

test("a sortable line moves by a screen reader, and not when disabled", async () => {
  const change = jest.fn();
  const list = (disabled: boolean) => (
    <SortableList
      label="Steps"
      items={["cut", "weld", "pack"]}
      itemId={(s) => s}
      itemName={(s) => s}
      onItemsChange={change}
      disabled={disabled}
    >
      {(s) => <Text>{s}</Text>}
    </SortableList>
  );
  const r = await show(list(false));
  await action("Move cut", "down");
  expect(change).toHaveBeenLastCalledWith(["weld", "cut", "pack"], {
    id: "cut",
    from: { lane: "list", index: 0 },
    to: { lane: "list", index: 1 },
  });
  await action("Move cut", "up");
  expect(change).toHaveBeenCalledTimes(1);
  // Picked up, moved and put down.
  await action("Move pack", "activate");
  await action("Move pack", "up");
  expect(screen.getByText("pack, position 2 of 3.")).toBeTruthy();
  await action("Move pack", "activate");
  expect(change.mock.lastCall![0]).toEqual(["cut", "pack", "weld"]);
  await r.unmount();
  await show(list(true));
  await action("Move cut", "down");
  expect(change).toHaveBeenCalledTimes(2);
});

test("a card changes its column, and a full column takes no more", async () => {
  const change = jest.fn();
  const card = (id: string) => ({ id });
  await show(
    <Kanban
      label="Board"
      columns={[
        { id: "a", title: "A", cards: [card("one")] },
        { id: "b", title: "Full", limit: 1, cards: [card("two")] },
        { id: "c", title: "C", cards: [] },
      ]}
      onColumnsChange={change}
      cardName={(c) => c.id}
    >
      {(c) => <View accessibilityLabel={c.id} />}
    </Kanban>,
  );
  await action("Move one", "right");
  const [columns, move] = change.mock.lastCall!;
  expect(columns.map((c: { cards: unknown[] }) => c.cards.length)).toEqual([0, 1, 1]);
  expect(move.to).toEqual({ lane: "c", index: 0 });
  expect(screen.getByLabelText("1 of 1 cards, full")).toBeTruthy();
});

test("bento tiles fill the row and go on below, and a tile moves", async () => {
  const tiles = [
    { id: "a", name: "a", cols: 2 as const },
    { id: "b", name: "b" },
    { id: "c", name: "c", rows: 2 as const },
    { id: "d", name: "d", cols: 4 as const },
  ];
  expect(placeTiles(tiles, 4).map((p) => [p.row, p.col, p.wide])).toEqual([
    [0, 0, 2],
    [0, 2, 1],
    [0, 3, 1],
    [2, 0, 4],
  ]);
  expect(placeTiles(tiles, 1).map((p) => p.row)).toEqual([0, 1, 2, 4]);
  await show(<Bento />);
  await layout();
  await action("Move Tons sold", "down");
  await layout();
  const names = screen
    .getAllByRole("button", { name: /^Move / })
    .map((n) => n.props.accessibilityLabel);
  expect(names.slice(0, 2)).toEqual(["Move Open orders", "Move Tons sold"]);
});
