import * as React from "react";
import { AccessibilityInfo, Platform, Text, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { IconAlertTriangle, IconCheck } from "@/registry/paradise/lib/icons";
import { arrives, useShown } from "@/registry/paradise/lib/open";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

export type SaveState = "clean" | "unsaved" | "saving" | "saved" | "failed";

const SAID: Record<SaveState, string> = {
  clean: "",
  unsaved: "You have unsaved changes",
  saving: "Saving",
  saved: "Saved",
  failed: "Could not save. Your changes are still here",
};
type Props = Omit<ViewProps, "children"> & {
  state: SaveState;
  onSave: () => void;
  /** Without it there is no button to throw the changes away. */
  onDiscard?: () => void;
  /** Other words for a state, such as why it failed. */
  messages?: Partial<Record<SaveState, string>>;
  saveLabel?: string;
  retryLabel?: string;
  discardLabel?: string;
};
/**
 * Stands at the foot of the page while there is something to save, and says how saving went. `clean` takes it away. The app
 * holds the state; after `saved` it goes back to `clean` when it likes. Put it under the part of the page that scrolls.
 */
export function SaveBar({
  state,
  onSave,
  onDiscard,
  messages,
  saveLabel = "Save",
  retryLabel = "Try again",
  discardLabel = "Discard",
  style,
  ...props
}: Props) {
  const t = useTheme();
  const said = messages?.[state] ?? SAID[state];
  const { shown, here } = useShown(state !== "clean", t);
  // While it goes away it still shows what it last said.
  const [last, setLast] = React.useState(state);
  if (state !== "clean" && state !== last) setLast(state);
  const now = state === "clean" ? last : state;
  const busy = now === "saving" || now === "saved";
  const ink = now === "failed" ? "destructive" : now === "saved" ? "success" : "cardForeground";
  // Android and the web read the line below by themselves. iOS has to be told.
  React.useEffect(() => {
    if (Platform.OS === "ios" && said) AccessibilityInfo.announceForAccessibility(said);
  }, [said]);
  return (
    <View
      style={[
        { width: "100%", minWidth: 0 },
        web({ position: "sticky", bottom: 0, zIndex: 20 }),
        style,
      ]}
      {...props}
    >
      {shown && (
        <Animated.View
          style={[
            moves(t, ["opacity", "transform"], t.time.pop),
            {
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              columnGap: 16,
              rowGap: 8,
              padding: 12,
              borderRadius: t.radius.box,
              borderWidth: 1,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.card,
              boxShadow: t.shadow.pop,
            },
            arrives(t, here, 1),
          ]}
        >
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            {...web({ "aria-hidden": true })}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              flexGrow: 1,
              flexBasis: 224,
              minWidth: 0,
            }}
          >
            {now === "failed" && <IconAlertTriangle color={t.colors.destructive} size={18} />}
            {now === "saved" && <IconCheck color={t.colors.success} size={18} />}
            <Text
              style={[
                letters(t, { size: t.size.fsControl, weight: "600", ink }),
                { flexShrink: 1 },
              ]}
            >
              {messages?.[now] ?? SAID[now]}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 8,
              marginStart: "auto",
            }}
          >
            {onDiscard && (
              <Button variant="ghost" disabled={busy} onPress={onDiscard}>
                {discardLabel}
              </Button>
            )}
            <Button
              loading={now === "saving"}
              accessibilityLabel={now === "saved" ? (messages?.saved ?? SAID.saved) : undefined}
              haptic={now === "saved" ? null : "press"}
              onPress={now === "saved" ? undefined : onSave}
            >
              {now === "saved" ? <IconCheck /> : now === "failed" ? retryLabel : saveLabel}
            </Button>
          </View>
        </Animated.View>
      )}
      {/* Always in the page, or the first words would not be read. */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}
      >
        <Text
          accessibilityLiveRegion="polite"
          {...web({ role: "status" })}
          style={{ color: "transparent", fontSize: 1 }}
        >
          {said}
        </Text>
      </View>
    </View>
  );
}
