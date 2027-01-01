import * as React from "react";
import { Platform, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { IconChevronRight, IconFolder, IconFolderOpen } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

export type TreeNode = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  note?: string;
  children?: TreeNode[];
};
type Line = { node: TreeNode; level: number; parent: string | null; at: number; of: number };
/** The nodes in sight, from top to bottom. */
export function openLines(
  nodes: readonly TreeNode[],
  open: ReadonlySet<string>,
  level = 1,
  parent: string | null = null,
): Line[] {
  return nodes.flatMap((node, i) => [
    { node, level, parent, at: i + 1, of: nodes.length },
    ...(node.children && open.has(node.id)
      ? openLines(node.children, open, level + 1, node.id)
      : []),
  ]);
}
const COMES = { from: { opacity: 0 }, to: { opacity: 1 } };
/** Folders in folders. Up and down go a line, right opens, left closes or goes to the folder, a letter jumps. */
export function Tree({
  nodes,
  label,
  selected,
  onSelect,
  defaultOpen = [],
  style,
}: {
  nodes: readonly TreeNode[];
  label: string;
  selected?: string | null;
  onSelect?: (node: TreeNode) => void;
  defaultOpen?: readonly string[];
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [open, setOpen] = React.useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const lines = openLines(nodes, open);
  const [stop, setStop] = React.useState<string | null>(null);
  const tab =
    [stop, selected].find((id) => lines.some((l) => l.node.id === id)) ?? lines[0]?.node.id;
  const rows = React.useRef(new Map<string, { focus?: () => void }>());
  const go = (id: string | null | undefined) => {
    if (!id) return;
    setStop(id);
    rows.current.get(id)?.focus?.();
  };
  const toggle = (id: string, on = !open.has(id)) =>
    setOpen((o) => {
      const next = new Set(o);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const press = (node: TreeNode) => {
    if (node.children) toggle(node.id);
    setStop(node.id);
    onSelect?.(node);
  };
  // Enter presses the line by itself.
  const key = (e: React.KeyboardEvent, line: Line) => {
    const i = lines.findIndex((l) => l.node.id === line.node.id);
    const { node, parent } = line;
    const isOpen = open.has(node.id);
    const to = (() => {
      switch (e.key) {
        case "ArrowDown":
          return lines[i + 1]?.node.id ?? node.id;
        case "ArrowUp":
          return lines[i - 1]?.node.id ?? node.id;
        case "Home":
          return lines[0]?.node.id;
        case "End":
          return lines.at(-1)?.node.id;
        case "ArrowRight":
          if (node.children && !isOpen) toggle(node.id, true);
          return node.children && isOpen ? node.children[0]?.id : node.id;
        case "ArrowLeft":
          if (node.children && isOpen) toggle(node.id, false);
          return node.children && isOpen ? node.id : (parent ?? node.id);
        case " ":
          press(node);
          return node.id;
        default: {
          if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return null;
          const rest = [...lines.slice(i + 1), ...lines.slice(0, i)];
          return (
            rest.find((l) => l.node.label.toLowerCase().startsWith(e.key.toLowerCase()))?.node.id ??
            null
          );
        }
      }
    })();
    if (!to) return;
    e.preventDefault();
    go(to);
  };
  const height = Platform.OS === "web" ? Math.max(t.size.hItem, 32) : Math.max(t.size.hItem, TOUCH);
  return (
    <View role="tree" accessibilityLabel={label} style={[{ minWidth: 0 }, style]}>
      {lines.map((line) => {
        const { node, level, at, of } = line;
        const isOpen = open.has(node.id);
        const on = selected === node.id;
        const ink = on ? "link" : "foreground";
        const text = letters(t, { size: t.size.fsControl, weight: on ? "600" : "400", ink });
        const Folder = isOpen ? IconFolderOpen : IconFolder;
        return (
          // The keys come up from the line to here.
          <Animated.View
            key={node.id}
            {...web({ onKeyDown: (e: React.KeyboardEvent) => key(e, line) })}
            style={!t.still && level > 1 && { animationName: COMES, animationDuration: t.time.pop }}
          >
            <Press
              {...({
                ref: (el: { focus?: () => void } | null) => {
                  if (el) rows.current.set(node.id, el);
                  else rows.current.delete(node.id);
                },
              } as object)}
              role="treeitem"
              accessibilityLabel={node.note ? `${node.label}, ${node.note}` : node.label}
              aria-selected={on}
              aria-expanded={node.children ? isOpen : undefined}
              accessibilityValue={Platform.OS === "web" ? undefined : { text: `level ${level}` }}
              accessibilityActions={
                node.children ? [{ name: isOpen ? "collapse" : "expand" }] : undefined
              }
              onAccessibilityAction={(e) => {
                if (node.children) toggle(node.id, e.nativeEvent.actionName === "expand");
              }}
              {...web({
                tabIndex: node.id === tab ? 0 : -1,
                "aria-level": level,
                "aria-posinset": at,
                "aria-setsize": of,
                onFocus: () => setStop(node.id),
              })}
              height={height}
              shifts={false}
              haptic="tick"
              onPress={() => press(node)}
              look={{ backgroundColor: t.colors.accent }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                minHeight: height,
                paddingStart: (level - 1) * 18 + 6,
                paddingEnd: 10,
                borderRadius: t.radius.item,
                backgroundColor: on ? t.colors.accent : "transparent",
              }}
            >
              <Animated.View
                style={[
                  { width: 16 },
                  moves(t, ["transform"], t.time.pop),
                  { transform: [{ rotate: isOpen ? "90deg" : t.rtl ? "180deg" : "0deg" }] },
                ]}
              >
                {node.children && <IconChevronRight color={t.colors.mutedForeground} size={16} />}
              </Animated.View>
              {node.icon
                ? dressed(node.icon, { color: t.colors[ink], size: 18, text })
                : node.children && <Folder color={t.colors.mutedForeground} size={18} />}
              <Text numberOfLines={1} style={[text, { flex: 1, minWidth: 0 }]}>
                {node.label}
              </Text>
              {node.note && (
                <Text
                  style={[
                    letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
                    { fontVariant: ["tabular-nums"] },
                  ]}
                >
                  {node.note}
                </Text>
              )}
            </Press>
          </Animated.View>
        );
      })}
    </View>
  );
}
