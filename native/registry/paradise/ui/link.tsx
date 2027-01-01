import * as React from "react";
import {
  type GestureResponderEvent,
  Linking,
  Platform,
  Text,
  type TextProps,
  View,
} from "react-native";
import { drawAs, wordsOf } from "@/registry/paradise/lib/children";
import { IconExternalLink } from "@/registry/paradise/lib/icons";
import { TYPE } from "@/registry/paradise/lib/themes";
import { useTheme, web } from "@/registry/paradise/lib/theme";

export type LinkProps = Omit<TextProps, "onPress"> & {
  /** A browser goes there by itself. A phone hands it to the system. */
  href?: string;
  /** Runs first. `preventDefault()` keeps it from following `href`, as for a router of your own. */
  onPress?: (e: GestureResponderEvent) => void;
  /** Draws that instead, with the words and the press of this one. */
  render?: React.ReactElement;
  external?: boolean;
  quiet?: boolean;
};
/** A link in text. Like `Text` it takes the letters of the words around it. */
export function Link({
  href,
  onPress,
  render,
  external = false,
  quiet = false,
  style,
  children,
  accessibilityLabel,
  ...props
}: LinkProps) {
  const t = useTheme();
  const [down, setDown] = React.useState(false);
  const browser = Platform.OS === "web";
  const press = (e?: unknown) => {
    const event = e as GestureResponderEvent | undefined;
    if (event) onPress?.(event);
    if (!browser && href && !event?.defaultPrevented) void Linking.openURL(href).catch(() => {});
  };
  if (render) return drawAs(render, render, { children, onPress: press });
  const color = quiet ? t.colors.foreground : t.colors.link;
  const words = wordsOf(children);
  return (
    <Text
      accessibilityRole="link"
      accessibilityLabel={
        accessibilityLabel ?? (external && words ? `${words}, opens a new tab` : undefined)
      }
      onPress={press}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      suppressHighlighting
      style={[
        {
          color,
          textDecorationLine: !quiet || down ? "underline" : "none",
          textDecorationColor: color,
        },
        web({
          cursor: "pointer",
          textUnderlineOffset: 4,
          textDecorationThickness: down ? 2 : 1,
          outlineColor: t.colors.ring,
        }),
        style,
      ]}
      {...web(
        href ? { href, hrefAttrs: external ? { target: "_blank", rel: "noreferrer" } : {} } : {},
      )}
      {...props}
    >
      {children}
      {external && (
        // A space that does not break keeps the sign on the line of the last word.
        <>
          {"\u00a0"}
          <View {...web({ style: { display: "inline-block", verticalAlign: "middle" } })}>
            <IconExternalLink color={color} size={TYPE.body.size * 0.9} />
          </View>
        </>
      )}
    </Text>
  );
}
