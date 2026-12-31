import { useTheme, web } from "@/registry/paradise/lib/theme";
import { Input, type InputProps } from "@/registry/paradise/ui/input";

/** Grows with what is typed, up to 320 points. Then it scrolls. */
export function Textarea({ style, textStyle, ...props }: Omit<InputProps, "multiline">) {
  const t = useTheme();
  const least = t.size.hMd * 2.2;
  return (
    <Input
      multiline
      style={[{ minHeight: least, maxHeight: 320 }, style]}
      textStyle={[
        { paddingVertical: 10, minHeight: least - 4 },
        web({ fieldSizing: "content", resize: "none" }),
        textStyle,
      ]}
      {...props}
    />
  );
}
