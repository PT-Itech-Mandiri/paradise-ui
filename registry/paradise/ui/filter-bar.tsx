"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { Menu, MenuContent, MenuTrigger } from "@/registry/paradise/ui/menu";
import { Tag, TagList } from "@/registry/paradise/ui/tag";

/** What narrows a list, in one line: the chips, `FilterAdd` and `FilterClear`. The app holds which filters there are. */
export function FilterBar({
  label = "Filters",
  className,
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="filter-bar"
      className={cn("flex w-full min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}
/** The chips that are on. Give each a key; the ones behind a removed one close up. */
export const FilterChips = TagList;
/** One filter: what it looks at and what it wants. */
export function FilterChip({
  name,
  value,
  ...props
}: Omit<React.ComponentProps<typeof Tag>, "children" | "removeLabel"> & {
  name: string;
  value: string;
}) {
  return (
    <Tag data-slot="filter-chip" removeLabel={`Remove filter ${name}: ${value}`} {...props}>
      {`${name}: ${value}`}
    </Tag>
  );
}
/** A button with a menu of what can still be filtered. The children are menu items or submenus. */
export function FilterAdd({
  label = "Add filter",
  children,
  disabled,
}: {
  label?: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Menu>
      <MenuTrigger
        data-filter-add=""
        disabled={disabled}
        render={<Button variant="outline" size="sm" />}
      >
        <IconPlus aria-hidden />
        {label}
      </MenuTrigger>
      <MenuContent align="start">{children}</MenuContent>
    </Menu>
  );
}
/** Takes every filter away. It goes with them, so the keys go on at `FilterAdd`. */
export function FilterClear({
  children = "Clear all",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="filter-clear"
      {...mergeProps<typeof Button>(
        {
          onClick: (e) =>
            e.currentTarget
              .closest("[data-slot=filter-bar]")
              ?.querySelector<HTMLElement>("[data-filter-add]")
              ?.focus(),
        },
        props,
      )}
    >
      {children}
    </Button>
  );
}
