import * as React from "react";
import { View } from "react-native";
import { IconBox } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { LoadingWelcome } from "@/registry/paradise/ui/loading-welcome";

const STEPS = [undefined, 20, 45, 70, 90] as const;
/** In an app it stands over everything, as the last thing in the root, until the first data is there. */
export default function Demo() {
  const t = useTheme();
  const [step, setStep] = React.useState(0);
  return (
    <View style={{ gap: 16 }}>
      <View style={{ height: 520, justifyContent: "center", alignItems: "center" }}>
        <Button variant="outline" onPress={() => setStep(0)}>
          Show it again
        </Button>
        <LoadingWelcome
          logo={<IconBox size={40} color={t.colors.link} />}
          picture={<IconBox size={120} color={t.colors.primary} />}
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
