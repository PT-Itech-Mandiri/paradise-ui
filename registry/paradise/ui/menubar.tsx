"use client";
import { Menubar as Primitive } from "@base-ui/react/menubar";
import { cn } from "cn";
import type * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { Menu, MenuTrigger } from "@/registry/paradise/ui/menu";

/** File, Edit, View. Put `MenubarMenu` in it, with `MenuContent` and its lines from `menu`. */
export function Menubar({ className, ...props }: Primitive.Props) {
  return (
    <Primitive
      data-slot="menubar"
      className={cn(
        "flex w-fit items-center gap-0.5 rounded-[calc(var(--r-control)+2px)] border-(length:--bw-control) border-edge bg-card p-0.5",
        className,
      )}
      {...props}
    />
  );
}
export const MenubarMenu = Menu;
export function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenuTrigger>) {
  return (
    <MenuTrigger
      data-slot="menubar-trigger"
      className={cn(
        "h-(--h-sm) cursor-default rounded-(--r-control) px-3 text-(length:--fs-control) font-medium select-none hover:bg-accent data-popup-open:bg-accent data-disabled:opacity-45 pointer-coarse:min-h-11",
        focus,
        "focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
