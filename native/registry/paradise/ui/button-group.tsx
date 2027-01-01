import * as React from "react";
import { View, type ViewProps } from "react-native";
import { type Colour, useTheme, web } from "@/registry/paradise/lib/theme";

const DOWN: Record<string, Colour> = {
  default: "primaryHover",
  secondary: "secondaryHover",
  outline: "accent",
  ghost: "accent",
  destructive: "destructiveSoftHover",
};
/** Buttons that belong together, with one line between them. */
export function ButtonGroup({
  orientation = "horizontal",
  children,
  style,
  ...props
}: ViewProps & { orientation?: "horizontal" | "vertical" }) {
  const t = useTheme();
  const column = orientation === "vertical";
  const all = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <View
      {...web({ role: "group", "data-orientation": orientation })}
      style={[
        {
          alignSelf: "flex-start",
          flexDirection: column ? "column" : "row",
          borderRadius: t.radius.control,
          boxShadow: t.cap(t.ink.raise).up || undefined,
        },
        style,
      ]}
      {...props}
    >
      {all.map((child, i) => {
        const own = child.props as { variant?: string; style?: unknown };
        const first = i === 0;
        const last = i === all.length - 1;
        // The buttons lie flat and do not move. The group is what stands up.
        return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
          shifts: false,
          look: { backgroundColor: t.colors[DOWN[own.variant ?? "default"] ?? "accent"] },
          style: [
            own.style,
            { boxShadow: undefined },
            !first &&
              (column
                ? { marginTop: -t.line.control, borderTopStartRadius: 0, borderTopEndRadius: 0 }
                : {
                    marginStart: -t.line.control,
                    borderTopStartRadius: 0,
                    borderBottomStartRadius: 0,
                  }),
            !last &&
              (column
                ? { borderBottomStartRadius: 0, borderBottomEndRadius: 0 }
                : { borderTopEndRadius: 0, borderBottomEndRadius: 0 }),
          ],
        });
      })}
    </View>
  );
}
