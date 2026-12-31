"use client";
import { NavigationMenu as Primitive } from "@base-ui/react/navigation-menu";
import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus, popup } from "@/registry/paradise/lib/look";

const top = cn(
  "group/nav flex h-(--h-md) cursor-pointer items-center gap-1 rounded-(--r-control) px-3 text-(length:--fs-control) font-semibold text-foreground no-underline transition-colors duration-(--m-fast) select-none hover:bg-accent data-popup-open:bg-accent pointer-coarse:min-h-11 aria-[current=page]:text-link",
  focus,
  "focus-visible:-outline-offset-2",
);
/** The first row of a site, with a panel of links under a word. Opening the next one slides over, it does not blink. */
export function NavigationMenu({ className, children, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root data-slot="navigation-menu" className={cn("max-w-full", className)} {...props}>
      <Primitive.List className="m-0 flex list-none gap-0.5 p-0">{children}</Primitive.List>
      <Primitive.Portal>
        <Primitive.Positioner
          sideOffset={8}
          collisionPadding={16}
          className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) before:absolute before:-top-2 before:right-0 before:left-0 before:h-2 transition-[top,left,right,bottom] duration-(--m-glide) ease-(--ease-glide) data-instant:duration-0"
        >
          <Primitive.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              popup,
              "h-(--popup-height) w-(--popup-width) overflow-hidden transition-[opacity,translate,scale,width,height] duration-[var(--m-pop),var(--m-pop),var(--m-pop),var(--m-glide),var(--m-glide)] ease-(--ease-glide)",
            )}
          >
            <Primitive.Viewport className="relative size-full overflow-hidden" />
          </Primitive.Popup>
        </Primitive.Positioner>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
export function NavigationMenuItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Primitive.Item>
      <Primitive.Trigger className={top}>
        {label}
        <Primitive.Icon className="transition-[rotate] duration-(--m-glide) ease-(--ease) data-popup-open:rotate-180">
          <IconChevronDown aria-hidden className="size-4 text-muted-foreground" />
        </Primitive.Icon>
      </Primitive.Trigger>
      <Primitive.Content className="w-[min(34rem,calc(100vw-2rem))] p-2 transition-[opacity,translate] duration-(--m-pop) ease-(--ease-glide) data-ending-style:opacity-0 data-ending-style:duration-(--m-out) data-starting-style:opacity-0 data-starting-style:data-[activation-direction=left]:-translate-x-(--m-slide) data-starting-style:data-[activation-direction=right]:translate-x-(--m-slide) data-ending-style:data-[activation-direction=left]:translate-x-(--m-slide) data-ending-style:data-[activation-direction=right]:-translate-x-(--m-slide)">
        <ul className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">{children}</ul>
      </Primitive.Content>
    </Primitive.Item>
  );
}
export function NavigationMenuCard({
  title,
  children,
  icon,
  ...props
}: Omit<Primitive.Link.Props, "title"> & { title: string; icon?: React.ReactNode }) {
  return (
    <li>
      <Primitive.Link
        className={cn(
          "flex h-full gap-3 rounded-(--r-item) p-3 text-(length:--fs-control) no-underline transition-colors duration-(--m-fast) hover:bg-accent [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-link",
          focus,
          "focus-visible:-outline-offset-2",
        )}
        {...props}
      >
        {icon}
        <span>
          <span className="block font-semibold">{title}</span>
          <span className="block text-(length:--fs-small) text-muted-foreground">{children}</span>
        </span>
      </Primitive.Link>
    </li>
  );
}
export function NavigationMenuLink({ className, ...props }: Primitive.Link.Props) {
  return (
    <Primitive.Item>
      <Primitive.Link className={cn(top, className)} {...props} />
    </Primitive.Item>
  );
}
