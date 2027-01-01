"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { IconLayoutSidebar, IconMenu2 } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useMedia } from "@/registry/paradise/hooks/use-media";
import { Glide, over, play } from "@/registry/paradise/lib/motion";
import { Drawer, DrawerContent, DrawerTitle } from "@/registry/paradise/ui/drawer";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Tooltip } from "@/registry/paradise/ui/tooltip";

type State = {
  narrow: boolean;
  setNarrow: (narrow: boolean) => void;
  phone: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
};
const Context = React.createContext<State | null>(null);
export function useSidebar() {
  const state = React.use(Context);
  if (!state) throw new Error("useSidebar needs a SidebarProvider above it");
  return state;
}
/** Holds the page and its sidebar. On a phone the sidebar is a drawer, wide it folds to a row of icons. */
export function SidebarProvider({
  defaultNarrow = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { defaultNarrow?: boolean }) {
  const [narrow, setNarrow] = React.useState(defaultNarrow);
  const [open, setOpen] = React.useState(false);
  const phone = useMedia("(max-width: 767px)");
  const state = React.useMemo(
    () => ({ narrow, setNarrow, phone, open, setOpen }),
    [narrow, phone, open],
  );
  const box = React.useRef<HTMLDivElement>(null);
  const under = React.useRef<HTMLSpanElement>(null);
  const edge = React.useRef<number | null>(null);
  const run = React.useRef<Animation>(null);
  // The page is laid out once, for the new width, and then glides there over the sidebar. A width that changes in every frame
  // would lay out a whole table sixty times a second.
  React.useLayoutEffect(() => {
    const page = box.current?.querySelector<HTMLElement>(":scope > [data-slot=sidebar] + *");
    if (!box.current || !under.current || !page) return;
    const now = page.offsetLeft;
    const seen = run.current ? new DOMMatrixReadOnly(getComputedStyle(page).transform).m41 : 0;
    const by = edge.current === null ? 0 : edge.current + seen - now;
    edge.current = now;
    if (Math.abs(by) < 1) return;
    const floor = under.current;
    const rest = () => {
      run.current = null;
      floor.hidden = true;
      delete page.dataset.moving;
    };
    const before = run.current;
    run.current = null;
    before?.cancel();
    const a = play(page, [{ transform: `translateX(${by}px)` }, { transform: "none" }]);
    if (!a) return rest();
    run.current = a;
    // Written on the two elements themselves. A mark on the root that styles what is under it would make the browser work out
    // the styles of the whole page again, twice. A page that is moved lies over the sidebar already, so it only needs a ground.
    floor.style.width = `${Math.max(now, now + by)}px`;
    floor.hidden = false;
    page.dataset.moving = "";
    over(a, () => run.current === a && rest());
  }, [narrow, phone]);
  return (
    <Context value={state}>
      <div
        ref={box}
        data-slot="sidebar-provider"
        className={cn(
          "relative isolate flex min-h-dvh w-full overflow-x-clip [&>[data-moving]]:bg-background [&>[data-moving]]:outline [&>[data-moving]]:outline-sidebar-border",
          className,
        )}
        {...props}
      >
        {children}
        <span
          ref={under}
          hidden
          aria-hidden
          className="absolute inset-y-0 left-0 -z-1 bg-sidebar"
        />
      </div>
    </Context>
  );
}
const ground =
  "flex flex-col bg-sidebar text-sidebar-foreground [--edge:var(--sidebar-border)] [--ring:var(--sidebar-ring)]";
export function Sidebar({
  className,
  children,
  label = "Main",
  ...props
}: React.ComponentProps<"nav"> & { label?: string }) {
  const { narrow, phone, open, setOpen } = useSidebar();
  if (phone)
    return (
      <Drawer side="left" open={open} onOpenChange={setOpen}>
        <DrawerContent
          className={cn(ground, "max-w-72 [&_[data-slot=button]]:text-sidebar-foreground")}
        >
          <DrawerTitle className="sr-only">{label}</DrawerTitle>
          <nav
            aria-label={label}
            className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3"
          >
            {children}
          </nav>
        </DrawerContent>
      </Drawer>
    );
  return (
    <nav
      aria-label={label}
      data-slot="sidebar"
      data-narrow={narrow || undefined}
      className={cn(
        ground,
        "group/sidebar isolate sticky top-0 h-dvh shrink-0 gap-1 overflow-y-auto border-r border-sidebar-border p-3 [scrollbar-width:thin]",
        narrow ? "w-[calc(var(--h-md)+1.5rem)]" : "w-60",
        className,
      )}
      {...props}
    >
      {children}
      <Glide
        to="[aria-current=page]"
        className="rounded-[min(var(--r-control),12px)] bg-sidebar-primary before:absolute before:inset-y-1.5 before:left-0 before:w-(--side-mark) before:rounded-full before:bg-primary"
      />
    </nav>
  );
}
/** Opens the drawer on a phone and folds the sidebar elsewhere. */
export function SidebarTrigger({ className }: { className?: string }) {
  const { narrow, setNarrow, phone, setOpen } = useSidebar();
  return phone ? (
    <IconButton
      label="Open the menu"
      className={cn("-ml-2", className)}
      onClick={() => setOpen(true)}
    >
      <IconMenu2 />
    </IconButton>
  ) : (
    <IconButton
      label={narrow ? "Widen the menu" : "Fold the menu"}
      aria-expanded={!narrow}
      className={cn("-ml-2 aria-expanded:bg-transparent", className)}
      onClick={() => setNarrow(!narrow)}
    >
      <IconLayoutSidebar />
    </IconButton>
  );
}
export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "mb-2 flex min-h-(--h-md) items-center gap-2.5 px-1.5 group-data-narrow/sidebar:justify-center group-data-narrow/sidebar:px-0",
        className,
      )}
      {...props}
    />
  );
}
export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto pt-3", className)} {...props} />;
}
export function SidebarGroup({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn("flex flex-col gap-0.5 not-first:mt-3", className)}
      {...props}
    >
      {label && (
        <p className="px-2.5 pb-1 text-(length:--fs-small) font-semibold opacity-75 group-data-narrow/sidebar:sr-only">
          {label}
        </p>
      )}
      {children}
    </div>
  );
}
/** A page. `render={<RouterLink />}` goes through a router. */
export function SidebarItem({
  className,
  icon,
  active = false,
  badge,
  children,
  render,
  ...props
}: useRender.ComponentProps<"a"> & {
  icon: React.ReactNode;
  active?: boolean;
  badge?: React.ReactNode;
  children: string;
}) {
  const { narrow, phone, setOpen } = useSidebar();
  const small = narrow && !phone;
  const line = useRender({
    defaultTagName: "a",
    render,
    state: { slot: "sidebar-item" },
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        "aria-label": small ? children : undefined,
        onClick: () => phone && setOpen(false),
        className: cn(
          "relative flex min-h-(--h-item) cursor-pointer items-center gap-2.5 rounded-[min(var(--r-control),12px)] px-2.5 text-(length:--fs-control) font-medium text-inherit no-underline transition-colors duration-(--m-fast) hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring pointer-coarse:min-h-11 [&_svg]:size-5 [&_svg]:shrink-0",
          active &&
            "bg-sidebar-primary font-bold text-sidebar-primary-foreground focus-visible:outline-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-(--side-mark) before:rounded-full before:bg-primary group-data-glides/sidebar:bg-transparent group-data-glides/sidebar:before:hidden",
          small && "justify-center px-0",
          className,
        ),
        children: (
          <>
            {icon}
            {!small && <span className="min-w-0 flex-1 truncate">{children}</span>}
            {!small && badge}
          </>
        ),
      },
      props,
    ),
  });
  return small ? (
    <Tooltip label={children} side="right">
      {line}
    </Tooltip>
  ) : (
    line
  );
}
