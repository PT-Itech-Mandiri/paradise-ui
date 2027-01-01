import { Text as Plain, type TextProps } from "react-native";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";
import type { Role } from "@/registry/paradise/lib/themes";

const HEADS = new Set<Role>(["display", "title", "heading", "subheading"]);
/** Words by what they are: a title, text to read, a caption, a part number. Titles are headings for a screen reader. */
export function Text({
  role = "body",
  ink = "foreground",
  style,
  ...props
}: Omit<TextProps, "role"> & { role?: Role; ink?: Colour }) {
  const t = useTheme();
  return (
    <Plain
      accessibilityRole={HEADS.has(role) ? "header" : undefined}
      style={[letters(t, { role, ink }), style]}
      {...props}
    />
  );
}
