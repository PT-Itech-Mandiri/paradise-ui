"use client";
import { Slider as Primitive } from "@base-ui/react/slider";
import { IconArrowsHorizontal } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { Badge } from "@/registry/paradise/ui/badge";

export type ComparePicture = { src: string; alt: string; label?: string };

/**
 * Two pictures of the same size, one over the other, and a line between them that is moved by finger, mouse or the arrow keys.
 * `value` is how much of the first one shows, from 0 to 100.
 */
export function ImageCompare({
  before,
  after,
  value,
  defaultValue = 50,
  onValueChange,
  label = "Compare the two pictures",
  className,
  ...props
}: Omit<
  Primitive.Root.Props<number>,
  "value" | "defaultValue" | "onValueChange" | "children" | "className"
> & {
  before: ComparePicture;
  after: ComparePicture;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const at = Math.min(100, Math.max(0, value ?? own));
  const picture = "pointer-events-none block size-full object-cover select-none";
  return (
    <Primitive.Root
      data-slot="slider"
      value={at}
      onValueChange={(v) => {
        setOwn(v);
        onValueChange?.(v);
      }}
      className={cn(
        "relative isolate aspect-video w-full min-w-0 overflow-hidden rounded-(--r-box) border border-edge bg-muted",
        className,
      )}
      {...props}
    >
      <img src={after.src} alt={after.alt} draggable={false} className={picture} />
      <img
        data-slot="image-compare-before"
        src={before.src}
        alt={before.alt}
        draggable={false}
        style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
        className={cn(picture, "absolute inset-0")}
      />
      {before.label && <Badge className="absolute top-2 left-2">{before.label}</Badge>}
      {after.label && <Badge className="absolute top-2 right-2">{after.label}</Badge>}
      <Primitive.Control className="absolute inset-0 flex cursor-ew-resize touch-pan-y select-none">
        <Primitive.Track className="size-full">
          <Primitive.Thumb
            aria-label={label}
            getAriaValueText={(_, v) => `${Math.round(v)}% of the first picture`}
            className="group flex h-full w-11 items-center justify-center outline-none"
          >
            <span aria-hidden className="absolute inset-y-0 w-0.5 bg-primary" />
            <span
              aria-hidden
              className="relative flex size-9 items-center justify-center rounded-full border-(length:--bw-control) border-edge bg-popover text-popover-foreground shadow-(--sh-control) transition-[scale] duration-(--m-fast) ease-(--ease) group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-ring group-data-dragging:scale-(--m-press-scale)"
            >
              <IconArrowsHorizontal className="size-4.5" />
            </span>
          </Primitive.Thumb>
        </Primitive.Track>
      </Primitive.Control>
    </Primitive.Root>
  );
}
