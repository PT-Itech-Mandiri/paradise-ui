import { act, fireEvent, screen } from "@testing-library/react-native";
import BallValveDemo from "@/demos/ball-valve";
import BreakerDemo from "@/demos/breaker-panel";
import CodeLockDemo from "@/demos/code-lock";
import GuardDemo from "@/demos/guard-button";
import KeyBankDemo from "@/demos/key-bank";
import PipeFrameDemo from "@/demos/pipe-frame";
import PipeProgressDemo from "@/demos/pipe-progress";
import GaugeDemo from "@/demos/pressure-gauge";
import PullCordDemo from "@/demos/pull-cord";
import FadersDemo from "@/demos/range-faders";
import KnobDemo from "@/demos/rotary-knob";
import LeverDemo from "@/demos/throttle-lever";
import { BallValve } from "@/registry/paradise/ui/ball-valve";
import { BreakerPanel } from "@/registry/paradise/ui/breaker-panel";
import { CodeLock } from "@/registry/paradise/ui/code-lock";
import { GuardButton } from "@/registry/paradise/ui/guard-button";
import { KeyBank } from "@/registry/paradise/ui/key-bank";
import { joints } from "@/registry/paradise/ui/pipe-frame";
import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";
import { PressureGauge } from "@/registry/paradise/ui/pressure-gauge";
import { PullCord } from "@/registry/paradise/ui/pull-cord";
import { RangeFaders } from "@/registry/paradise/ui/range-faders";
import { RotaryKnob } from "@/registry/paradise/ui/rotary-knob";
import { ThrottleLever } from "@/registry/paradise/ui/throttle-lever";
import { show } from "./look";

const DEMOS = [
  BallValveDemo,
  BreakerDemo,
  CodeLockDemo,
  GuardDemo,
  KeyBankDemo,
  PipeFrameDemo,
  PipeProgressDemo,
  GaugeDemo,
  PullCordDemo,
  FadersDemo,
  KnobDemo,
  LeverDemo,
];
const layout = async () => {
  for (const node of screen.root!.queryAll((n) => Boolean(n.props.onLayout)))
    await fireEvent(node, "layout", {
      nativeEvent: { layout: { width: 360, height: 240, x: 0, y: 0 } },
    });
};
const action = (node: ReturnType<typeof screen.getByRole>, actionName: string) =>
  fireEvent(node, "accessibilityAction", { nativeEvent: { actionName } });
afterEach(() => jest.useRealTimers());

test("the examples draw in a few looks", async () => {
  for (const Demo of DEMOS)
    for (const [style, mode, rtl] of [
      ["lobby", "light", false],
      ["steel", "dark", true],
      ["pop", "light", false],
    ] as const) {
      const r = await show(<Demo />, { style, mode }, rtl);
      await layout();
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
}, 120_000);

test("a valve is a switch", async () => {
  const changed = jest.fn();
  await show(<BallValve label="Water" onCheckedChange={changed} />);
  const valve = screen.getByRole("switch", { name: "Water" });
  expect(valve).not.toBeChecked();
  await fireEvent.press(valve);
  expect(changed).toHaveBeenLastCalledWith(true);
  expect(valve).toBeChecked();
});
test("a tripped breaker is off until it is pressed", async () => {
  const change = jest.fn();
  const main = jest.fn();
  await show(
    <BreakerPanel
      label="Jobs"
      main
      onMainChange={main}
      breakers={[{ id: "a", label: "Import", on: true, tripped: "no answer" }]}
      onChange={change}
    />,
  );
  const handle = screen.getByRole("switch", { name: "Import" });
  expect(handle).not.toBeChecked();
  expect(screen.getByText("Stopped: no answer")).toBeTruthy();
  await fireEvent.press(handle);
  expect(change).toHaveBeenCalledWith("a", true);
  await fireEvent.press(screen.getByRole("switch", { name: "Everything" }));
  expect(main).toHaveBeenCalledWith(false);
});
test("the right code opens the lock, a wrong one is turned back", async () => {
  jest.useFakeTimers();
  const open = jest.fn();
  await show(<CodeLock label="Code" check={(c) => c === "2468"} onOpen={open} />);
  const field = screen.getByLabelText("Code");
  await fireEvent.changeText(field, "1111");
  expect(screen.getByText("That is not the code", { includeHiddenElements: true })).toBeTruthy();
  await act(() => jest.advanceTimersByTime(600));
  expect(screen.getByLabelText("Code").props.value).toBe("");
  await fireEvent.changeText(screen.getByLabelText("Code"), "24 68");
  expect(open).toHaveBeenCalledWith("2468");
  expect(screen.getByLabelText("Code").props.editable).toBe(false);
});
test("a guarded button is pressed only under a lifted cover, and the cover falls shut", async () => {
  jest.useFakeTimers();
  const confirm = jest.fn();
  await show(<GuardButton onConfirm={confirm}>Delete</GuardButton>);
  expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Lift to unlock: Delete" }));
  expect(screen.getByRole("button", { name: "Lift to unlock: Delete" })).toBeExpanded();
  await fireEvent.press(screen.getByRole("button", { name: "Delete" }));
  expect(confirm).toHaveBeenCalled();
  await act(() => jest.advanceTimersByTime(6000));
  expect(screen.getByRole("button", { name: "Lift to unlock: Delete" })).not.toBeExpanded();
});
test("a bank of one keeps one key in, a bank of many does not have to", async () => {
  const one = jest.fn();
  const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];
  const r = await show(<KeyBank label="Show" options={options} onValueChange={one} />);
  await fireEvent.press(screen.getByRole("radio", { name: "A" }));
  expect(one).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "B" }));
  expect(one).toHaveBeenLastCalledWith(["b"]);
  expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
  await r.unmount();
  const many = jest.fn();
  await show(<KeyBank multiple label="Show" options={options} onValueChange={many} />);
  await fireEvent.press(screen.getByRole("button", { name: "A" }));
  await fireEvent.press(screen.getByRole("button", { name: "A" }));
  expect(many.mock.calls).toEqual([[["a"]], [[]]]);
});
test("a pipe gets more joints the longer it is", () => {
  expect(joints(100)).toHaveLength(0);
  expect(joints(1200).length).toBeGreaterThan(joints(360).length);
});
test("a pipe says how full it is", async () => {
  await show(<PipeProgress label="Fill" value={72} />);
  expect(screen.getByRole("progressbar", { name: "Fill" })).toHaveAccessibilityValue({
    now: 72,
    text: "72%",
  });
});
test("a gauge is stepped, or only shows", async () => {
  const changed = jest.fn();
  const r = await show(<PressureGauge label="Line" onValueChange={changed} />);
  await action(screen.getByRole("adjustable", { name: "Line" }), "increment");
  expect(changed).toHaveBeenLastCalledWith(7);
  expect(screen.getByRole("adjustable", { name: "Line" })).toHaveAccessibilityValue({
    now: 7,
    text: "7 bar, Safe",
  });
  await r.unmount();
  await show(<PressureGauge label="Line" interactive={false} />);
  expect(screen.queryByRole("adjustable")).toBeNull();
});
test("a cord is pulled by a press and waits for its promise", async () => {
  jest.useFakeTimers();
  let done = () => {};
  const pull = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        done = resolve;
      }),
  );
  await show(<PullCord onPull={pull}>Fetch</PullCord>);
  await fireEvent.press(screen.getByRole("button", { name: "Fetch" }));
  await act(() => jest.advanceTimersByTime(200));
  expect(pull).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Fetch" })).toBeBusy();
  await act(async () => done());
  expect(screen.getByRole("button", { name: "Fetch" })).not.toBeBusy();
});
test("one fader pushes the other along", async () => {
  const changed = jest.fn();
  await show(<RangeFaders label="Size" max={10} defaultValue={[4, 5]} onValueChange={changed} />);
  await action(screen.getByRole("adjustable", { name: "Size, from" }), "increment");
  await action(screen.getByRole("adjustable", { name: "Size, from" }), "increment");
  expect(changed).toHaveBeenLastCalledWith([6, 6]);
});
test("a knob stops at its ends", async () => {
  const changed = jest.fn();
  await show(<RotaryKnob label="Stock" max={2} defaultValue={1} onValueChange={changed} />);
  await action(screen.getByRole("adjustable", { name: "Stock" }), "increment");
  await action(screen.getByRole("adjustable", { name: "Stock" }), "increment");
  expect(changed).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("adjustable", { name: "Stock" })).toHaveAccessibilityValue({
    now: 2,
    max: 2,
  });
});
test("a lever goes from notch to notch and says its word", async () => {
  const changed = jest.fn();
  await show(
    <ThrottleLever
      label="Speed"
      onValueChange={changed}
      options={[
        { value: "slow", label: "Slow" },
        { value: "fast", label: "Fast" },
      ]}
    />,
  );
  await action(screen.getByRole("adjustable", { name: "Speed" }), "increment");
  expect(changed).toHaveBeenLastCalledWith("fast");
  expect(screen.getByRole("adjustable", { name: "Speed" })).toHaveAccessibilityValue({
    text: "Fast",
  });
});
