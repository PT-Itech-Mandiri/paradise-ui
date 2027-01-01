import * as React from "react";
import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import { LoadingOutline } from "@/registry/paradise/ui/loading-outline";

const STEPS = [undefined, 20, 45, 70, 90] as const;
/** In an app it stands over everything, as the last thing in the root, until the first data is there. */
export default function Demo() {
  const [step, setStep] = React.useState(0);
  return (
    <View style={{ gap: 16 }}>
      <View style={{ height: 520, justifyContent: "center", alignItems: "center" }}>
        <Button variant="outline" onPress={() => setStep(0)}>
          Show it again
        </Button>
        <LoadingOutline
          name="Order desk"
          label="Fetching your work"
          value={STEPS[step]}
          done={step >= STEPS.length}
        />
      </View>
      <Button disabled={step >= STEPS.length} onPress={() => setStep(step + 1)}>
        One step further
      </Button>
    </View>
  );
}
