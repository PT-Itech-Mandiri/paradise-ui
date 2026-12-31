"use client";
import { Toast as Primitive } from "@base-ui/react/toast";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
  IconXboxX,
} from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { Turn } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { Spinner } from "@/registry/paradise/ui/spinner";

/** Call it from anywhere: `toast.add({ title: "Saved", type: "success" })`, or `toast.promise(work, { ... })`. */
export const toast = Primitive.createToastManager();
const ICON: Record<string, React.ReactNode> = {
  success: <IconCircleCheck className="text-success" />,
  error: <IconXboxX className="text-destructive" />,
  warning: <IconAlertTriangle className="text-warning" />,
  info: <IconInfoCircle className="text-info" />,
  loading: <Spinner className="text-muted-foreground" />,
};
function List() {
  const { toasts } = Primitive.useToastManager();
  return toasts.map((t) => {
    // On a phone a long text gets the whole width and the button goes under it.
    const long =
      [t.title, t.description].reduce<number>(
        (n, x) => n + (typeof x === "string" ? x.length : x ? 25 : 0),
        0,
      ) > 48;
    return (
      <Primitive.Root
        key={t.id}
        toast={t}
        swipeDirection={["right", "down"]}
        data-slot="toast"
        className={cn(
          "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] h-(--toast-h) w-full origin-bottom rounded-[min(var(--r-pop),14px)] border-(length:--bw-pop) border-solid border-edge bg-popover text-popover-foreground shadow-(--sh-pop) select-none",
          "[--gap:0.75rem] [--peek:0.7rem] [--scale:calc(max(0,1-(var(--toast-index)*0.06)))] [--toast-h:var(--toast-frontmost-height,var(--toast-height))] data-expanded:[--toast-h:var(--toast-height)]",
          "[--y:calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-((1-var(--scale))*var(--toast-h)))] data-expanded:[--scale:1] data-expanded:[--y:calc(var(--toast-offset-y)*-1-var(--toast-index)*var(--gap)+var(--toast-swipe-movement-y))]",
          "[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--y))_scale(var(--scale))] transition-[transform,opacity,height] duration-[calc(var(--m-box)*1.2)] ease-(--ease-glide) data-ending-style:duration-(--m-box)",
          "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full",
          "data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translateY(calc(var(--m-away)*1.2))] data-ending-style:opacity-0 [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(var(--m-away)*1.2))]",
          "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+120%))_translateY(var(--y))] data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+120%))]",
          focus,
        )}
      >
        <Primitive.Content
          className={cn(
            "flex h-full items-start gap-3 overflow-hidden p-3.5 transition-opacity duration-(--m-pop) data-behind:opacity-0 data-expanded:opacity-100 [&_svg]:size-5 [&_svg]:shrink-0",
            long && "max-sm:flex-wrap",
          )}
        >
          {t.type && (
            <Turn way="pop" on={t.type} className="flex">
              {ICON[t.type]}
            </Turn>
          )}
          <div className="min-w-0 flex-1 wrap-anywhere text-(length:--fs-control)">
            <Primitive.Title className="leading-5 font-semibold" />
            <Primitive.Description className="leading-snug text-muted-foreground" />
          </div>
          <Primitive.Action
            render={<Button variant="outline" size="sm" />}
            className={cn(
              "-my-1",
              long && "max-sm:order-last max-sm:my-0 max-sm:ml-8 max-sm:basis-[calc(100%-2rem)]",
            )}
          />
          <Primitive.Close
            render={<Button variant="ghost" size="icon-sm" />}
            aria-label="Dismiss"
            className="-my-1.5 -mr-1.5 text-muted-foreground"
          >
            <IconX aria-hidden />
          </Primitive.Close>
        </Primitive.Content>
      </Primitive.Root>
    );
  });
}
/** Once, near the root of the app. */
export function Toaster({ limit = 4, timeout = 5000 }: { limit?: number; timeout?: number }) {
  return (
    <Primitive.Provider toastManager={toast} limit={limit} timeout={timeout}>
      <Primitive.Portal>
        <Primitive.Viewport className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-70 sm:right-6 sm:bottom-6 sm:left-auto sm:w-92">
          <List />
        </Primitive.Viewport>
      </Primitive.Portal>
    </Primitive.Provider>
  );
}
