import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { initials } from "@/registry/paradise/ui/avatar";
import { Button } from "@/registry/paradise/ui/button";
import { type Column, DataTable, sortRows } from "@/registry/paradise/ui/data-table";
import { FileUpload, sortFiles } from "@/registry/paradise/ui/file-upload";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { pageList, Pagination } from "@/registry/paradise/ui/pagination";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tag } from "@/registry/paradise/ui/tag";
import { Tree } from "@/registry/paradise/ui/tree";

afterEach(cleanup);

test("the pages always fill seven places and hold the current one", () => {
  for (let pages = 8; pages < 40; pages++)
    for (let p = 1; p <= pages; p++) {
      const list = pageList(p, pages);
      expect(list).toHaveLength(7);
      expect(list).toContain(p);
      expect(list[0]).toBe(1);
      expect(list.at(-1)).toBe(pages);
    }
  expect(pageList(2, 3)).toEqual([1, 2, 3]);
});

type Row = { id: string; n: number };
const ROWS: Row[] = [3, 1, 10, 2, 7, 5, 9].map((n) => ({ id: `SO-${n}`, n }));
const COLUMNS: Column<Row>[] = [
  { id: "id", head: "Order", cell: (r) => r.id, sort: (r) => r.id },
  { id: "n", head: "Tons", cell: (r) => r.n, sort: (r) => r.n },
];
test("sorts words with numbers in them as people do, and leaves the rows it got", () => {
  const before = [...ROWS];
  expect(sortRows(ROWS, COLUMNS, { id: "id", down: false }).map((r) => r.n)).toEqual([
    1, 2, 3, 5, 7, 9, 10,
  ]);
  expect(sortRows(ROWS, COLUMNS, { id: "n", down: true })[0]?.n).toBe(10);
  expect(ROWS).toEqual(before);
});
test("the table sorts, turns pages and chooses only what is in sight", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <DataTable
      label="Orders"
      rows={ROWS}
      columns={COLUMNS}
      rowId={(r) => r.id}
      size={3}
      selected={new Set()}
      onSelectedChange={change}
    />,
  );
  const body = () =>
    within(screen.getByRole("table"))
      .getAllByRole("row")
      .slice(1)
      .map((r) => within(r).getAllByRole("cell")[1]?.textContent);
  expect(body()).toEqual(["SO-3", "SO-1", "SO-10"]);
  await user.click(screen.getByRole("button", { name: "Tons" }));
  expect(body()).toEqual(["SO-1", "SO-2", "SO-3"]);
  expect(screen.getByRole("columnheader", { name: "Tons" }).getAttribute("aria-sort")).toBe(
    "ascending",
  );
  await user.click(screen.getByRole("button", { name: "Page 3" }));
  expect(body()).toEqual(["SO-10"]);
  await user.click(screen.getByRole("checkbox", { name: "Choose all rows on this page" }));
  expect([...((change.mock.calls[0]?.[0] ?? []) as Set<string>)]).toEqual(["SO-10"]);
  // Sorting again starts from the first page.
  await user.click(screen.getByRole("button", { name: "Tons" }));
  expect(body()[0]).toBe("SO-10");
});
test("another set of rows starts at page one", async () => {
  const user = userEvent.setup();
  const table = (rows: Row[]) => (
    <DataTable label="Orders" rows={rows} columns={COLUMNS} rowId={(r) => r.id} size={3} />
  );
  const { rerender } = render(table(ROWS));
  await user.click(screen.getByRole("button", { name: "Page 3" }));
  rerender(table(ROWS.slice(0, 4)));
  expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");
});
test("a button that works keeps its name and does nothing twice", async () => {
  const press = vi.fn();
  render(
    <Button loading onClick={press}>
      Send
    </Button>,
  );
  const b = screen.getByRole("button", { name: /Send/ });
  expect(b.getAttribute("aria-busy")).toBe("true");
  await userEvent.click(b);
  expect(press).not.toHaveBeenCalled();
});
test("the tree goes with the keys", async () => {
  const user = userEvent.setup();
  render(
    <Tree
      label="Places"
      nodes={[
        { id: "a", label: "Alpha", children: [{ id: "a1", label: "Beam" }] },
        { id: "b", label: "Beta" },
      ]}
    />,
  );
  await user.tab();
  const now = () => document.activeElement?.textContent;
  expect(now()).toBe("Alpha");
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(now()).toBe("Beam");
  await user.keyboard("b");
  expect(now()).toBe("Beta");
  await user.keyboard("{Home}{ArrowLeft}");
  expect(screen.queryByText("Beam")).toBeNull();
  expect(screen.getAllByRole("treeitem").filter((t) => t.tabIndex === 0)).toHaveLength(1);
});
test("one of the segments is chosen with the arrows", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <SegmentedControl
      label="By"
      value="a"
      onValueChange={change}
      options={[
        { value: "a", label: "Day" },
        { value: "b", label: "Week" },
      ]}
    />,
  );
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(change).toHaveBeenCalledWith("b");
});
const file = (name: string, type: string, size = 10) => {
  const f = new File(["x"], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
};
test("files are refused by kind and by size, with a reason", () => {
  const { good, refused } = sortFiles(
    [
      file("A.PDF", ""),
      file("b.png", "image/png"),
      file("c.exe", "application/x"),
      file("d.pdf", "", 9e6),
    ],
    ".pdf,image/*",
    5e6,
  );
  expect(good.map((f) => f.name)).toEqual(["A.PDF", "b.png"]);
  expect(refused.map((r) => r.why)).toEqual(["Only .pdf,image/*", "Larger than 5.0 MB"]);
});
test("a dropped file arrives", () => {
  const got = vi.fn();
  render(<FileUpload onFiles={got} />);
  const box = screen.getByText(/Drop files here/).closest("label");
  if (!box) throw new Error("no box");
  fireEvent.drop(box, { dataTransfer: { files: [file("a.pdf", "application/pdf")] } });
  expect(got).toHaveBeenCalledOnce();
});
test("the cross of a tag says what it takes away", async () => {
  const gone = vi.fn();
  render(<Tag onRemove={gone}>Late</Tag>);
  await userEvent.click(screen.getByRole("button", { name: "Remove Late" }));
  expect(gone).toHaveBeenCalledOnce();
});
test("a row of a list is a button, a link, or the label of its switch", async () => {
  const user = userEvent.setup();
  const go = vi.fn();
  const flip = vi.fn();
  render(
    <List aria-label="Orders">
      <ListRow title="SO-1" text="Acme" onClick={go} />
      <ListRow title="SO-2" render={<a href="#/so-2" />} />
      <ListRow title="Late orders" text="At eight" control={<Switch onCheckedChange={flip} />} />
      <ListRow title="Goods" trailing="12 t" />
    </List>,
  );
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  await user.click(screen.getByRole("button", { name: /SO-1/ }));
  expect(go).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: /SO-2/ }).getAttribute("href")).toBe("#/so-2");
  await user.click(screen.getByText("Late orders"));
  expect(flip).toHaveBeenCalledOnce();
  expect(screen.getByRole("switch", { name: "Late orders" })).toBeTruthy();
});
test("the letters of a face are whole ones", () => {
  expect(
    ["Aleksandra Wiśniewska-Kowalczyk", "🚚 Truck seven", "Jo", "ท่อเหล็ก", "Élodie", "🚚", ""].map(
      initials,
    ),
  ).toEqual(["AW", "TS", "J", "ท่", "É", "?", "?"]);
});
test("one row is a row", () => {
  const { rerender } = render(
    <Pagination page={1} total={1} size={10} onPageChange={() => undefined} />,
  );
  const says = () => screen.getByText(/row/).textContent;
  expect(says()).toBe("1–1 of 1 row");
  rerender(<Pagination page={1} total={0} size={10} onPageChange={() => undefined} />);
  expect(says()).toBe("No rows");
  rerender(<Pagination page={2} total={1204} size={10} onPageChange={() => undefined} />);
  expect(says()).toBe("11–20 of 1,204 rows");
});
