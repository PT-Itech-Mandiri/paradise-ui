"use client";
import { Combobox as Primitive } from "@base-ui/react/combobox";
import { IconCheck, IconSelector, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import {
  field,
  fieldText,
  focus,
  focusWithin,
  item,
  itemBox,
  itemGround,
  itemLabel,
  itemTick,
  popup,
} from "@/registry/paradise/lib/look";
import { Glide, useOrder } from "@/registry/paradise/lib/motion";
import { Spinner } from "@/registry/paradise/ui/spinner";

/** A list you can type in. `multiple` keeps the choices as chips. For a server, give new `items` and `filter={null}`. */
export const Combobox = Primitive.Root;
export const ComboboxGroup = Primitive.Group;
export const ComboboxCollection = Primitive.Collection;
export const useComboboxFilter = Primitive.useFilter;

const small = cn(
  "flex size-[calc(var(--h-sm)*0.85)] shrink-0 cursor-pointer items-center justify-center rounded-(--r-item) text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:size-9 [&_svg]:size-4.5",
  focus,
);
export function ComboboxInput({
  className,
  icon,
  clearable = true,
  ...props
}: Primitive.Input.Props & { icon?: React.ReactNode; clearable?: boolean }) {
  return (
    <Primitive.InputGroup
      data-slot="combobox-input"
      className={cn(
        field,
        fieldText,
        focusWithin,
        "flex h-(--h-md) w-full min-w-0 items-center gap-2 pr-1.5 pl-(--pad-field) [&>svg]:size-4.5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
    >
      {icon}
      <Primitive.Input
        data-control=""
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        {...props}
      />
      {clearable && (
        <Primitive.Clear aria-label="Clear" className={small}>
          <IconX aria-hidden />
        </Primitive.Clear>
      )}
      <Primitive.Trigger aria-label="Open the list" className={small}>
        <IconSelector aria-hidden />
      </Primitive.Trigger>
    </Primitive.InputGroup>
  );
}
type ChipsProps<Value> = {
  className?: string;
  "aria-label"?: string;
  placeholder?: string;
  label?: (value: Value) => string;
  id?: string;
};
/** The field of a `multiple` combobox: chips, and room to type behind them. */
export function ComboboxChips<Value>(props: ChipsProps<Value>) {
  return (
    <Primitive.Value>{(value: Value[]) => <Chips value={value} {...props} />}</Primitive.Value>
  );
}
/** The chips behind one that goes away close up, unless a key took it. */
function Chips<Value>({
  value,
  className,
  placeholder,
  label = (v) => String(v),
  id,
  "aria-label": name,
}: ChipsProps<Value> & { value: Value[] }) {
  const box = useOrder<HTMLDivElement>(value);
  return (
    <Primitive.Chips
      ref={box}
      data-slot="combobox-chips"
      className={cn(
        field,
        fieldText,
        focusWithin,
        "flex min-h-(--h-md) w-full min-w-0 flex-wrap items-center gap-1.5 px-[calc(var(--pad-field)*0.6)] py-1",
        className,
      )}
    >
      {value.map((v) => (
        <Primitive.Chip
          key={label(v)}
          aria-label={label(v)}
          className={cn(
            "flex min-h-[calc(var(--h-sm)*0.85)] min-w-0 items-center gap-1 rounded-[min(var(--r-tag),12px)] bg-muted py-0.5 pr-1 pl-2.5 leading-tight wrap-anywhere pointer-coarse:min-h-8 text-(length:--fs-small) font-semibold data-highlighted:bg-accent",
            focus,
          )}
        >
          {label(v)}
          <Primitive.ChipRemove
            aria-label={`Remove ${label(v)}`}
            className="flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground pointer-coarse:size-8 [&_svg]:size-3.5"
          >
            <IconX aria-hidden />
          </Primitive.ChipRemove>
        </Primitive.Chip>
      ))}
      <Primitive.Input
        id={id}
        aria-label={name}
        data-control=""
        placeholder={value.length ? "" : placeholder}
        className="h-[calc(var(--h-sm)*0.85)] min-w-16 flex-1 bg-transparent px-1 outline-none placeholder:text-muted-foreground"
      />
    </Primitive.Chips>
  );
}
export function ComboboxContent<Item>({
  className,
  children,
  empty = "Nothing found",
  status,
  loading = false,
  ...props
}: Omit<Primitive.Popup.Props, "children"> & {
  children: React.ReactNode | ((item: Item, index: number) => React.ReactNode);
  empty?: React.ReactNode;
  status?: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner sideOffset={6} className="isolate z-50 outline-none">
        <Primitive.Popup
          data-slot="combobox-content"
          aria-busy={loading || undefined}
          className={cn(popup, "w-(--anchor-width) max-w-(--available-width) min-w-48", className)}
          {...props}
        >
          <Primitive.Status className="text-(length:--fs-small) text-muted-foreground">
            {(loading || status) && (
              <span className="flex items-center gap-2 px-3.5 pt-2.5 pb-1">
                {loading && <Spinner className="size-4" label="" aria-hidden />}
                {loading ? "Searching…" : status}
              </span>
            )}
          </Primitive.Status>
          <Primitive.Empty className="text-(length:--fs-control) text-muted-foreground">
            {!loading && !status && <span className="block px-3.5 py-3">{empty}</span>}
          </Primitive.Empty>
          <Primitive.List
            className={cn(
              itemBox,
              "max-h-[min(var(--available-height),18rem)] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
            )}
          >
            {typeof children === "function" ? (
              <Primitive.Collection>{children}</Primitive.Collection>
            ) : (
              children
            )}
            <Glide list to="[data-highlighted]" className={itemGround} />
          </Primitive.List>
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
export function ComboboxItem({
  className,
  children,
  note,
  ...props
}: Primitive.Item.Props & { note?: string }) {
  return (
    <Primitive.Item data-slot="combobox-item" className={cn(item, "pr-9", className)} {...props}>
      <span className="flex min-w-0 flex-1 items-center gap-2.5 truncate">{children}</span>
      {note && <span className="text-(length:--fs-small) text-muted-foreground">{note}</span>}
      <Primitive.ItemIndicator className={cn("absolute right-2.5 flex text-link", itemTick)}>
        <IconCheck stroke={2.6} />
      </Primitive.ItemIndicator>
    </Primitive.Item>
  );
}
export function ComboboxLabel({ className, ...props }: Primitive.GroupLabel.Props) {
  return (
    <Primitive.GroupLabel
      data-slot="combobox-label"
      className={cn(itemLabel, className)}
      {...props}
    />
  );
}
