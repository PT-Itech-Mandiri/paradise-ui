"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";
import type * as React from "react";
import { press } from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";
import { CountBadge } from "@/registry/paradise/ui/badge";

/**
 * The places of an app at the foot of a phone, three to five of them. It stays when the page moves and keeps clear of the
 * home line. Put `BottomBarSpace` at the end of the page, so that nothing ends up behind it.
 */
export function BottomBar({
  label = "Main",
  fixed = true,
  className,
  children,
  ...props
}: React.ComponentProps<"nav"> & {
  label?: string;
  /** Say false to place it yourself, as in a frame of its own. */
  fixed?: boolean;
}) {
  return (
    <nav
      aria-label={label}
      data-slot="bottom-bar"
      className={cn(
        "border-t border-sidebar-border bg-sidebar pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-sidebar-foreground [--ring:var(--sidebar-ring)]",
        fixed && "fixed inset-x-0 bottom-0 z-20",
        className,
      )}
      {...props}
    >
      <div className="group/bottom relative isolate flex items-stretch gap-1 p-1.5">
        {children}
        <Glide
          to="[aria-current=page]"
          className="rounded-[min(var(--r-control),12px)] bg-sidebar-primary"
        />
      </div>
    </nav>
  );
}
/** A place. `render={<RouterLink />}` goes through a router. */
export function BottomBarItem({
  icon,
  active = false,
  badge,
  badgeLabel = "new",
  children,
  className,
  render,
  ...props
}: useRender.ComponentProps<"a"> & {
  icon: React.ReactNode;
  active?: boolean;
  /** A number waiting there. Nothing at 0. */
  badge?: number;
  /** Read out after the number. */
  badgeLabel?: string;
  children: string;
}) {
  return useRender({
    defaultTagName: "a",
    render,
    state: { slot: "bottom-bar-item" },
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: cn(
          "flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-[min(var(--r-control),12px)] px-1 text-inherit no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-5.5 [&_svg]:shrink-0",
          press,
          active
            ? "bg-sidebar-primary font-bold text-sidebar-primary-foreground group-data-glides/bottom:bg-transparent focus-visible:outline-sidebar-primary-foreground"
            : "font-medium hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          className,
        ),
        children: (
          <>
            <span aria-hidden className="relative flex">
              {icon}
              {!!badge && (
                <span className="absolute -top-2 left-3.5 flex">
                  <CountBadge count={badge} label={badgeLabel} />
                </span>
              )}
            </span>
            <span className="max-w-full truncate text-(length:--fs-small) leading-tight">
              {children}
            </span>
            {/* The number by the picture is hidden with it; this says it after the name. */}
            {!!badge && <span className="sr-only">{`, ${badge} ${badgeLabel}`}</span>}
          </>
        ),
      },
      props,
    ),
  });
}
/** As tall as the bar, for the end of the page. */
export function BottomBarSpace() {
  return (
    <div
      aria-hidden
      data-slot="bottom-bar-space"
      className="h-[calc(4.25rem+env(safe-area-inset-bottom))] shrink-0"
    />
  );
}
