import type * as React from "react";
import {
  type GestureResponderEvent,
  Platform,
  Text,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Link } from "@/registry/paradise/ui/link";

type Crumb = {
  label: string;
  href?: string;
  onPress?: (e: GestureResponderEvent) => void;
  render?: React.ReactElement;
};
/** Where this page is. The last one is the page itself. On a phone only the page above it stands before it. */
export function Breadcrumb({
  items,
  "aria-label": label = "Breadcrumb",
  style,
  ...props
}: Omit<ViewProps, "children"> & { items: readonly Crumb[] }) {
  const t = useTheme();
  const narrow = useWindowDimensions().width < 640;
  const shown = narrow ? items.slice(-2) : items;
  const Chevron = t.rtl ? IconChevronLeft : IconChevronRight;
  const small = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "navigation" })}
      style={[{ flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 }, style]}
      {...props}
    >
      {shown.map((i, at) => {
        const last = at === shown.length - 1;
        return (
          <View
            key={i.label}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              minWidth: 0,
              // A short one stays whole, the long ones give way.
              flexShrink: i.label.length < 15 ? 0 : 1,
            }}
          >
            {at > 0 && (
              <View style={{ opacity: 0.6 }}>
                <Chevron color={t.colors.mutedForeground} size={14} />
              </View>
            )}
            <View style={{ minHeight: TOUCH, justifyContent: "center", flexShrink: 1 }}>
              {last ? (
                <Text
                  numberOfLines={1}
                  // A browser knows the current page. A phone says "selected".
                  {...(Platform.OS === "web"
                    ? web({ "aria-current": "page" })
                    : { "aria-selected": true })}
                  style={[small, { color: t.colors.foreground, fontWeight: "600" }]}
                >
                  {i.label}
                </Text>
              ) : (
                <Link
                  quiet
                  href={i.href}
                  onPress={i.onPress}
                  render={i.render}
                  numberOfLines={1}
                  // A finger gets the whole height of the row.
                  style={[small, { paddingVertical: (TOUCH - (small.lineHeight ?? 20)) / 2 }]}
                >
                  {i.label}
                </Link>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
