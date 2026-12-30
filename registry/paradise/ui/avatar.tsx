"use client";
import { Avatar as Primitive } from "@base-ui/react/avatar";
import { cn } from "cn";
import type * as React from "react";

const TONES = [
  "bg-info-soft text-info",
  "bg-success-soft text-success",
  "bg-warning-soft text-warning",
  "bg-destructive-soft text-destructive",
];
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const SIZE = {
  sm: "size-7 text-[11px]",
  md: "size-9 text-xs",
  lg: "size-12 text-base",
  xl: "size-18 text-xl",
};
/** A face, or the first letters of the name in a colour that stays with that name. */
export function Avatar({
  className,
  name,
  src,
  size = "md",
  status,
  ...props
}: Primitive.Root.Props & {
  name: string;
  src?: string;
  size?: keyof typeof SIZE;
  status?: "online" | "away";
}) {
  const tone = Array.from(name).reduce((n, c) => n + (c.codePointAt(0) ?? 0), 0) % TONES.length;
  return (
    <Primitive.Root
      data-slot="avatar"
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      className={cn(
        "relative inline-flex shrink-0 rounded-full select-none",
        SIZE[size],
        className,
      )}
      {...props}
    >
      {src && <Primitive.Image src={src} alt="" className="size-full rounded-full object-cover" />}
      <Primitive.Fallback
        aria-hidden
        className={cn(
          "flex size-full items-center justify-center rounded-full border border-(--fill-line) font-bold",
          TONES[tone],
        )}
      >
        {initials(name)}
      </Primitive.Fallback>
      {status && (
        <span
          aria-hidden
          className={cn(
            "absolute right-0 bottom-0 size-[28%] rounded-full ring-2 ring-card",
            status === "online" ? "bg-success" : "bg-warning",
          )}
        />
      )}
    </Primitive.Root>
  );
}
/** Faces over each other, and how many more there are. */
export function AvatarGroup({
  names,
  max = 4,
  size = "md",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  names: readonly string[];
  max?: number;
  size?: keyof typeof SIZE;
}) {
  const more = names.length - max;
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex -space-x-2 *:ring-2 *:ring-card", className)}
      {...props}
    >
      {names.slice(0, max).map((n) => (
        <Avatar key={n} name={n} size={size} />
      ))}
      {more > 0 && (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-muted font-bold",
            SIZE[size],
          )}
        >
          <span aria-hidden>+{more}</span>
          <span className="sr-only">{`and ${more} more`}</span>
        </span>
      )}
    </div>
  );
}
