import * as React from "react";
import { ScrollView } from "react-native";
import { ColorPicker } from "@/registry/paradise/ui/color-picker";

const SWATCHES = [
  { value: "#c62828", label: "Red" },
  { value: "#ef6c00", label: "Orange" },
  { value: "#f9a825", label: "Yellow" },
  { value: "#2e7d32", label: "Green" },
  { value: "#00838f", label: "Teal" },
  { value: "#1565c0", label: "Blue" },
  { value: "#6a1b9a", label: "Purple" },
  { value: "#455a64", label: "Slate" },
];
export default function Demo() {
  const [colour, setColour] = React.useState("#1565c0");
  return (
    <ScrollView
      contentContainerStyle={{ alignItems: "center" }}
      keyboardShouldPersistTaps="handled"
    >
      <ColorPicker
        label="Label colour"
        value={colour}
        onValueChange={setColour}
        swatches={SWATCHES}
      />
    </ScrollView>
  );
}
