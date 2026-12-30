import { cn } from "cn";
import type * as React from "react";
import type { GlyphPaths } from "@/registry/paradise/lib/glyphs";

/** One of our own icons: `<Glyph icon={flange} />`. Outlined it stands beside Tabler, filled it marks what is chosen. */
export function Glyph({
  icon,
  filled = false,
  label,
  className,
  ...props
}: React.ComponentProps<"svg"> & { icon: GlyphPaths; filled?: boolean; label?: string }) {
  return (
    <svg
      data-slot="glyph"
      viewBox="-52 -52 104 104"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-6 shrink-0", className)}
      {...props}
    >
      <path d={filled ? icon.filled : icon.outline} fillRule="evenodd" />
    </svg>
  );
}
