import type * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import { IconPlus } from "@/registry/paradise/lib/icons";
import { web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Menu, MenuContent, MenuTrigger } from "@/registry/paradise/ui/menu";
import { Tag, TagList } from "@/registry/paradise/ui/tag";

/** What narrows a list, in one line: the chips, `FilterAdd` and `FilterClear`. The app holds which filters there are. */
export function FilterBar({ label = "Filters", style, ...props }: ViewProps & { label?: string }) {
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "group", dataSet: { slot: "filter-bar" } })}
      style={[
        {
          alignSelf: "stretch",
          minWidth: 0,
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
        },
        style,
      ]}
      {...props}
    />
  );
}
/** The chips that are on. Give each a key; the ones behind a removed one close up. */
export function FilterChips({ style, ...props }: ViewProps) {
  return <TagList style={[{ flexShrink: 1, maxWidth: "100%" }, style]} {...props} />;
}
/** One filter: what it looks at and what it wants. */
export function FilterChip({
  name,
  value,
  ...props
}: Omit<React.ComponentProps<typeof Tag>, "children" | "removeLabel"> & {
  name: string;
  value: string;
}) {
  return (
    <Tag removeLabel={`Remove filter ${name}: ${value}`} {...props}>
      {`${name}: ${value}`}
    </Tag>
  );
}
/** A button with a menu of what can still be filtered. The children are menu items or submenus. */
export function FilterAdd({
  label = "Add filter",
  children,
  disabled,
}: {
  label?: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            {...web({ dataSet: { filterAdd: "true" } })}
          />
        }
      >
        <IconPlus />
        {label}
      </MenuTrigger>
      <MenuContent align="start">{children}</MenuContent>
    </Menu>
  );
}
type Found = {
  closest?: (s: string) => { querySelector: (s: string) => { focus?: () => void } | null } | null;
};
/** Takes every filter away. It goes with them, so the keys go on at `FilterAdd`. */
export function FilterClear({
  children = "Clear all",
  onPress,
  style,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "style"> & { style?: StyleProp<ViewStyle> }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      style={style}
      {...props}
      onPress={(e) => {
        (e?.currentTarget as unknown as Found | undefined)
          ?.closest?.('[data-slot="filter-bar"]')
          ?.querySelector("[data-filter-add]")
          ?.focus?.();
        onPress?.(e);
      }}
    >
      {children}
    </Button>
  );
}
