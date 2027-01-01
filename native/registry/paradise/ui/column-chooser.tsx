import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { SortableList } from "@/registry/paradise/ui/sortable-list";

export type ChooserColumn = {
  id: string;
  label: string;
  hidden?: boolean;
  /** Always shown. It can still be moved. */
  locked?: boolean;
};
/**
 * Which columns a table shows, and in what order: tick to show, drag or use the grip to move. The last one that is shown
 * cannot be hidden. It is only the list, so it stands in a popover, a drawer or a page.
 */
export function ColumnChooser<Column extends ChooserColumn>({
  columns,
  onColumnsChange,
  label = "Columns",
  disabled,
  style,
}: {
  columns: readonly Column[];
  onColumnsChange: (columns: Column[]) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const shown = columns.filter((c) => !c.hidden).length;
  return (
    <SortableList
      label={label}
      style={[{ minWidth: 0 }, style]}
      items={columns}
      itemId={(c) => c.id}
      itemName={(c) => c.label}
      onItemsChange={(next) => onColumnsChange(next)}
      disabled={disabled}
    >
      {(column) => {
        const off = disabled || column.locked || (shown === 1 && !column.hidden);
        const set = (on: boolean) =>
          onColumnsChange(columns.map((c) => (c.id === column.id ? { ...c, hidden: !on } : c)));
        return (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minWidth: 0 }}>
            <Checkbox
              accessibilityLabel={column.label}
              checked={column.locked || !column.hidden}
              disabled={off}
              onCheckedChange={set}
            />
            {/* The name ticks too. A screen reader has the box, which says it. */}
            <Pressable
              accessible={false}
              importantForAccessibility="no"
              {...web({ tabIndex: -1 })}
              disabled={off}
              onPress={() => set(Boolean(column.hidden))}
              style={{ flex: 1, minWidth: 0, minHeight: TOUCH, justifyContent: "center" }}
            >
              <Text
                numberOfLines={1}
                style={letters(t, { size: t.size.fsControl, ink: "cardForeground" })}
              >
                {column.label}
              </Text>
            </Pressable>
          </View>
        );
      }}
    </SortableList>
  );
}
