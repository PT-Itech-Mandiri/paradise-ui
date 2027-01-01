import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";
import ChartDemo from "@/demos/chart";
import ChooserDemo from "@/demos/column-chooser";
import DataTableDemo from "@/demos/data-table";
import DescriptionDemo from "@/demos/description-list";
import EditableDemo from "@/demos/editable-table";
import FilterDemo from "@/demos/filter-bar";
import MeterDemo from "@/demos/meter";
import StatDemo from "@/demos/stat";
import TableDemo from "@/demos/table";
import TimelineDemo from "@/demos/timeline";
import TreeDemo from "@/demos/tree";
import { LineChartView, rank, smooth, Sparkline, ticks } from "@/registry/paradise/ui/chart";
import { ColumnChooser } from "@/registry/paradise/ui/column-chooser";
import { DataTable, sortRows } from "@/registry/paradise/ui/data-table";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import { arrangeRows, EditableTable } from "@/registry/paradise/ui/editable-table";
import { FilterBar, FilterChip, FilterClear } from "@/registry/paradise/ui/filter-bar";
import { Meter } from "@/registry/paradise/ui/meter";
import { Stat } from "@/registry/paradise/ui/stat";
import { onePiece, Table, TableBody, TableCell, TableRow } from "@/registry/paradise/ui/table";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { openLines, Tree } from "@/registry/paradise/ui/tree";
import { show } from "./look";

test("the examples of this group draw in a few looks", async () => {
  const all = [
    ChartDemo,
    ChooserDemo,
    DataTableDemo,
    DescriptionDemo,
    EditableDemo,
    FilterDemo,
    MeterDemo,
    StatDemo,
    TableDemo,
    TimelineDemo,
    TreeDemo,
  ];
  for (const Demo of all)
    for (const [style, mode, rtl] of [
      ["lobby", "light", false],
      ["pop", "dark", true],
      ["steel", "light", false],
    ] as const) {
      const r = await show(<Demo />, { style, mode }, rtl);
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
}, 180_000);

test("a table is named, and a short code stays in one piece", async () => {
  expect(onePiece("SO-1034")).toBe(true);
  expect(onePiece("Seamless pipe, 6 inch, schedule 40")).toBe(false);
  await show(
    <Table label="Goods">
      <TableBody>
        <TableRow>
          <TableCell>SO-1034</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  expect(screen.getAllByLabelText("Goods").length).toBeGreaterThan(0);
  expect(screen.getByText("SO-1034").props.numberOfLines).toBe(1);
});

type Row = { id: string; tons: number };
const ROWS: Row[] = [
  { id: "A-2", tons: 5 },
  { id: "A-10", tons: 1 },
  { id: "A-1", tons: 9 },
];
const COLUMNS = [
  { id: "id", head: "Order", cell: (r: Row) => r.id, sort: (r: Row) => r.id },
  { id: "tons", head: "Tons", cell: (r: Row) => r.tons, sort: (r: Row) => r.tons },
];
const order = () => screen.getAllByText(/^A-\d+$/).map((n) => String(n.props.children));

test("a data table sorts, turns the pages and chooses rows", async () => {
  expect(sortRows(ROWS, COLUMNS, { id: "id", down: false }).map((r) => r.id)).toEqual([
    "A-1",
    "A-2",
    "A-10",
  ]);
  const choose = jest.fn();
  await show(
    <DataTable
      label="Orders"
      rows={ROWS}
      columns={COLUMNS}
      rowId={(r) => r.id}
      size={2}
      selected={new Set()}
      onSelectedChange={choose}
    />,
  );
  expect(order()).toEqual(["A-2", "A-10"]);
  await fireEvent.press(screen.getByRole("button", { name: "Sort by Tons" }));
  expect(order()).toEqual(["A-10", "A-2"]);
  await fireEvent.press(screen.getByRole("button", { name: "Sort by Tons" }));
  expect(order()).toEqual(["A-1", "A-2"]);
  await fireEvent.press(screen.getByRole("button", { name: "Page 2" }));
  expect(order()).toEqual(["A-10"]);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Choose A-10" }));
  expect([...choose.mock.calls[0][0]]).toEqual(["A-10"]);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Choose all rows on this page" }));
  expect(choose).toHaveBeenCalledTimes(2);
});

test("a row of a data table opens and shows more", async () => {
  await show(
    <DataTable
      label="Orders"
      rows={ROWS}
      columns={COLUMNS}
      rowId={(r) => r.id}
      detail={(r) => (r.id === "A-2" ? "Call the driver" : null)}
    />,
  );
  expect(screen.queryByText("Call the driver")).toBeNull();
  const more = screen.getByRole("button", { name: "More of A-2" });
  expect(screen.queryByRole("button", { name: "More of A-10" })).toBeNull();
  await fireEvent.press(more);
  expect(screen.getByText("Call the driver")).toBeTruthy();
  expect(more).toBeExpanded();
});

test("a fact is read with its name, and an empty one says so", async () => {
  await show(
    <DescriptionList
      items={[
        { term: "Class", value: "150#" },
        { term: "Note", value: "" },
      ]}
    />,
  );
  expect(screen.getByLabelText("Class: 150#")).toBeTruthy();
  expect(screen.getByLabelText("Note: none")).toBeTruthy();
  expect(screen.getByText("–")).toBeTruthy();
});

test("a number says which way it went", async () => {
  await show(<Stat label="Late orders" value="6" change={-20} note="on last week" />);
  expect(screen.getByRole("header", { name: "Late orders" })).toBeTruthy();
  expect(screen.getByLabelText("down 20%")).toBeTruthy();
});

test("a timeline lists what happened", async () => {
  await show(
    <Timeline>
      <TimelineItem title="Packed" time="08:15">
        Two pallets
      </TimelineItem>
      <TimelineItem title="Confirmed" />
    </Timeline>,
  );
  expect(screen.getByText("Packed")).toBeTruthy();
  expect(screen.getByText("08:15")).toBeTruthy();
  expect(screen.getByText("Two pallets")).toBeTruthy();
});

test("a folder of a tree opens, closes and is chosen", async () => {
  const nodes = [{ id: "one", label: "Warehouse", children: [{ id: "a", label: "Rack A" }] }];
  expect(openLines(nodes, new Set(["one"])).map((l) => l.node.id)).toEqual(["one", "a"]);
  const select = jest.fn();
  await show(<Tree label="Places" nodes={nodes} onSelect={select} />);
  const folder = screen.getByRole("treeitem", { name: "Warehouse" });
  expect(folder).toBeCollapsed();
  expect(screen.queryByText("Rack A")).toBeNull();
  await fireEvent.press(folder);
  expect(select).toHaveBeenLastCalledWith(nodes[0]);
  expect(screen.getByText("Rack A")).toBeTruthy();
  await fireEvent(screen.getByRole("treeitem", { name: "Warehouse" }), "accessibilityAction", {
    nativeEvent: { actionName: "collapse" },
  });
  expect(screen.queryByText("Rack A")).toBeNull();
});

test("a meter tells how full it is", async () => {
  await show(<Meter label="Gaskets" value={500} max={2000} />);
  const meter = screen.getByLabelText("Gaskets");
  expect(meter.props["aria-valuenow"]).toBe(500);
  expect(screen.getByText("25%")).toBeTruthy();
});

test("charts: round marks, a line that does not overshoot, and what they say", async () => {
  expect(ticks(0, 61)).toEqual([0, 20, 40, 60, 80]);
  expect(ticks(0, 0)).toEqual([0, 1]);
  expect(ticks(-5, 5)).toEqual([-5, -2.5, 0, 2.5, 5]);
  expect(rank([{ label: "a", value: 1 }], 4)).toHaveLength(1);
  const curve = smooth([
    [0, 10],
    [10, 0],
    [20, 0],
    [30, 10],
  ]);
  const heights = curve.match(/-?[\d.]+/g)!.filter((_, i) => i % 2 === 1);
  expect(heights.every((y) => Number(y) >= 0 && Number(y) <= 10)).toBe(true);
  await show(
    <LineChartView
      label="Tons"
      data={[
        { day: "Mon", in: 42 },
        { day: "Tue", in: 35 },
      ]}
      x="day"
      series={[{ key: "in", label: "In" }]}
    />,
  );
  const plot = screen.getByRole("image", { name: "Tons. Mon: In 42. Tue: In 35" });
  expect(screen.queryByTestId("chart-tip")).toBeNull();
  await fireEvent(plot, "responderGrant", { nativeEvent: { locationX: 300 } });
  expect(screen.getByTestId("chart-tip")).toBeTruthy();
  await show(<Sparkline label="Rising" values={[1, 2]} />);
  expect(screen.getByRole("image", { name: "Rising" })).toBeTruthy();
});

test("a filter is taken away by its chip or all at once", async () => {
  const remove = jest.fn();
  const clear = jest.fn();
  await show(
    <FilterBar>
      <FilterChip name="Status" value="Open" onRemove={remove} />
      <FilterClear onPress={clear} />
    </FilterBar>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Remove filter Status: Open" }));
  await fireEvent.press(screen.getByRole("button", { name: "Clear all" }));
  expect(remove).toHaveBeenCalled();
  expect(clear).toHaveBeenCalled();
});

test("columns are ticked and moved, and the last one stays", async () => {
  const change = jest.fn();
  await show(
    <ColumnChooser
      columns={[
        { id: "a", label: "Owner" },
        { id: "b", label: "Notes", hidden: true },
      ]}
      onColumnsChange={change}
    />,
  );
  expect(screen.getByRole("checkbox", { name: "Owner" })).toBeDisabled();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Notes" }));
  expect(change.mock.lastCall[0][1].hidden).toBe(false);
  await act(async () => {
    await fireEvent(screen.getByRole("button", { name: "Move Owner" }), "accessibilityAction", {
      nativeEvent: { actionName: "down" },
    });
  });
  expect(change.mock.lastCall[0].map((c: { id: string }) => c.id)).toEqual(["b", "a"]);
});

type Line = { id: string; count: number; zone: string };
const LINES: Line[] = [
  { id: "p6", count: 42, zone: "yard" },
  { id: "f4", count: 260, zone: "store" },
];
function Counting({ seen }: { seen: (rows: Line[]) => void }) {
  const [rows, set] = React.useState(LINES);
  return (
    <>
      <EditableTable
        label="Count"
        rows={rows}
        onRowsChange={(next) => {
          set(next);
          seen(next);
        }}
        columns={[
          { id: "id", head: "Item", value: (l) => l.id },
          {
            id: "count",
            head: "Count",
            type: "number",
            value: (l) => l.count,
            set: (l, v) => ({ ...l, count: Number(v) }),
          },
        ]}
        rowId={(l) => l.id}
        groups={[
          { id: "yard", title: "Yard" },
          { id: "store", title: "Store" },
        ]}
        groupOf={(l) => l.zone}
        setGroup={(l, zone) => ({ ...l, zone })}
      />
      <Text>end</Text>
    </>
  );
}

test("a cell is changed where it stands, and a wrong number is not kept", async () => {
  const seen = jest.fn();
  await show(<Counting seen={seen} />);
  await fireEvent.press(screen.getByRole("button", { name: "Edit Count of p6: 42" }));
  await fireEvent.changeText(screen.getByLabelText("Count of p6"), "forty");
  await fireEvent(screen.getByLabelText("Count of p6"), "submitEditing");
  expect(screen.getByLabelText("Count of p6")).toBeTruthy();
  await fireEvent(screen.getByLabelText("Count of p6"), "blur");
  expect(seen).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Edit Count of p6: 42" }));
  await fireEvent.changeText(screen.getByLabelText("Count of p6"), "40");
  await fireEvent(screen.getByLabelText("Count of p6"), "submitEditing");
  expect(seen).toHaveBeenCalledTimes(1);
  expect(seen.mock.lastCall[0][0].count).toBe(40);
});

test("a row moves into the next group, and none is lost", async () => {
  expect(arrangeRows(LINES, [{ id: "store", ids: ["f4", "p6"] }], (l) => l.id)).toHaveLength(2);
  const seen = jest.fn();
  await show(<Counting seen={seen} />);
  await fireEvent(screen.getByRole("button", { name: "Move p6" }), "accessibilityAction", {
    nativeEvent: { actionName: "down" },
  });
  expect(seen).toHaveBeenCalledTimes(1);
  expect(seen.mock.lastCall[0]).toEqual([
    { id: "p6", count: 42, zone: "store" },
    { id: "f4", count: 260, zone: "store" },
  ]);
  expect(screen.getByText("No rows")).toBeTruthy();
});
