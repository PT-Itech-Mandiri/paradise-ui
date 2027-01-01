import { seen } from "@/registry/paradise/lib/colour";
import type { Theme } from "@/registry/paradise/lib/theme";
import type { Colour } from "@/registry/paradise/lib/themes";

/** What a table is drawn with in this style. */
export function tableLook(t: Theme) {
  const head = t.ink.thBg;
  return {
    headBack: head === "transparent" ? t.colors.card : head,
    headInk: t.ink.thInk,
    /** On every second row. */
    stripeBack: t.ink.rowAlt === "transparent" ? undefined : t.ink.rowAlt,
    cellLine: t.line.cell,
    rowLine: t.line.row,
    /** A row that is chosen. */
    chosenBack: seen(t.colors.link, 0.09),
  };
}
/**
 * The colour of a series: `chart-1` to `chart-5`, a colour of the theme, or a colour itself. Without one they go in order.
 */
export function chartColour(t: Theme, color: string | undefined, i = 0): string {
  const own = [t.colors.chart1, t.colors.chart2, t.colors.chart3, t.colors.chart4, t.colors.chart5];
  const first = t.colors.chart1;
  if (color === undefined) return own[i % own.length] ?? first;
  const n = /^chart-([1-5])$/.exec(color)?.[1];
  if (n) return own[Number(n) - 1] ?? first;
  return t.colors[color as Colour] ?? color;
}
