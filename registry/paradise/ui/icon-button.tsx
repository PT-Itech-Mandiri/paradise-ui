import type * as React from "react";
import { Button } from "@/registry/paradise/ui/button";

/** A button that is only a picture. The label is read aloud. */
export function IconButton({
  label,
  size = "icon",
  variant = "ghost",
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return <Button aria-label={label} size={size} variant={variant} {...props} />;
}
