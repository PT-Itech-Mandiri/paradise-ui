import * as React from "react";
import { Text, View } from "react-native";
import Animated from "react-native-reanimated";
import {
  LoadingGround,
  type LoadingProps,
  partOf,
  ShortBar,
  useLeaving,
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** A picture of yours over the logo, a bar, the name and what is being done. */
export function LoadingWelcome({
  logo,
  picture,
  name,
  label = "Signing you in",
  ...props
}: LoadingProps & {
  /** At most 160 points high. */
  picture?: React.ReactNode;
  /** What the app is called. */
  name?: string;
}) {
  const t = useTheme();
  const leaving = useLeaving(props.done);
  return (
    <LoadingGround label={label} {...props}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Animated.View
          style={[
            { alignItems: "center", alignSelf: "stretch", gap: 20 },
            leaving({ scale: 2.4, opacity: 0 }, 300, 0),
          ]}
        >
          {picture && (
            <View
              style={{
                width: 160,
                height: 160,
                marginBottom: -8,
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              {picture}
            </View>
          )}
          <View style={{ height: 48, justifyContent: "center" }}>{logo}</View>
          <ShortBar part={partOf(props.value, props.done)} />
          <View style={{ maxWidth: 288, gap: 6 }}>
            {name && (
              <Text
                style={[
                  letters(t, { role: "title", size: 16, weight: "700", lead: 1.4 }),
                  { textAlign: "center" },
                ]}
              >
                {name}
              </Text>
            )}
            <Text
              style={[
                letters(t, { size: 14, ink: "mutedForeground", lead: 1.5 }),
                { textAlign: "center" },
              ]}
            >
              {label}
            </Text>
          </View>
        </Animated.View>
      </View>
    </LoadingGround>
  );
}
