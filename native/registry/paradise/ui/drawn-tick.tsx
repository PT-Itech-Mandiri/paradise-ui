import { DrawnTick as Tick } from "@/registry/paradise/lib/push";
import { useTheme } from "@/registry/paradise/lib/theme";

/** A tick that is drawn from left to right. Without a `color` it takes the one of the words. */
export function DrawnTick({
  on,
  size = 20,
  color,
}: {
  on: boolean;
  size?: number;
  color?: string;
}) {
  const t = useTheme();
  return <Tick on={on} size={size} color={color ?? t.colors.foreground} />;
}
