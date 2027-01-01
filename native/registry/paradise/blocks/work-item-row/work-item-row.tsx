import * as React from "react";
import { View } from "react-native";
import {
  IconAlertTriangle,
  IconCalendar,
  IconCircleCheck,
  IconCircleDashed,
  IconCircleDot,
  IconClock,
  IconFlag,
  IconMessageCircle,
  IconPlus,
} from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Tag } from "@/registry/paradise/ui/tag";
import { Text } from "@/registry/paradise/ui/text";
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

const STATES = {
  backlog: { label: "Backlog", Icon: IconCircleDashed, tone: "mutedForeground" },
  progress: { label: "In progress", Icon: IconCircleDot, tone: "warning" },
  review: { label: "In review", Icon: IconClock, tone: "info" },
  done: { label: "Done", Icon: IconCircleCheck, tone: "success" },
} as const;
const PRIORITIES = {
  urgent: { label: "Urgent", variant: "destructive" },
  high: { label: "High", variant: "warning" },
  medium: { label: "Medium", variant: "info" },
  low: { label: "Low", variant: "neutral" },
} as const;

const SAMPLE_ITEMS: WorkItem[] = [
  {
    id: "SP-412",
    title: "Verify mill test certificate batch 26B before loading bay 3",
    state: "progress",
    priority: "urgent",
    labels: ["Quality", "Yard"],
    assignee: "Inspector",
    due: "Today",
    comments: 4,
  },
  {
    id: "SP-415",
    title: "Update 12 in S80 seamless pipe weight table on quotation form",
    state: "review",
    priority: "high",
    labels: ["Catalogue", "Pricing"],
    assignee: "Estimator",
    due: "Tomorrow",
    comments: 2,
  },
  {
    id: "SP-419",
    title: "Schedule crane inspection for rack row B and west gate",
    state: "backlog",
    priority: "medium",
    labels: ["Safety"],
    assignee: "Store lead",
    due: "18 Jan",
    comments: 1,
  },
  {
    id: "SP-407",
    title: "Confirm flange gasket kit count for Port Example delivery",
    state: "done",
    priority: "low",
    labels: ["Dispatch"],
    assignee: "Warehouse lead",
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

/** One work item as a row. On a narrow screen the title takes its own line. */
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
  const t = useTheme();
  const st = STATES[item.state];
  const pr = PRIORITIES[item.priority];
  const done = item.state === "done";
  const quiet = (icon: React.ReactNode, words: string | number) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {icon}
      <Text role="small" ink="mutedForeground">
        {words}
      </Text>
    </View>
  );
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: 12,
        rowGap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: selected ? t.colors.accent : undefined,
      }}
    >
      <Checkbox
        checked={selected}
        onCheckedChange={(v) => onSelect?.(v)}
        accessibilityLabel={`Select ${item.id}`}
      />
      <IconButton
        size="icon-sm"
        label={`${item.id} status: ${st.label}. Activate to advance`}
        onPress={onCycleState}
      >
        <st.Icon color={t.colors[st.tone]} />
      </IconButton>
      <Text role="small" ink="mutedForeground">
        {item.id}
      </Text>
      <Text
        role="label"
        ink={done ? "mutedForeground" : "foreground"}
        style={[
          { flexGrow: 1, flexShrink: 1, flexBasis: 220 },
          done && { textDecorationLine: "line-through" },
        ]}
      >
        {item.title}
      </Text>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          flexShrink: 1,
          maxWidth: "100%",
          gap: 8,
        }}
      >
        {item.labels.map((label) => (
          <Tag key={label}>{label}</Tag>
        ))}
        <Badge variant={pr.variant}>
          {item.priority === "urgent" ? <IconAlertTriangle /> : <IconFlag />}
          {pr.label}
        </Badge>
        {quiet(<IconMessageCircle size={14} color={t.colors.mutedForeground} />, item.comments)}
        {quiet(<IconCalendar size={14} color={t.colors.mutedForeground} />, item.due)}
        <Avatar name={item.assignee} size="sm" />
      </View>
    </View>
  );
}

/** A work item list with filters, selection and quick status cycling. */
export function WorkItemList({ items: initial = SAMPLE_ITEMS }: { items?: WorkItem[] }) {
  const t = useTheme();
  const [items, setItems] = React.useState(initial);
  const [filter, setFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set(["SP-412"]));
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
    <Card style={{ width: "100%", overflow: "hidden" }}>
      <CardHeader style={{ borderBottomWidth: 1, borderColor: t.colors.border, paddingBottom: 12 }}>
        <CardTitle>Sprint 14 · Yard operations</CardTitle>
        <CardText>{`${visible.length} items shown, ${selected.size} selected`}</CardText>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            marginTop: 8,
          }}
        >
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
            onPress={() =>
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
        </View>
      </CardHeader>
      {visible.map((item, i) => (
        <View key={item.id} style={{ borderTopWidth: i ? 1 : 0, borderColor: t.colors.border }}>
          <WorkItemRow
            item={item}
            selected={selected.has(item.id)}
            onSelect={(checked) => toggle(item.id, checked)}
            onCycleState={() => cycle(item.id)}
          />
        </View>
      ))}
    </Card>
  );
}
