"use client";
import { ContextMenu as Primitive } from "@base-ui/react/context-menu";
import { cn } from "cn";
import { itemBox, itemGround, popup } from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";

/** The menu of the right mouse button, or of a long press. Its lines are those of `menu`. */
export const ContextMenu = Primitive.Root;
export function ContextMenuTrigger({ className, ...props }: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none [-webkit-touch-callout:none]", className)}
      {...props}
    />
  );
}
export function ContextMenuContent({ className, children, ...props }: Primitive.Popup.Props) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner className="isolate z-50 outline-none">
        <Primitive.Popup
          data-slot="context-menu-content"
          className={cn(
            popup,
            itemBox,
            "max-h-(--available-height) min-w-48 overflow-y-auto p-1",
            className,
          )}
          {...props}
        >
          {children}
          <Glide list to="[data-highlighted]" className={itemGround} />
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuSeparator as ContextMenuSeparator,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
} from "@/registry/paradise/ui/menu";
