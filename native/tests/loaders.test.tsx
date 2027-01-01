import { screen } from "@testing-library/react-native";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import DotsDemo from "@/demos/loader-dots";
import FittingDemo from "@/demos/loader-fitting";
import GaugeDemo from "@/demos/loader-gauge";
import KawungDemo from "@/demos/loader-kawung";
import LoopDemo from "@/demos/loader-loop";
import NutDemo from "@/demos/loader-nut";
import WheelDemo from "@/demos/loader-wheel";
import { LoaderGauge } from "@/registry/paradise/ui/loader-gauge";
import { show } from "./look";

test("the drawn loaders are the ones of shared/loaders", () => {
  execFileSync(process.execPath, [join(__dirname, "../tools/loaders.mts"), "check"]);
});
test("each draws, light and dark, and says that it is busy", async () => {
  for (const Demo of [DotsDemo, FittingDemo, GaugeDemo, KawungDemo, LoopDemo, NutDemo, WheelDemo])
    for (const mode of ["light", "dark"] as const) {
      const r = await show(<Demo />, { mode });
      expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(1);
      await r.unmount();
    }
});
test("a gauge says how far it is", async () => {
  await show(<LoaderGauge value={65} label="Reading" />);
  expect(screen.getByRole("progressbar", { name: "Reading" })).toHaveAccessibilityValue({
    min: 0,
    max: 100,
    now: 65,
  });
});
