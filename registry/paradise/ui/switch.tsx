"use client";
import { Switch as Primitive } from "@base-ui/react/switch";
import { cn } from "cn";
import { focus, touch } from "@/registry/paradise/lib/look";

/** On or off at once, without a save button. */
export function Switch({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="switch"
      className={cn(
        "group/switch inline-flex h-[calc(var(--h-sm)*0.75)] w-[calc(var(--h-sm)*1.32)] shrink-0 cursor-pointer items-center rounded-(--r-bar) border-(length:--bw-control) border-input bg-[color-mix(in_oklab,var(--input)_82%,var(--card))] p-[2px] transition-colors duration-(--m-fast) data-checked:border-primary data-checked:bg-primary data-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50",
        focus,
        touch,
        className,
      )}
      {...props}
    >
      <Primitive.Thumb className="block aspect-square h-full rounded-(--r-bar) bg-card shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-[translate,scale,background-color] duration-(--m-glide) ease-(--ease-mark) group-active/switch:scale-90 data-checked:translate-x-[calc(var(--h-sm)*0.57)] data-checked:bg-primary-foreground" />
    </Primitive.Root>
  );
}
