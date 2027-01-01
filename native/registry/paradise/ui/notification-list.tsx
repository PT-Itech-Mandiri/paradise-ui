import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { IconChecks, IconCircle } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Empty } from "@/registry/paradise/ui/empty";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { ListRow } from "@/registry/paradise/ui/list-row";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type Notice = {
  id: string;
  title: string;
  text?: string;
  at: Date;
  read?: boolean;
  icon?: React.ReactNode;
};
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const two = (n: number) => String(n).padStart(2, "0");
export function dayName(day: Date, now: Date) {
  // Rounded, so a day of 23 or 25 hours still counts as one.
  const ago = Math.round((startOf(now) - startOf(day)) / 86_400_000);
  if (ago === 0) return "Today";
  if (ago === 1) return "Yesterday";
  const date = `${day.getDate()} ${MONTHS[day.getMonth()]}`;
  return day.getFullYear() === now.getFullYear()
    ? `${DAYS[day.getDay()]} ${date}`
    : `${date} ${day.getFullYear()}`;
}
const time = (n: Notice) => (Number.isNaN(n.at.getTime()) ? 0 : n.at.getTime());
/** Newest first, in groups of one day. */
export function byDay(items: readonly Notice[]) {
  const days = new Map<number, Notice[]>();
  for (const n of items) {
    const day = time(n) ? startOf(n.at) : 0;
    const group = days.get(day);
    if (group) group.push(n);
    else days.set(day, [n]);
  }
  return [...days];
}

/** What happened, by day. A press on a line opens it and marks it read; the dot at its end does only the marking. */
export function NotificationList({
  items,
  onItemsChange,
  onOpen,
  label = "Notifications",
  size = 10,
  now,
  empty,
  style,
}: {
  items: readonly Notice[];
  onItemsChange: (items: Notice[]) => void;
  onOpen?: (item: Notice) => void;
  label?: string;
  /** Lines on a page. */
  size?: number;
  /** What counts as today. */
  now?: Date;
  empty?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [page, setPage] = React.useState(1);
  const sorted = [...items].sort((a, b) => time(b) - time(a));
  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const at = Math.min(page, pages);
  if (at !== page) setPage(at);
  const unread = items.filter((n) => !n.read).length;
  const today = now ?? new Date();
  const mark = (id: string, read: boolean) =>
    onItemsChange(items.map((n) => (n.id === id ? { ...n, read } : n)));
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "region" })}
      style={[{ alignSelf: "stretch", minWidth: 0, gap: 12 }, style]}
    >
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text
          role="status"
          aria-live="polite"
          style={letters(t, { size: t.size.fsSmall, weight: "600" })}
        >
          {unread ? `${unread} unread` : "All read"}
        </Text>
        <Button
          variant="ghost"
          size="sm"
          disabled={!unread}
          onPress={() => onItemsChange(items.map((n) => ({ ...n, read: true })))}
        >
          <IconChecks />
          Mark all as read
        </Button>
      </View>
      {!items.length && (empty ?? <Empty title="Nothing new">New notices show up here.</Empty>)}
      {byDay(sorted.slice((at - 1) * size, at * size)).map(([day, group]) => (
        <View key={day} style={{ gap: 6 }}>
          <Text
            accessibilityRole="header"
            style={letters(t, { size: t.size.fsSmall, weight: "600", ink: "mutedForeground" })}
          >
            {day ? dayName(new Date(day), today) : "No date"}
          </Text>
          <View
            accessibilityRole="list"
            style={{
              overflow: "hidden",
              borderRadius: t.radius.field,
              borderWidth: 1,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.card,
            }}
          >
            {group.map((n, i) => (
              <View
                key={n.id}
                {...web({ role: "listitem" })}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  borderTopWidth: i ? 1 : 0,
                  borderColor: t.colors.border,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    minWidth: 0,
                    backgroundColor: n.read ? undefined : t.colors.accent,
                  }}
                >
                  <ListRow
                    title={n.title}
                    text={n.text}
                    leading={n.icon}
                    chevron={false}
                    accessibilityHint={n.read ? undefined : "Unread"}
                    onPress={() => {
                      if (!n.read) mark(n.id, true);
                      onOpen?.(n);
                    }}
                    trailing={
                      time(n) ? `${two(n.at.getHours())}:${two(n.at.getMinutes())}` : undefined
                    }
                  />
                </View>
                <IconButton
                  label={`Mark ${n.title} as ${n.read ? "unread" : "read"}`}
                  size="icon-sm"
                  onPress={() => mark(n.id, !n.read)}
                  style={{ marginEnd: 6 }}
                >
                  {n.read ? (
                    <IconCircle color={t.colors.mutedForeground} size={12} />
                  ) : (
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: t.colors.link,
                      }}
                    />
                  )}
                </IconButton>
              </View>
            ))}
          </View>
        </View>
      ))}
      {sorted.length > size && (
        <Pagination
          page={at}
          total={sorted.length}
          size={size}
          noun="notifications"
          onPageChange={setPage}
        />
      )}
    </View>
  );
}
