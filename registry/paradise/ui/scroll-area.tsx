"use client";
import { ScrollArea as Primitive } from "@base-ui/react/scroll-area";
import { cn } from "cn";

const bar =
  "z-10 flex touch-none p-0.5 opacity-0 transition-opacity duration-(--m-fast) select-none data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-0 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5";
const thumb = "flex-1 rounded-(--r-bar) bg-input";
/** The browser's own scrolling with a thin bar that shows when it is needed. */
export function ScrollArea({
  className,
  children,
  label,
  ...props
}: Primitive.Root.Props & { label?: string }) {
  return (
    <Primitive.Root
      data-slot="scroll-area"
      className={cn("relative min-h-0 overflow-hidden", className)}
      {...props}
    >
      <Primitive.Viewport
        aria-label={label}
        role={label ? "region" : undefined}
        className="size-full overscroll-contain rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <Primitive.Content>{children}</Primitive.Content>
      </Primitive.Viewport>
      <Primitive.Scrollbar orientation="vertical" className={bar}>
        <Primitive.Thumb className={thumb} />
      </Primitive.Scrollbar>
      <Primitive.Scrollbar orientation="horizontal" className={bar}>
        <Primitive.Thumb className={thumb} />
      </Primitive.Scrollbar>
      <Primitive.Corner />
    </Primitive.Root>
  );
}
