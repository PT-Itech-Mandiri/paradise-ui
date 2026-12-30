import { cn } from "cn";
import type * as React from "react";

/** Nothing here yet: who, why, and the one thing to do about it. */
export function Empty({
  className,
  picture,
  title,
  children,
  action,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  picture?: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-10 text-center text-(length:--fs-control)",
        className,
      )}
      {...props}
    >
      {picture && <div className="mb-3">{picture}</div>}
      <p className="text-base font-heading font-(weight:--w-title) tracking-(--track-title)">
        {title}
      </p>
      {children && (
        <p className="max-w-[44ch] leading-relaxed text-pretty text-muted-foreground">{children}</p>
      )}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
