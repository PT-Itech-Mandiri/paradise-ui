"use client";
import { Popover as Primitive } from "@base-ui/react/popover";
import { cn } from "cn";
import { popup } from "@/registry/paradise/lib/look";
import { Room } from "@/registry/paradise/lib/motion";

export const Popover = Primitive.Root;
export const PopoverTrigger = Primitive.Trigger;
export const PopoverClose = Primitive.Close;
export function PopoverContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  children,
  ...props
}: Primitive.Popup.Props & Pick<Primitive.Positioner.Props, "side" | "align" | "sideOffset">) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <Primitive.Popup
          data-slot="popover-content"
          className={cn(
            popup,
            "max-h-(--available-height) w-72 max-w-(--available-width) overflow-y-auto p-4 data-moving:overflow-clip text-(length:--fs-control)",
            className,
          )}
          {...props}
        >
          {children}
          <Room />
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
export function PopoverTitle({ className, ...props }: Primitive.Title.Props) {
  return (
    <Primitive.Title
      data-slot="popover-title"
      className={cn("mb-1 font-heading font-(weight:--w-title)", className)}
      {...props}
    />
  );
}
export function PopoverText({ className, ...props }: Primitive.Description.Props) {
  return (
    <Primitive.Description
      data-slot="popover-text"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}
