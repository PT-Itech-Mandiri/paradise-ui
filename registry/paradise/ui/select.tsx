"use client";
import { Select as Primitive } from "@base-ui/react/select";
import { IconCheck, IconSelector } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import {
  field,
  fieldText,
  focus,
  item,
  itemBox,
  itemGround,
  itemLabel,
  itemLine,
  itemTick,
  popup,
} from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";

/** Pass `items` so the closed field shows the label and not the value. */
export const Select = Primitive.Root;
export const SelectGroup = Primitive.Group;

export function SelectTrigger({
  className,
  children,
  placeholder,
  size = "default",
  icon,
  ...props
}: Primitive.Trigger.Props & {
  placeholder?: string;
  size?: "sm" | "default";
  icon?: React.ReactNode;
}) {
  return (
    <Primitive.Trigger
      data-slot="select-trigger"
      data-control=""
      className={cn(
        field,
        fieldText,
        focus,
        "group/select flex w-full min-w-0 [--field:var(--pick)] shadow-(--sh-pick) cursor-pointer items-center gap-2 px-(--pad-field) text-left whitespace-nowrap select-none focus-visible:outline-offset-1 [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        size === "sm" ? "h-(--h-sm) text-(length:--fs-small)" : "h-(--h-md)",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">
        {children ?? (
          <Primitive.Value
            placeholder={placeholder}
            className="data-placeholder:text-muted-foreground"
          />
        )}
      </span>
      <Primitive.Icon className="-mr-0.5 flex">
        <IconSelector aria-hidden />
      </Primitive.Icon>
    </Primitive.Trigger>
  );
}
export function SelectContent({
  className,
  children,
  side = "bottom",
  align = "start",
  ...props
}: Primitive.Popup.Props & Pick<Primitive.Positioner.Props, "side" | "align">) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner
        side={side}
        align={align}
        sideOffset={6}
        alignItemWithTrigger={false}
        className="isolate z-50 outline-none"
      >
        <Primitive.Popup
          data-slot="select-content"
          className={cn(popup, "min-w-(--anchor-width) max-w-(--available-width)", className)}
          {...props}
        >
          <Primitive.List
            className={cn(
              itemBox,
              "max-h-[min(var(--available-height),20rem)] scroll-py-1 overflow-y-auto overscroll-contain p-1",
            )}
          >
            {children}
            <Glide list to="[data-highlighted]" className={itemGround} />
          </Primitive.List>
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
export function SelectItem({
  className,
  children,
  note,
  ...props
}: Primitive.Item.Props & { note?: string }) {
  return (
    <Primitive.Item data-slot="select-item" className={cn(item, "pr-9", className)} {...props}>
      <Primitive.ItemText className="flex min-w-0 flex-1 items-center gap-2.5 truncate">
        {children}
      </Primitive.ItemText>
      {note && <span className="text-(length:--fs-small) text-muted-foreground">{note}</span>}
      <Primitive.ItemIndicator className={cn("absolute right-2.5 flex text-link", itemTick)}>
        <IconCheck stroke={2.6} />
      </Primitive.ItemIndicator>
    </Primitive.Item>
  );
}
export function SelectLabel({ className, ...props }: Primitive.GroupLabel.Props) {
  return (
    <Primitive.GroupLabel
      data-slot="select-label"
      className={cn(itemLabel, className)}
      {...props}
    />
  );
}
export function SelectSeparator({ className, ...props }: Primitive.Separator.Props) {
  return (
    <Primitive.Separator
      data-slot="select-separator"
      className={cn(itemLine, className)}
      {...props}
    />
  );
}
/** The usual case in one line: a list of options. */
export function SelectField<Value extends string>({
  options,
  placeholder,
  size,
  icon,
  className,
  "aria-label": label,
  ...props
}: Omit<Primitive.Root.Props<Value>, "items" | "children" | "multiple"> & {
  options: readonly { value: Value; label: string; note?: string; disabled?: boolean }[];
  placeholder?: string;
  size?: "sm" | "default";
  icon?: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <Select items={options} {...props}>
      <SelectTrigger
        placeholder={placeholder}
        size={size}
        icon={icon}
        className={className}
        aria-label={label}
      />
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} note={o.note} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
