import * as React from "react";
import { type StyleProp, Text, useWindowDimensions, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme } from "@/registry/paradise/lib/theme";
import { SelectField } from "@/registry/paradise/ui/select";

/** First, last, and those near the current page. Always as many places, so the numbers and arrows stay under the thumb. */
export function pageList(
  page: number,
  pages: number,
  places: 5 | 7 = 7,
): (number | "gap-start" | "gap-end")[] {
  if (pages <= places) return Array.from({ length: pages }, (_, i) => i + 1);
  const row = places - 2;
  const side = (places - 5) / 2;
  const near = row - side;
  if (page <= near) return [...Array.from({ length: row }, (_, i) => i + 1), "gap-end", pages];
  if (page > pages - near)
    return [1, "gap-start", ...Array.from({ length: row }, (_, i) => pages - row + 1 + i)];
  const middle = Array.from({ length: side * 2 + 1 }, (_, i) => page - side + i);
  return [1, "gap-start", ...middle, "gap-end", pages];
}
/** The pages of a list, by number. Every one is 44 points to touch, so a phone shows five and a tablet seven. */
export function Pagination({
  page,
  total,
  size,
  onPageChange,
  onSizeChange,
  sizes = [10, 25, 50],
  noun = "rows",
  style,
}: {
  page: number;
  total: number;
  /** How many on a page. */
  size: number;
  onPageChange: (page: number) => void;
  /** Offers how many on a page. Not on a narrow screen, as on the web. */
  onSizeChange?: (size: number) => void;
  sizes?: readonly number[];
  /** What is counted, as more than one. */
  noun?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [wide, setWide] = React.useState<number | null>(null);
  const pages = Math.max(1, Math.ceil(total / size));
  const choosable = useWindowDimensions().width >= 640;
  const cell = Math.max(TOUCH, 24 + String(pages).length * 9);
  const fits = (places: number) => wide === null || wide >= TOUCH * 2 + places * cell;
  const roomy = wide !== null && wide >= 560;
  const open = fits(Math.min(pages, 5));
  const list = open ? pageList(page, pages, roomy ? 7 : 5) : [page];
  const words = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  const number = letters(t, { size: t.size.fsSmall, weight: "600" });
  const drawn = Math.min(t.size.hSm, TOUCH);
  const count = (n: number) => n.toLocaleString("en");
  const arrow = (label: string, to: number, icon: React.ReactNode) => (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={to < 1 || to > pages}
      height={TOUCH}
      shifts={false}
      haptic="tick"
      look={{ opacity: 0.6 }}
      onPress={() => onPageChange(to)}
      style={{ width: TOUCH, height: TOUCH, alignItems: "center", justifyContent: "center" }}
    >
      {dressed(icon, { color: t.colors.foreground, size: 20, text: number })}
    </Press>
  );
  const [Back, On] = t.rtl
    ? [IconChevronRight, IconChevronLeft]
    : [IconChevronLeft, IconChevronRight];
  return (
    <View
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[
        {
          alignSelf: "stretch",
          flexDirection: roomy ? "row-reverse" : "column",
          alignItems: roomy ? "center" : "stretch",
          justifyContent: "space-between",
          columnGap: 16,
          rowGap: 2,
        },
        style,
      ]}
    >
      <View
        role="navigation"
        accessibilityLabel="Pages"
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
      >
        {arrow("Previous page", page - 1, <Back />)}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {list.map((p) => {
            if (typeof p !== "number")
              return (
                <Text
                  key={p}
                  accessible={false}
                  aria-hidden
                  style={[words, { width: cell, textAlign: "center" }]}
                >
                  …
                </Text>
              );
            const on = p === page;
            return (
              <Press
                key={p}
                accessibilityRole="button"
                accessibilityLabel={`Page ${p}`}
                accessibilityState={{ selected: on }}
                {...(on && { "aria-current": "page" })}
                height={TOUCH}
                shifts={false}
                haptic={on ? null : "tick"}
                look={{ opacity: 0.6 }}
                onPress={() => on || onPageChange(p)}
                style={{
                  width: cell,
                  minHeight: TOUCH,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    minWidth: drawn,
                    minHeight: drawn,
                    paddingHorizontal: 6,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: t.radius.control,
                    borderWidth: t.line.control,
                    borderColor: on ? t.colors.edge : "transparent",
                    backgroundColor: on ? t.colors.secondary : "transparent",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    // Five numbers have to stay beside each other.
                    maxFontSizeMultiplier={1.4}
                    style={[
                      number,
                      {
                        color: on ? t.colors.secondaryForeground : t.colors.foreground,
                        fontVariant: ["tabular-nums"],
                      },
                    ]}
                  >
                    {p}
                  </Text>
                </View>
              </Press>
            );
          })}
          {!open && <Text style={[words, { paddingEnd: 8 }]}>{`of ${pages}`}</Text>}
        </View>
        {arrow("Next page", page + 1, <On />)}
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: roomy ? "flex-start" : "center",
          gap: 12,
        }}
      >
        <Text aria-live="polite" style={[words, { fontVariant: ["tabular-nums"] }]}>
          {total
            ? `${count((page - 1) * size + 1)}–${count(Math.min(page * size, total))} of ${count(total)} ${total === 1 ? noun.replace(/s$/, "") : noun}`
            : `No ${noun}`}
        </Text>
        {onSizeChange && choosable && (
          <SelectField
            size="sm"
            accessibilityLabel={`${noun} on a page`}
            style={{ width: 124 }}
            value={String(size)}
            onValueChange={(v) => onSizeChange(Number(v))}
            options={[...new Set([...sizes, size])]
              .sort((a, b) => a - b)
              .map((n) => ({ value: String(n), label: `${n} / page` }))}
          />
        )}
      </View>
    </View>
  );
}
