import * as React from "react";
import { Text, useWindowDimensions, View, type ViewProps } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Facts with their names. `columns` puts them beside each other where there is room. */
export function DescriptionList({
  items,
  columns = 1,
  style,
  ...props
}: Omit<ViewProps, "children"> & {
  items: readonly { term: string; value: React.ReactNode }[];
  columns?: 1 | 2 | 3;
}) {
  const t = useTheme();
  const wide = useWindowDimensions().width;
  const across = columns === 1 || wide < 640 ? 1 : wide < 1024 ? 2 : columns;
  const single = columns === 1;
  return (
    <View
      role="list"
      style={[
        !single && { flexDirection: "row", flexWrap: "wrap", columnGap: 24, rowGap: 16 },
        { minWidth: 0 },
        style,
      ]}
      {...props}
    >
      {items.map((item, i) => {
        const none = item.value === "" || item.value == null;
        const plain = typeof item.value !== "object" || none;
        const value = letters(t, {
          size: t.size.fsControl,
          weight: "500",
          ink: none ? "mutedForeground" : "foreground",
        });
        return (
          <View
            key={item.term}
            role="listitem"
            // A fact in words is read with its name, in one go.
            accessible={plain}
            accessibilityLabel={plain ? `${item.term}: ${none ? "none" : item.value}` : undefined}
            style={[
              single && {
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                minHeight: t.size.hItem,
                paddingVertical: 6,
                borderBottomWidth: i === items.length - 1 ? 0 : 1,
                borderColor: t.colors.border,
              },
              !single &&
                (across > 1 ? { flexBasis: `${92 / across}%`, flexGrow: 1 } : { width: "100%" }),
            ]}
          >
            <Text
              style={[
                letters(t, {
                  size: single ? t.size.fsControl : t.size.fsSmall,
                  ink: "mutedForeground",
                }),
                single && { flex: 2, minWidth: 0 },
              ]}
            >
              {item.term}
            </Text>
            <View style={single && { flex: 3, minWidth: 0 }}>
              {plain ? (
                <Text style={[value, { fontVariant: ["tabular-nums"] }]}>
                  {none ? "–" : item.value}
                </Text>
              ) : (
                item.value
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
