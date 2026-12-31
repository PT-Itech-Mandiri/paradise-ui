"use client";
import { IconChevronRight, IconFolder, IconFolderOpen } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { Presence } from "@/registry/paradise/lib/motion";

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
/** Folders in folders. Up and down go a line, right opens, left closes or goes to the folder, a letter jumps. */
export function Tree({
  nodes,
  label,
  selected,
  onSelect,
  defaultOpen = [],
  className,
}: {
  nodes: readonly TreeNode[];
  label: string;
  selected?: string | null;
  onSelect?: (node: TreeNode) => void;
  defaultOpen?: readonly string[];
  className?: string;
}) {
  const [open, setOpen] = React.useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const lines = openLines(nodes, open);
  const [stop, setStop] = React.useState<string | null>(null);
  const tab =
    [stop, selected].find((id) => lines.some((l) => l.node.id === id)) ?? lines[0]?.node.id;
  const box = React.useRef<HTMLDivElement>(null);
  const go = (id: string | null | undefined) => {
    if (!id) return;
    setStop(id);
    box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  };
  const toggle = (id: string, on = !open.has(id)) =>
    setOpen((o) => {
      const next = new Set(o);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const key = (e: React.KeyboardEvent, line: Line) => {
    const i = lines.indexOf(line);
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
        case "Enter":
        case " ":
          if (node.children) toggle(node.id);
          onSelect?.(node);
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
  return (
    <div
      ref={box}
      role="tree"
      aria-label={label}
      data-slot="tree"
      className={cn("flex flex-col text-(length:--fs-control)", className)}
    >
      <Presence still={lines.length > 200}>
        {lines.map((line) => {
          const { node, level, at, of } = line;
          const isOpen = open.has(node.id);
          const on = selected === node.id;
          return (
            <div
              key={node.id}
              role="treeitem"
              data-id={node.id}
              tabIndex={node.id === tab ? 0 : -1}
              aria-level={level}
              aria-posinset={at}
              aria-setsize={of}
              aria-selected={on}
              aria-expanded={node.children ? isOpen : undefined}
              onKeyDown={(e) => key(e, line)}
              onFocus={() => setStop(node.id)}
              onClick={() => {
                if (node.children) toggle(node.id);
                onSelect?.(node);
              }}
              style={{ paddingLeft: `calc(${(level - 1) * 1.15}rem + 0.4rem)` }}
              className={cn(
                "flex min-h-(--h-item) cursor-pointer items-center gap-2 rounded-(--r-item) pr-2.5 transition-colors duration-(--m-fast) select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11 [&_svg]:size-4.5 [&_svg]:shrink-0",
                on && "bg-accent font-semibold text-link",
              )}
            >
              {node.children ? (
                <IconChevronRight
                  aria-hidden
                  className={cn(
                    "size-4! text-muted-foreground transition-[rotate] duration-(--m-glide) ease-(--ease-glide)",
                    isOpen && "rotate-90",
                  )}
                />
              ) : (
                <span className="w-4" />
              )}
              {node.icon ??
                (node.children &&
                  (isOpen ? (
                    <IconFolderOpen aria-hidden className="text-muted-foreground" />
                  ) : (
                    <IconFolder aria-hidden className="text-muted-foreground" />
                  )))}
              <span className="min-w-0 flex-1 truncate">{node.label}</span>
              {node.note && (
                <span className="text-(length:--fs-small) font-normal text-muted-foreground tabular-nums">
                  {node.note}
                </span>
              )}
            </div>
          );
        })}
      </Presence>
    </div>
  );
}
