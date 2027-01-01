/** Invented work of an invented week, for the board, the tiles and the counts. */
import type { BentoItem } from "@/registry/paradise/ui/bento";
import type { EditColumn } from "@/registry/paradise/ui/editable-table";
import type { KanbanColumn } from "@/registry/paradise/ui/kanban";

export const TILES: BentoItem[] = [
  { id: "goods", name: "Tons by goods", cols: 2 },
  { id: "counts", name: "Counts to check", cols: 2 },
];
type Job = { id: string; customer: string };
export const BOARD: KanbanColumn<Job>[] = [
  {
    id: "pick",
    title: "To pick",
    cards: [
      { id: "SO-1053", customer: "Acme Refinery" },
      { id: "SO-1054", customer: "Contoso Water" },
    ],
  },
  {
    id: "pack",
    title: "Packing",
    limit: 3,
    cards: [{ id: "SO-1048", customer: "Fabrikam Power" }],
  },
  { id: "road", title: "On the road", cards: [{ id: "SO-1051", customer: "Tailspin Foods" }] },
];
type Count = { id: string; item: string; count: number };
export const COUNTS: Count[] = [
  { id: "p6", item: "Pipe 6 in", count: 42 },
  { id: "f4", item: "Flange 4 in", count: 260 },
  { id: "v8", item: "Valve 8 in", count: 14 },
];
export const COUNT_COLUMNS: EditColumn<Count>[] = [
  { id: "item", head: "Item", value: (c) => c.item },
  {
    id: "count",
    head: "Count",
    type: "number",
    align: "end",
    value: (c) => c.count,
    set: (c, v) => ({ ...c, count: Number(v) }),
  },
];
