import { Separator as Primitive } from "@base-ui/react/separator";
import { cn } from "cn";

export function Separator({
  className,
  orientation = "horizontal",
  label,
  ...props
}: Primitive.Props & { label?: string }) {
  const line = (
    <Primitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch",
        label ? "flex-1" : className,
      )}
      {...props}
    />
  );
  if (!label) return line;
  return (
    <div
      className={cn(
        "flex items-center gap-3 text-(length:--fs-small) text-muted-foreground",
        className,
      )}
    >
      {line}
      <span>{label}</span>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  );
}
