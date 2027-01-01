import * as React from "react";
import { View } from "react-native";
import { Checkbox, CheckboxGroup } from "@/registry/paradise/ui/checkbox";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";

const PAPERS = ["Mill certificate", "Packing list", "Inspection report"];
export default function Demo() {
  const [on, setOn] = React.useState(["Mill certificate"]);
  return (
    <View style={{ gap: 2 }}>
      <FieldItem>
        <Checkbox
          checked={on.length === PAPERS.length}
          indeterminate={on.length > 0 && on.length < PAPERS.length}
          onCheckedChange={(all) => setOn(all ? PAPERS : [])}
        />
        <FieldLabel>All papers</FieldLabel>
      </FieldItem>
      <CheckboxGroup
        value={on}
        onValueChange={setOn}
        accessibilityLabel="Papers"
        style={{ paddingStart: 28, gap: 2 }}
      >
        {PAPERS.map((p) => (
          <FieldItem key={p}>
            <Checkbox value={p} />
            <FieldLabel>{p}</FieldLabel>
          </FieldItem>
        ))}
      </CheckboxGroup>
      <FieldItem disabled>
        <Checkbox />
        <FieldLabel>Paint report, not for this steel</FieldLabel>
      </FieldItem>
    </View>
  );
}
