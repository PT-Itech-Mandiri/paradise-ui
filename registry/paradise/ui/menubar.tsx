"use client";
import { Menubar as Primitive } from "@base-ui/react/menubar";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";
import { Menu, MenuNeighbours, MenuTrigger } from "@/registry/paradise/ui/menu";

/** File, Edit, View. Put `MenubarMenu` in it, with `MenuContent` and its lines from `menu`. */
export function Menubar({ className, children, ...props }: Primitive.Props) {
  return (
    <MenuNeighbours value={React.useId()}>
      <Primitive
        data-slot="menubar"
        className={cn(
          "relative isolate flex w-fit items-center gap-0.5 data-glides:[--row:transparent] rounded-[calc(var(--r-control)+2px)] border-(length:--bw-control) border-edge bg-card p-0.5",
          className,
        )}
        {...props}
      >
        {children}
        <Glide list to="[data-popup-open]" className="rounded-(--r-control) bg-accent" />
      </Primitive>
    </MenuNeighbours>
  );
}
export const MenubarMenu = Menu;
export function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenuTrigger>) {
  return (
    <MenuTrigger
      data-slot="menubar-trigger"
      className={cn(
        "h-(--h-sm) cursor-default rounded-(--r-control) px-3 text-(length:--fs-control) font-medium select-none hover:not-data-popup-open:bg-accent data-popup-open:bg-(--row,var(--accent)) data-disabled:opacity-45 pointer-coarse:min-h-11",
        focus,
        "focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
