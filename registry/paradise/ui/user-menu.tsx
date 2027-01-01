"use client";
import { IconLogout } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";

/** Who is signed in: a face that opens a menu with the name, what can be done and the way out. The items are menu items. */
export function UserMenu({
  name,
  email,
  src,
  status,
  label = `Account of ${name}`,
  side,
  align = "end",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Menu>, "children"> &
  Pick<React.ComponentProps<typeof MenuContent>, "side" | "align"> & {
    name: string;
    email?: string;
    src?: string;
    status?: "online" | "away";
    /** The name of the button. */
    label?: string;
    /** Of the button. */
    className?: string;
    children?: React.ReactNode;
  }) {
  return (
    <Menu {...props}>
      <MenuTrigger
        render={<IconButton label={label} className={cn("rounded-full", className)} />}
        data-slot="user-menu-trigger"
      >
        <Avatar name={name} src={src} status={status} size="sm" />
      </MenuTrigger>
      <MenuContent side={side} align={align} className="min-w-56">
        <MenuGroup>
          <MenuLabel className="flex min-w-0 flex-col">
            <span className="truncate text-(length:--fs-control) text-popover-foreground">
              {name}
            </span>
            {email && <span className="truncate font-normal">{email}</span>}
          </MenuLabel>
        </MenuGroup>
        <MenuSeparator />
        {children}
      </MenuContent>
    </Menu>
  );
}
/** The last line of the menu, under a line of its own. */
export function UserMenuSignOut({
  children = "Sign out",
  ...props
}: React.ComponentProps<typeof MenuItem>) {
  return (
    <>
      <MenuSeparator />
      <MenuItem icon={<IconLogout aria-hidden />} {...props}>
        {children}
      </MenuItem>
    </>
  );
}
