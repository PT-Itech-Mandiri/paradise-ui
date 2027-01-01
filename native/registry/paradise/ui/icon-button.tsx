import { Button, type ButtonProps } from "@/registry/paradise/ui/button";

/** A button that is only a picture. The label is read aloud. */
export function IconButton({
  label,
  size = "icon",
  variant = "ghost",
  ...props
}: ButtonProps & { label: string }) {
  return <Button accessibilityLabel={label} size={size} variant={variant} {...props} />;
}
