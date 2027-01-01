/** The colours of the menus at the edge of an app, the sidebar and the bottom bar: the `--sidebar-*` tokens of the web. */
import { useTheme } from "@/registry/paradise/lib/theme";

export function useSide() {
  const { colors: c, line } = useTheme();
  return {
    back: c.sidebar,
    ink: c.sidebarForeground,
    primary: c.sidebarPrimary,
    primaryInk: c.sidebarPrimaryForeground,
    accent: c.sidebarAccent,
    accentInk: c.sidebarAccentForeground,
    border: c.sidebarBorder,
    ring: c.sidebarRing,
    /** The width of the line beside the page that is open. */
    mark: line.side,
  };
}
