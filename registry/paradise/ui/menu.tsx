"use client";
import { Menu as Primitive } from "@base-ui/react/menu";
import { IconCheck, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import {
  item,
  itemBox,
  itemGround,
  itemLabel,
  itemLine,
  itemTick,
  popup,
} from "@/registry/paradise/lib/look";
import { Glide, Neighbour } from "@/registry/paradise/lib/motion";

export const Menu = Primitive.Root;
export const MenuTrigger = Primitive.Trigger;
export const MenuGroup = Primitive.Group;
export const MenuRadioGroup = Primitive.RadioGroup;
export const MenuSub = Primitive.SubmenuRoot;

/** The bar that a menu hangs under, so the next one comes from beside it. */
export const MenuNeighbours = React.createContext<string | undefined>(undefined);

export function MenuContent({
  className,
  side = "bottom",
  align = "end",
  sideOffset = 6,
  alignOffset,
  children,
  neighbours,
  ...props
}: Primitive.Popup.Props &
  Pick<Primitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset"> & {
    /** Menus with the same name here slide over from each other when the next one opens. A menubar sets it. */
    neighbours?: string;
  }) {
  const bar = React.use(MenuNeighbours);
  const group = neighbours ?? (side === "right" ? undefined : bar);
  return (
    <Primitive.Portal>
      <Primitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="isolate z-50 outline-none"
      >
        <Primitive.Popup
          data-slot="menu-content"
          className={cn(
            popup,
            itemBox,
            "max-h-(--available-height) max-w-[min(20rem,var(--available-width))] min-w-44 overflow-y-auto overscroll-contain p-1",
            className,
          )}
          {...props}
        >
          {children}
          <Glide list to="[data-highlighted]" className={itemGround} />
          {group && <Neighbour group={group} />}
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
type Extra = { icon?: React.ReactNode; keys?: string };
const Keys = ({ keys }: { keys?: string }) =>
  keys && (
    <span className="ml-auto shrink-0 pl-6 whitespace-nowrap text-(length:--fs-small) tracking-wide text-muted-foreground">
      {keys}
    </span>
  );
export function MenuItem({
  className,
  children,
  icon,
  keys,
  danger = false,
  ...props
}: Primitive.Item.Props & Extra & { danger?: boolean }) {
  return (
    <Primitive.Item
      data-slot="menu-item"
      data-tone={danger ? "danger" : undefined}
      className={cn(
        item,
        danger &&
          "text-destructive data-highlighted:bg-(--row,var(--destructive-soft)) data-highlighted:text-destructive",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      <Keys keys={keys} />
    </Primitive.Item>
  );
}
export function MenuLink({
  className,
  icon,
  children,
  ...props
}: Primitive.LinkItem.Props & Extra) {
  return (
    <Primitive.LinkItem data-slot="menu-link" className={cn(item, className)} {...props}>
      {icon}
      {children}
    </Primitive.LinkItem>
  );
}
export function MenuCheckboxItem({ className, children, ...props }: Primitive.CheckboxItem.Props) {
  return (
    <Primitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn(item, "pl-9", className)}
      {...props}
    >
      <Primitive.CheckboxItemIndicator className={cn("absolute left-2.5 flex text-link", itemTick)}>
        <IconCheck stroke={2.6} />
      </Primitive.CheckboxItemIndicator>
      {children}
    </Primitive.CheckboxItem>
  );
}
export function MenuRadioItem({ className, children, ...props }: Primitive.RadioItem.Props) {
  return (
    <Primitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(item, "pl-9", className)}
      {...props}
    >
      <Primitive.RadioItemIndicator
        className={cn("absolute left-4 size-2 rounded-full bg-link", itemTick)}
      />
      {children}
    </Primitive.RadioItem>
  );
}
export function MenuLabel({ className, ...props }: Primitive.GroupLabel.Props) {
  return (
    <Primitive.GroupLabel data-slot="menu-label" className={cn(itemLabel, className)} {...props} />
  );
}
export function MenuSeparator({ className, ...props }: Primitive.Separator.Props) {
  return (
    <Primitive.Separator
      data-slot="menu-separator"
      className={cn(itemLine, className)}
      {...props}
    />
  );
}
export function MenuSubTrigger({
  className,
  children,
  icon,
  ...props
}: Primitive.SubmenuTrigger.Props & Extra) {
  return (
    <Primitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      className={cn(item, "data-popup-open:not-data-highlighted:bg-accent", className)}
      {...props}
    >
      {icon}
      {children}
      <IconChevronRight aria-hidden className="-mr-1 ml-auto size-4!" />
    </Primitive.SubmenuTrigger>
  );
}
export function MenuSubContent(props: React.ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      side="right"
      align="start"
      sideOffset={2}
      alignOffset={-5}
      {...props}
      className={cn("[--pop-time:var(--m-out)]", props.className)}
    />
  );
}
