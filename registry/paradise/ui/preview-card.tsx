"use client";
import { PreviewCard as Primitive } from "@base-ui/react/preview-card";
import { cn } from "cn";
import { focus, popup } from "@/registry/paradise/lib/look";

/** What is behind a link, for those who rest the mouse on it. */
export const PreviewCard = Primitive.Root;
export function PreviewCardTrigger({ className, ...props }: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="preview-card-trigger"
      className={cn(
        "rounded-[2px] font-semibold text-link underline decoration-1 underline-offset-4 hover:decoration-2",
        focus,
        className,
      )}
      {...props}
    />
  );
}
export function PreviewCardContent({
  className,
  side = "bottom",
  ...props
}: Primitive.Popup.Props & Pick<Primitive.Positioner.Props, "side">) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner side={side} sideOffset={8} className="isolate z-50">
        <Primitive.Popup
          data-slot="preview-card-content"
          className={cn(
            popup,
            "w-72 max-w-(--available-width) p-4 text-(length:--fs-control)",
            className,
          )}
          {...props}
        />
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
