"use client";
import { Autocomplete as Primitive } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { IconSearch } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { item, itemLabel } from "@/registry/paradise/lib/look";
import { backdrop, modal } from "@/registry/paradise/ui/dialog";
import { Kbd } from "@/registry/paradise/ui/kbd";

export type CommandLine = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  keys?: string;
  words?: string;
  run: () => void;
};
export type CommandSet = { label: string; items: CommandLine[] };
/**
 * Every page and every action from the keyboard. It opens without a movement: who works with keys opens it a hundred times
 * a day.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder = "Search pages and actions",
  hotkey = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandSet[];
  placeholder?: string;
  /** Ctrl K, or Command K on a Mac. */
  hotkey?: boolean;
}) {
  const change = React.useRef(onOpenChange);
  React.useEffect(() => {
    change.current = onOpenChange;
  });
  React.useEffect(() => {
    if (!hotkey) return;
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      change.current(!open);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [hotkey, open]);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(backdrop, "transition-none data-starting-style:opacity-100")}
        />
        <Dialog.Popup
          data-slot="command"
          aria-label="Commands"
          className={cn(
            modal,
            "top-[min(16vh,9rem)] left-1/2 max-h-[min(70dvh,30rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden transition-none data-starting-style:scale-100 data-starting-style:opacity-100",
          )}
        >
          <Primitive.Root
            open
            inline
            items={groups as CommandSet[]}
            autoHighlight="always"
            keepHighlight
            itemToStringValue={(i: CommandLine) => `${i.label} ${i.words ?? ""}`}
          >
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
              <IconSearch aria-hidden className="size-5 text-muted-foreground" />
              <Primitive.Input
                aria-label={placeholder}
                placeholder={placeholder}
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              <Kbd>Esc</Kbd>
            </div>
            <Primitive.Empty className="text-center text-(length:--fs-control) text-muted-foreground *:block *:py-10">
              <span>No page or action with that name</span>
            </Primitive.Empty>
            <Primitive.List className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2 empty:p-0">
              {(group: CommandSet) => (
                <Primitive.Group key={group.label} items={group.items} className="not-last:mb-1">
                  <Primitive.GroupLabel className={itemLabel}>{group.label}</Primitive.GroupLabel>
                  <Primitive.Collection>
                    {(line: CommandLine) => (
                      <Primitive.Item
                        key={line.id}
                        value={line}
                        className={cn(item, "[&_svg]:text-muted-foreground")}
                        onClick={() => {
                          onOpenChange(false);
                          line.run();
                        }}
                      >
                        {line.icon}
                        <span className="flex-1 truncate">{line.label}</span>
                        {line.keys && <Kbd>{line.keys}</Kbd>}
                      </Primitive.Item>
                    )}
                  </Primitive.Collection>
                </Primitive.Group>
              )}
            </Primitive.List>
          </Primitive.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
