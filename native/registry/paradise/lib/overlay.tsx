import * as React from "react";
import { Modal, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useTheme, web } from "@/registry/paradise/lib/theme";

/**
 * A window of the phone lies over everything, also over the messages of the app. So the messages ask here which window is on top
 * and are drawn there.
 */
let Layer: React.ComponentType | null = null;
let hosts: string[] = [];
const listeners = new Set<() => void>();
const changed = () => {
  for (const l of listeners) l();
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** Gives what has to lie over every window. The toasts do this. */
export function useTopLayer(component: React.ComponentType) {
  React.useEffect(() => {
    Layer = component;
    changed();
    return () => {
      Layer = null;
      changed();
    };
  }, [component]);
}
export function TopLayer() {
  const id = React.useId();
  const top = React.useSyncExternalStore(
    subscribe,
    () => hosts.at(-1),
    () => undefined,
  );
  const Now = React.useSyncExternalStore(
    subscribe,
    () => Layer,
    () => null,
  );
  React.useEffect(() => {
    hosts = [...hosts, id];
    changed();
    return () => {
      hosts = hosts.filter((h) => h !== id);
      changed();
    };
  }, [id]);
  return top === id && Now ? <Now /> : null;
}
/** The window a dialog, a sheet or a menu opens in. The back button of Android and Escape close it. */
export function Overlay({
  shown,
  onClose,
  title,
  children,
}: {
  shown: boolean;
  onClose: () => void;
  /** The id of the words that name it, for a browser. */
  title?: string;
  children: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <Modal
      visible={shown}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      supportedOrientations={["portrait", "landscape"]}
      {...web({ "aria-labelledby": title })}
    >
      <GestureHandlerRootView style={StyleSheet.absoluteFill}>
        <View
          style={{ flex: 1, direction: t.rtl ? "rtl" : "ltr" }}
          {...web({ dir: t.rtl ? "rtl" : "ltr" })}
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
        >
          {children}
        </View>
        <TopLayer />
      </GestureHandlerRootView>
    </Modal>
  );
}
