"use client";
import { Toggle as Primitive } from "@base-ui/react/toggle";
import { cn } from "cn";
import { focus, press, touch } from "@/registry/paradise/lib/look";

const SIZE = { sm: "h-(--h-sm) min-w-(--h-sm) px-2", default: "h-(--h-md) min-w-(--h-md) px-2.5" };
/** On or off, such as bold in an editor. */
export function Toggle<Value extends string>({
  className,
  size = "default",
  ...props
}: Primitive.Props<Value> & { size?: keyof typeof SIZE }) {
  return (
    <Primitive
      data-slot="toggle"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-(--r-control) border-(length:--bw-control) border-transparent text-(length:--fs-control) font-semibold text-muted-foreground select-none hover:not-data-disabled:bg-accent hover:not-data-disabled:text-foreground data-pressed:border-link data-pressed:bg-accent data-pressed:text-link data-pressed:shadow-(--sh-well) data-disabled:cursor-not-allowed data-disabled:opacity-45 [&_svg]:size-4.5",
        SIZE[size],
        focus,
        press,
        touch,
        className,
      )}
      {...props}
    />
  );
}
