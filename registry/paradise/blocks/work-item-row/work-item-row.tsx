"use client";
import {
  IconAlertTriangle,
  IconCalendar,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconCircleDot,
  IconClock,
  IconFlagFilled,
  IconMessageCircle,
  IconPlus,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { Presence, Turn } from "@/registry/paradise/lib/motion";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Tag } from "@/registry/paradise/ui/tag";
import { toast } from "@/registry/paradise/ui/toast";

export type WorkState = "backlog" | "progress" | "review" | "done";
export type WorkPriority = "urgent" | "high" | "medium" | "low";

export type WorkItem = {
  id: string;
  title: string;
  state: WorkState;
  priority: WorkPriority;
  labels: string[];
  assignee: string;
  due: string;
  comments: number;
};

const STATE_META: Record<WorkState, { label: string; icon: React.ReactNode; tone: string }> = {
  backlog: {
    label: "Backlog",
    icon: <IconCircleDashed className="size-4" />,
    tone: "text-muted-foreground",
  },
  progress: {
    label: "In progress",
    icon: <IconCircleDot className="size-4" />,
    tone: "text-warning",
  },
  review: {
    label: "In review",
    icon: <IconClock className="size-4" />,
    tone: "text-info",
  },
  done: {
    label: "Done",
    icon: <IconCircleCheckFilled className="size-4" />,
    tone: "text-success",
  },
};

const PRIORITY_META: Record<
  WorkPriority,
  { label: string; variant: "destructive" | "warning" | "info" | "neutral" }
> = {
  urgent: { label: "Urgent", variant: "destructive" },
  high: { label: "High", variant: "warning" },
  medium: { label: "Medium", variant: "info" },
  low: { label: "Low", variant: "neutral" },
};

const SAMPLE_ITEMS: WorkItem[] = [
  {
    id: "SP-412",
    title: "Verify mill test certificate batch 26B before loading bay 3",
    state: "progress",
    priority: "urgent",
    labels: ["Quality", "Yard"],
    assignee: "Rina Hartono",
    due: "Today",
    comments: 4,
  },
  {
    id: "SP-415",
    title: "Update 12 in S80 seamless pipe weight table on quotation form",
    state: "review",
    priority: "high",
    labels: ["Catalogue", "Pricing"],
    assignee: "Budi Santoso",
    due: "Tomorrow",
    comments: 2,
  },
  {
    id: "SP-419",
    title: "Schedule crane inspection for rack row B and west gate",
    state: "backlog",
    priority: "medium",
    labels: ["Safety"],
    assignee: "Dian Kusuma",
    due: "18 Jan",
    comments: 1,
  },
  {
    id: "SP-407",
    title: "Confirm flange gasket kit count for Port Example delivery",
    state: "done",
    priority: "low",
    labels: ["Dispatch"],
    assignee: "Adi Pratama",
    due: "14 Jan",
    comments: 3,
  },
];

const NEXT_STATE: Record<WorkState, WorkState> = {
  backlog: "progress",
  progress: "review",
  review: "done",
  done: "backlog",
};

/** One work item row as shown in Paradise Space. */
export function WorkItemRow({
  item,
  selected = false,
  onSelect,
  onCycleState,
}: {
  item: WorkItem;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
  onCycleState?: () => void;
}) {
  const st = STATE_META[item.state];
  const pr = PRIORITY_META[item.priority];
  return (
    <div
      data-slot="work-item-row"
      data-selected={selected || undefined}
      className={cn(
        "group flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 text-(length:--fs-control) transition-colors duration-(--m-fast) hover:bg-accent/60 data-selected:bg-accent",
      )}
    >
      <Checkbox
        checked={selected}
        onCheckedChange={(v) => onSelect?.(v)}
        aria-label={`Select ${item.id}`}
      />
      <button
        type="button"
        onClick={onCycleState}
        aria-label={`${item.id} status: ${st.label}. Activate to advance`}
        className={cn(
          "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-(--r-item) outline-ring transition-[scale,color,background-color] duration-(--m-fast) hover:bg-muted focus-visible:outline-2 active:scale-90 pointer-coarse:size-11",
          st.tone,
        )}
      >
        <Turn on={item.state} way="pop" className="flex">
          {st.icon}
        </Turn>
      </button>
      <span className="shrink-0 font-mono text-xs font-semibold text-muted-foreground tabular-nums">
        {item.id}
      </span>
      <span
        className={cn(
          "min-w-44 flex-1 font-medium text-foreground transition-colors duration-(--m-fast) wrap-anywhere",
          item.state === "done" && "text-muted-foreground line-through",
        )}
      >
        {item.title}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {item.labels.map((label) => (
          <Tag key={label}>{label}</Tag>
        ))}
        <Badge variant={pr.variant} className="gap-1">
          {item.priority === "urgent" ? (
            <IconAlertTriangle className="size-3" />
          ) : (
            <IconFlagFilled className="size-3" />
          )}
          {pr.label}
        </Badge>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
          <IconMessageCircle className="size-3.5" aria-hidden />
          {item.comments}
        </span>
        <span className="inline-flex min-w-18 items-center gap-1 text-xs text-muted-foreground">
          <IconCalendar className="size-3.5" aria-hidden />
          {item.due}
        </span>
        <Avatar name={item.assignee} size="sm" />
      </div>
    </div>
  );
}

/** Ready-made Space work item list block with filter tabs, selection and quick status cycling. */
export function WorkItemList({ items: initial = SAMPLE_ITEMS }: { items?: WorkItem[] }) {
  const [items, setItems] = React.useState(initial);
  const [filter, setFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(["SP-412"]));
  const visible = items.filter((item) =>
    filter === "all" ? true : filter === "open" ? item.state !== "done" : item.state === "done",
  );
  const toggle = (id: string, checked: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  const cycle = (id: string) =>
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, state: NEXT_STATE[item.state] } : item)),
    );
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3.5">
        <div>
          <CardTitle>Sprint 14 · Yard operations</CardTitle>
          <CardText>
            {visible.length} items shown, {selected.size} selected
          </CardText>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            size="sm"
            label="Filter work items"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "open", label: "Open" },
              { value: "done", label: "Done" },
            ]}
          />
          <Button
            size="sm"
            onClick={() =>
              toast.add({
                title: "New work item ready",
                description: "Draft SP-420 opened in Yard operations.",
                type: "info",
              })
            }
          >
            <IconPlus />
            New item
          </Button>
        </div>
      </CardHeader>
      <div role="list" aria-label="Work items">
        <Presence className="min-w-0 border-b border-border last:border-b-0">
          {visible.map((item) => (
            <div key={item.id} role="listitem">
              <WorkItemRow
                item={item}
                selected={selected.has(item.id)}
                onSelect={(checked) => toggle(item.id, checked)}
                onCycleState={() => cycle(item.id)}
              />
            </div>
          ))}
        </Presence>
      </div>
    </Card>
  );
}
