import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { type Lane, moveIn, placeOf } from "@/registry/paradise/lib/dnd";
import { Bento, type BentoItem } from "@/registry/paradise/ui/bento";
import { rank } from "@/registry/paradise/ui/chart";
import { arrangeRows, type EditColumn, EditableTable } from "@/registry/paradise/ui/editable-table";
import { Kanban, type KanbanColumn } from "@/registry/paradise/ui/kanban";
import { SortableList } from "@/registry/paradise/ui/sortable-list";

afterEach(cleanup);

const LANES: Lane[] = [
  { id: "a", ids: ["1", "2", "3"] },
  { id: "b", ids: ["4"] },
  { id: "c", ids: [] },
];
const all = (l: readonly Lane[]) => l.flatMap((x) => x.ids).sort();

test("any number of moves, in any order, loses and doubles nothing", () => {
  let lanes: readonly Lane[] = LANES;
  let seed = 7;
  const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let i = 0; i < 2000; i++) {
    const id = ["1", "2", "3", "4", "gone"][next(5)] ?? "1";
    const lane = ["a", "b", "c", "nowhere"][next(4)] ?? "a";
    lanes = moveIn(lanes, id, { lane, index: next(9) - 2 });
    expect(all(lanes)).toEqual(["1", "2", "3", "4"]);
  }
});
test("a move that changes nothing gives the same lanes back", () => {
  expect(moveIn(LANES, "2", { lane: "a", index: 1 })).toBe(LANES);
  expect(moveIn(LANES, "gone", { lane: "a", index: 0 })).toBe(LANES);
  expect(moveIn(LANES, "1", { lane: "nowhere", index: 0 })).toBe(LANES);
  expect(placeOf(moveIn(LANES, "1", { lane: "c", index: 5 }), "1")).toEqual({
    lane: "c",
    index: 0,
  });
});

function List({ told, size }: { told?: (ids: string) => void; size?: number }) {
  const [items, setItems] = React.useState(["Cut", "Bevel", "Weld", "Test"]);
  return (
    <SortableList
      label="Steps"
      size={size}
      items={items}
      itemId={(s) => s}
      itemName={(s) => s}
      onItemsChange={(to) => {
        told?.(to.join());
        setItems(to);
      }}
    >
      {(s) => <span>{s}</span>}
    </SortableList>
  );
}
const lines = () =>
  within(screen.getByRole("list"))
    .getAllByRole("listitem")
    .map((l) => l.textContent);
const grip = (name: string) => screen.getByRole("button", { name: `Move ${name}` });
const said = () => document.querySelector("[aria-live=assertive]")?.textContent;

test("the keys pick up, move and drop, and say so; the focus goes along", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<List told={told} />);
  grip("Cut").focus();
  await user.keyboard(" ");
  expect(said()).toBe("Picked up Cut, position 1 of 4.");
  await user.keyboard("{ArrowDown}{ArrowDown}");
  expect(lines()).toEqual(["Bevel", "Weld", "Cut", "Test"]);
  expect(said()).toBe("Cut, position 3 of 4.");
  expect(told).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");
  expect(told).toHaveBeenCalledOnce();
  expect(told).toHaveBeenCalledWith("Bevel,Weld,Cut,Test");
  expect(said()).toBe("Dropped Cut, position 3 of 4.");
  expect(document.activeElement).toBe(grip("Cut"));
});
test("escape, tab and a press elsewhere put it back and tell nobody", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<List told={told} />);
  for (const leave of [
    () => user.keyboard("{Escape}"),
    () => user.tab(),
    () => user.click(document.body),
  ]) {
    grip("Bevel").focus();
    await user.keyboard("{Enter}{End}");
    expect(lines().at(-1)).toBe("Bevel");
    await leave();
    expect(lines()).toEqual(["Cut", "Bevel", "Weld", "Test"]);
  }
  expect(told).not.toHaveBeenCalled();
});
test("moves picked up one after another keep every line once", async () => {
  const user = userEvent.setup();
  render(<List />);
  for (const name of ["Cut", "Test", "Weld", "Bevel", "Cut"]) {
    grip(name).focus();
    await user.keyboard(" {Home}{ArrowDown}");
    // Picking up another one while this is held puts this one back.
    grip("Weld").focus();
    await user.keyboard(" {ArrowUp} ");
    expect([...lines()].sort()).toEqual(["Bevel", "Cut", "Test", "Weld"]);
  }
});
test("a line carried past the end of a page takes the page with it", async () => {
  const user = userEvent.setup();
  render(<List size={2} />);
  grip("Cut").focus();
  await user.keyboard(" {ArrowDown}{ArrowDown}");
  expect(lines()).toEqual(["Cut", "Test"]);
  expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
  expect(document.activeElement).toBe(grip("Cut"));
});

type Card = { id: string };
function Board({ told }: { told: (s: string) => void }) {
  const [columns, setColumns] = React.useState<KanbanColumn<Card>[]>([
    { id: "a", title: "Todo", cards: [{ id: "x" }, { id: "y" }] },
    { id: "b", title: "Full", limit: 1, cards: [{ id: "z" }] },
    { id: "c", title: "Done", cards: [] },
  ]);
  return (
    <Kanban
      label="Board"
      columns={columns}
      cardName={(c) => c.id}
      onColumnsChange={(to) => {
        told(to.map((c) => c.cards.map((k) => k.id).join("")).join("|"));
        setColumns(to);
      }}
    >
      {(c) => c.id}
    </Kanban>
  );
}
test("a card goes to another column past a full one, and keeps the focus", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<Board told={told} />);
  grip("x").focus();
  await user.keyboard(" {ArrowRight}");
  expect(said()).toBe("x, position 1 of 1 in Done.");
  expect(document.activeElement).toBe(grip("x"));
  await user.keyboard(" ");
  expect(told).toHaveBeenLastCalledWith("y|z|x");
  // Out of the full column and back again: its own column always takes it.
  grip("z").focus();
  await user.keyboard(" {ArrowLeft}{ArrowRight} ");
  expect(told).toHaveBeenCalledTimes(1);
});

test("tiles move with every arrow", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  const items: BentoItem[] = ["a", "b", "c"].map((id) => ({ id, name: id }));
  render(
    <Bento label="Tiles" items={items} onItemsChange={(to) => told(to.map((t) => t.id).join(""))}>
      {(t) => t.id}
    </Bento>,
  );
  grip("a").focus();
  await user.keyboard(" {ArrowRight}{ArrowDown} ");
  expect(told).toHaveBeenCalledWith("bca");
});

type Line = { id: string; zone: string; n: number };
const ROWS: Line[] = [
  { id: "a", zone: "yard", n: 1 },
  { id: "b", zone: "store", n: 2 },
  { id: "lost", zone: "elsewhere", n: 3 },
];
const COLUMNS: EditColumn<Line>[] = [
  { id: "id", head: "Item", value: (l) => l.id },
  {
    id: "n",
    head: "Count",
    type: "number",
    value: (l) => l.n,
    set: (l, v) => ({ ...l, n: Number(v) }),
  },
];
function Grid({ told }: { told: (s: string) => void }) {
  const [rows, setRows] = React.useState(ROWS);
  return (
    <EditableTable
      label="Counts"
      rows={rows}
      columns={COLUMNS}
      rowId={(l) => l.id}
      groups={[
        { id: "yard", title: "Yard" },
        { id: "store", title: "Store" },
      ]}
      groupOf={(l) => l.zone}
      setGroup={(l, zone) => ({ ...l, zone })}
      onRowsChange={(to) => {
        told(to.map((l) => `${l.id}:${l.zone}:${l.n}`).join());
        setRows(to);
      }}
    />
  );
}
test("a cell is kept with enter, left with escape, and a wrong number is not taken", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<Grid told={told} />);
  const cell = () => screen.getByRole("button", { name: /^Edit Count of a:/ });
  await user.click(cell());
  await user.keyboard("12{Escape}");
  expect(told).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(cell());
  await user.keyboard("{Enter}x{Enter}");
  expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  await user.tab();
  expect(told).not.toHaveBeenCalled();
  await user.click(cell());
  await user.keyboard("12{Enter}");
  expect(told).toHaveBeenCalledOnce();
  expect(told).toHaveBeenCalledWith("a:yard:12,b:store:2,lost:elsewhere:3");
});
test("a row goes down into the next group, and a row of no group is not lost", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<Grid told={told} />);
  grip("a").focus();
  await user.keyboard(" {ArrowDown} ");
  expect(told).toHaveBeenCalledWith("a:store:1,b:store:2,lost:elsewhere:3");
  expect(arrangeRows(ROWS, [{ id: "yard", ids: ["a", "gone"] }], (r) => r.id)).toEqual([ROWS[0]]);
});
test("the ranking is by size and adds the rest up at the end", () => {
  const items = [1, 9, 5, 7, 3].map((value) => ({ label: `n${value}`, value }));
  expect(rank(items, 2).map((i) => [i.label, i.value])).toEqual([
    ["n9", 9],
    ["n7", 7],
    ["Other", 9],
  ]);
  expect(rank(items, 4)).toHaveLength(5);
});
test("a list in a tile is dragged by itself, and does not take the tile with it", () => {
  const tiles = vi.fn();
  const rows = vi.fn();
  render(
    <Bento label="Tiles" items={[{ id: "t", name: "t" }]} onItemsChange={tiles}>
      {() => (
        <SortableList
          label="Inner"
          items={["a", "b"]}
          itemId={(s) => s}
          itemName={(s) => s}
          onItemsChange={rows}
        >
          {(s) => s}
        </SortableList>
      )}
    </Bento>,
  );
  fireEvent.pointerDown(grip("a"), { button: 0, pointerId: 1, pointerType: "mouse" });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 40, clientY: 40 });
  expect(document.querySelectorAll("[data-sort-ghost]")).toHaveLength(1);
  expect(said()).not.toContain("Picked up t,");
  fireEvent.pointerUp(window, { pointerId: 1 });
  expect(document.querySelectorAll("[data-sort-ghost]")).toHaveLength(0);
  expect(tiles).not.toHaveBeenCalled();
});
