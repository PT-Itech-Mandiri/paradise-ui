import { act, fireEvent, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import BoltRingDemo from "@/demos/bolt-ring";
import CountUpDemo from "@/demos/count-up";
import DrawnTickDemo from "@/demos/drawn-tick";
import GlyphDemo from "@/demos/glyph";
import MagneticPillDemo from "@/demos/magnetic-pill";
import PressCheckboxDemo from "@/demos/press-checkbox";
import SoundKeyDemo from "@/demos/sound-key";
import SpringTabsDemo from "@/demos/spring-tabs";
import StepperDemo from "@/demos/stepper";
import TactileCardDemo from "@/demos/tactile-card";
import { feelVolume, setFeelVolume } from "@/registry/paradise/lib/feel";
import { flange } from "@/registry/paradise/lib/glyphs";
import { BoltRing, crosswise } from "@/registry/paradise/ui/bolt-ring";
import { CountUp, signsOf, wheel } from "@/registry/paradise/ui/count-up";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";
import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";
import { SoundKey } from "@/registry/paradise/ui/sound-key";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";
import { Stepper } from "@/registry/paradise/ui/stepper";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";
import { Text } from "@/registry/paradise/ui/text";
import { show } from "./look";

const DEMOS = [
  BoltRingDemo,
  CountUpDemo,
  DrawnTickDemo,
  GlyphDemo,
  MagneticPillDemo,
  PressCheckboxDemo,
  SoundKeyDemo,
  SpringTabsDemo,
  StepperDemo,
  TactileCardDemo,
];
test("the examples draw in a few looks", async () => {
  for (const Demo of DEMOS)
    for (const [style, mode, rtl] of [
      ["lobby", "light", false],
      ["steel", "dark", true],
      ["pop", "light", false],
    ] as const) {
      const r = await show(<Demo />, { style, mode }, rtl);
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
}, 120_000);

test("a counter says its number and knows where its wheels stand", async () => {
  await show(<CountUp value={12480} />);
  expect(screen.getByLabelText("12,480")).toBeTruthy();
  expect(wheel(19, 1)).toBe(1);
  expect(wheel(19.5, 1)).toBeCloseTo(1.5);
  const percent = new Intl.NumberFormat("en", { style: "percent" });
  expect(signsOf(0.83, percent).digits).toBe(83);
  // Without `formatToParts`, as on an iPhone.
  const bare = new Intl.NumberFormat("en", { minimumFractionDigits: 1 });
  Object.defineProperty(bare, "formatToParts", { value: undefined });
  expect(signsOf(1234.5, bare)).toMatchObject({ small: 1, digits: 12345 });
});
test("a glyph with a label is an image", async () => {
  await show(<Glyph icon={flange} label="Flange" />);
  expect(screen.getByRole("image", { name: "Flange" })).toBeTruthy();
});
test("a press checkbox changes, and a disabled one stays", async () => {
  const changed = jest.fn();
  const r = await show(<PressCheckbox label="Lock" onCheckedChange={changed} />);
  const box = screen.getByRole("checkbox", { name: "Lock" });
  expect(box).not.toBeChecked();
  await fireEvent.press(box);
  expect(changed).toHaveBeenLastCalledWith(true);
  expect(box).toBeChecked();
  await r.unmount();
  await show(<PressCheckbox label="Lock" disabled onCheckedChange={changed} />);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Lock" }));
  expect(changed).toHaveBeenCalledTimes(1);
});
test("a stepper goes back to a step that is done", async () => {
  const go = jest.fn();
  await show(<Stepper steps={[{ label: "One" }, { label: "Two" }]} current={1} onStep={go} />);
  await fireEvent.press(screen.getByRole("button", { name: "One (done)" }));
  expect(go).toHaveBeenCalledWith(0);
});
test("spring tabs choose one", async () => {
  const changed = jest.fn();
  await show(
    <SpringTabs
      label="Places"
      onValueChange={changed}
      options={[
        { value: "a", label: "Trails" },
        { value: "b", label: "Lakes", badge: 3 },
      ]}
    />,
  );
  expect(screen.getByRole("tab", { name: "Trails" })).toBeSelected();
  await fireEvent.press(screen.getByRole("tab", { name: "Lakes, 3" }));
  expect(changed).toHaveBeenCalledWith("b");
  expect(screen.getByRole("tab", { name: "Lakes, 3" })).toBeSelected();
});
test("the key turns the haptics off and on and sets how strong", async () => {
  await show(<SoundKey />);
  await fireEvent.press(screen.getByRole("switch", { name: "Haptics on" }));
  expect(feelVolume()).toBe("off");
  await fireEvent.press(screen.getByRole("switch", { name: "Turn haptics on" }));
  expect(feelVolume()).toBe("normal");
  await fireEvent.press(screen.getByRole("radio", { name: "Strong" }));
  expect(feelVolume()).toBe("loud");
  expect(screen.getByRole("radio", { name: "Strong" })).toBeChecked();
  expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Rigid);
  await act(async () => setFeelVolume("normal"));
});
test("a card with a press is one button", async () => {
  const press = jest.fn();
  const r = await show(
    <TactileCard onPress={press} accessibilityLabel="Trip">
      <Text>Lake</Text>
    </TactileCard>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Trip" }));
  expect(press).toHaveBeenCalled();
  await r.unmount();
  await show(
    <TactileCard>
      <Text>Lake</Text>
    </TactileCard>,
  );
  expect(screen.queryByRole("button")).toBeNull();
});
test("a pill says whether it is chosen", async () => {
  const press = jest.fn();
  await show(
    <MagneticPill selected onPress={press}>
      Quiet
    </MagneticPill>,
  );
  const pill = screen.getByRole("button", { name: "Quiet" });
  expect(pill).toBeSelected();
  await fireEvent.press(pill);
  expect(press).toHaveBeenCalled();
});
test("a bolt ring says how far it is and tightens crosswise", async () => {
  expect(crosswise(4)).toEqual([0, 2, 1, 3]);
  await show(<BoltRing label="Bags" value={5} max={8} />);
  expect(screen.getByRole("progressbar", { name: "Bags" })).toHaveAccessibilityValue({
    min: 0,
    max: 8,
    now: 5,
  });
});
