import * as React from "react";
import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import { Stepper } from "@/registry/paradise/ui/stepper";

const STEPS = [{ label: "Guests" }, { label: "Date" }, { label: "Confirm" }];
export default function Demo() {
  const [at, setAt] = React.useState(1);
  return (
    <View style={{ width: "100%", maxWidth: 576, gap: 24 }}>
      <Stepper steps={STEPS} current={at} onStep={setAt} />
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Button variant="outline" disabled={at === 0} onPress={() => setAt(at - 1)}>
          Back
        </Button>
        <Button disabled={at === STEPS.length} onPress={() => setAt(at + 1)}>
          {at >= STEPS.length - 1 ? "Send" : "Next"}
        </Button>
      </View>
    </View>
  );
}
