import { cn } from "cn";
import type * as React from "react";
import { Avatar } from "@/registry/paradise/ui/avatar";

/** A remark under a piece of work. Replies go inside it. */
export function Comment({
  name,
  role,
  time,
  children,
  actions,
  replies,
  className,
  ...props
}: Omit<React.ComponentProps<"article">, "role"> & {
  name: string;
  role?: string;
  time: string;
  actions?: React.ReactNode;
  replies?: React.ReactNode;
}) {
  return (
    <article
      data-slot="comment"
      aria-label={`Comment by ${name}`}
      className={cn("grid grid-cols-[auto_1fr] gap-x-3 text-(length:--fs-control)", className)}
      {...props}
    >
      <Avatar name={name} />
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{name}</span>
          <span className="text-(length:--fs-small) text-muted-foreground">
            {role && `${role} · `}
            {time}
          </span>
        </p>
        <div className="mt-0.5 leading-relaxed wrap-break-word">{children}</div>
        {actions && <div className="mt-1 -ml-2 flex flex-wrap gap-1">{actions}</div>}
        {replies && (
          <div className="mt-3 flex flex-col gap-4 border-l-2 border-border pl-4">{replies}</div>
        )}
      </div>
    </article>
  );
}
