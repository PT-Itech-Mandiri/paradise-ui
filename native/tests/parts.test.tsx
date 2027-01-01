import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import * as React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Text } from "react-native";
import { DEMOS } from "@/demos";
import { IconX } from "@/registry/paradise/lib/icons";
import { type Look, LookProvider, useLook } from "@/registry/paradise/lib/theme";
import { COLOURS, type StyleId, STYLE_NAMES } from "@/registry/paradise/lib/themes";
import { Button } from "@/registry/paradise/ui/button";
import { Field, FieldError, FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import { ListRow } from "@/registry/paradise/ui/list-row";
import { LoaderRing } from "@/registry/paradise/ui/loader-ring";
import { LoadingBar } from "@/registry/paradise/ui/loading-bar";
import { LoadingSteps } from "@/registry/paradise/ui/loading-steps";
import { Switch } from "@/registry/paradise/ui/switch";
import { toast, Toaster } from "@/registry/paradise/ui/toast";
import { show } from "./look";

const LOOKS = (Object.keys(STYLE_NAMES) as StyleId[]).flatMap((style) =>
  (["light", "dark"] as const).map((mode): Partial<Look> => ({ style, mode })),
);
describe("every example draws in every style", () => {
  for (const [id, Demo] of Object.entries(DEMOS))
    test(id, async () => {
      for (const look of LOOKS) {
        const r = await show(<Demo />, look, look.mode === "dark");
        expect(r.toJSON()).toBeTruthy();
        await r.unmount();
      }
    });
});
test("a button says its words, and a busy one takes no second press", async () => {
  const press = jest.fn();
  const r = await show(
    <Button onPress={press}>
      <IconX />
      Send {3} orders
    </Button>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Send 3 orders" }));
  expect(press).toHaveBeenCalledTimes(1);
  await r.unmount();
  await show(
    <Button loading onPress={press}>
      Send
    </Button>,
  );
  const busy = screen.getByRole("button");
  expect(busy).toBeBusy();
  await fireEvent.press(busy);
  expect(press).toHaveBeenCalledTimes(1);
});
test("a button answers in the hand", async () => {
  await show(<IconButton label="Close" />);
  await fireEvent(screen.getByRole("button", { name: "Close" }), "pressIn");
  expect(Haptics.impactAsync).toHaveBeenCalled();
});
test("a field gives its words to the control", async () => {
  await show(
    <Field invalid>
      <FieldLabel>Weight</FieldLabel>
      <Input />
      <FieldHelp>In tons</FieldHelp>
      <FieldError>Write it in numbers</FieldError>
    </Field>,
  );
  const input = screen.getByLabelText("Weight");
  expect(input.props.accessibilityHint).toBe("Write it in numbers. In tons");
});
test("a disabled or read-only field stands on the ground of the web", async () => {
  const seen = () => JSON.stringify(screen.toJSON());
  const muted = COLOURS.lobby.light.muted;
  const r = await show(<Input accessibilityLabel="Weight" />);
  expect(seen()).not.toContain(muted);
  await r.unmount();
  await show(<Input accessibilityLabel="Weight" disabled />);
  expect(seen()).toContain(muted);
});
test("an error is only there while the field is wrong", async () => {
  await show(
    <Field>
      <FieldLabel>Weight</FieldLabel>
      <Input />
      <FieldError>Write it in numbers</FieldError>
    </Field>,
  );
  expect(screen.queryByText("Write it in numbers")).toBeNull();
  expect(screen.getByLabelText("Weight").props.accessibilityHint).toBeUndefined();
});
test("a switch is a switch, and the words beside it press it", async () => {
  const change = jest.fn();
  await show(
    <FieldItem testID="row">
      <Switch onCheckedChange={change} />
      <FieldLabel>Tell me</FieldLabel>
    </FieldItem>,
  );
  const s = screen.getByRole("switch", { name: "Tell me" });
  expect(s).not.toBeChecked();
  await fireEvent.press(s);
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.getByRole("switch")).toBeChecked();
  await fireEvent.press(screen.getByTestId("row"));
  expect(change).toHaveBeenLastCalledWith(false);
});
test("tabs change with a press", async () => {
  const Demo = DEMOS.tabs!;
  await show(<Demo />);
  expect(screen.getByRole("tab", { name: "Goods" })).toBeSelected();
  await fireEvent.press(screen.getByRole("tab", { name: "Papers" }));
  expect(screen.getByRole("tab", { name: "Papers" })).toBeSelected();
  expect(screen.getByText(/mill certificate/)).toBeTruthy();
  expect(screen.queryByText(/in 3 bundles/)).toBeNull();
});
test("a sheet opens from its button", async () => {
  const Demo = DEMOS.drawer!;
  await show(<Demo />);
  expect(screen.queryByText("Book a truck")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "From below" }));
  expect(screen.getByText("Book a truck")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
});
test("a message comes, and goes by itself", async () => {
  jest.useFakeTimers();
  await show(<Toaster timeout={2000} />);
  await act(async () => void toast.add({ title: "Saved", type: "success" }));
  expect(screen.getByText("Saved")).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(3000));
  expect(screen.queryByText("Saved")).toBeNull();
  jest.useRealTimers();
});
test("a row leads somewhere as one button", async () => {
  const go = jest.fn();
  await show(<ListRow title="SO-1042" text="North depot" trailing="3 days" onPress={go} />);
  await fireEvent.press(screen.getByRole("button", { name: /SO-1042/ }));
  expect(go).toHaveBeenCalled();
});
test("the look changes while the app runs", async () => {
  function Change() {
    const { look, setLook } = useLook();
    return <Text onPress={() => setLook({ style: "pop" })}>{look.style}</Text>;
  }
  await show(<Change />);
  await fireEvent.press(screen.getByText("lobby"));
  expect(screen.getByText("pop")).toBeTruthy();
});
test("the drawings are the ones of the web", () => {
  const ui = join(__dirname, "../registry/paradise/ui");
  const web = join(__dirname, "../../registry/paradise/ui");
  const lines = (file: string) =>
    [...readFileSync(file, "utf8").matchAll(/"((?:-?[\d.]+ ){3}-?[\d.]+|M[^"]{6,})"/g)].map(
      (m) => m[1],
    );
  expect(lines(`${ui}/empty.tsx`).filter((d) => d !== undefined)).toEqual(
    lines(`${web}/empty.tsx`),
  );
  const own = (name: string) => lines(`${ui}/${name}.tsx`).filter((d) => d?.startsWith("M"));
  for (const name of ["loader-ring", "loader-flange"]) {
    expect(own(name)).toHaveLength(1);
    expect(lines(`${web}/${name}.tsx`)).toContain(own(name)[0]);
  }
});
test("a loader says how far it is, or that it is busy", async () => {
  const r = await show(<LoaderRing />);
  expect(screen.getByRole("progressbar", { name: "Loading" })).toBeBusy();
  await r.unmount();
  await show(<LoaderRing value={120} label="Counting" />);
  expect(screen.getByRole("progressbar", { name: "Counting" })).toHaveAccessibilityValue({
    min: 0,
    max: 100,
    now: 100,
  });
});
test.each([
  ["bar", LoadingBar],
  ["steps", LoadingSteps],
] as const)(
  "the loading screen with %s leaves when the app is ready, and comes back",
  async (_, Screen) => {
    function App() {
      const [done, setDone] = React.useState(false);
      return (
        <>
          <Button onPress={() => setDone(!done)}>Ready</Button>
          <Screen label="Fetching" value={45} done={done} />
        </>
      );
    }
    await show(<App />);
    expect(screen.getByText("45%")).toBeTruthy();
    jest.useFakeTimers();
    try {
      await fireEvent.press(screen.getByRole("button", { name: "Ready" }));
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
      expect(screen.queryByText(/%/)).toBeNull();
      await fireEvent.press(screen.getByRole("button", { name: "Ready" }));
      expect(screen.getByText("45%")).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  },
);
test("a kept look with a name that is gone falls back to the first one", async () => {
  const before = (globalThis as { localStorage?: unknown }).localStorage;
  const kept = { getItem: () => `{"style":"gone","accent":"teal"}`, setItem: () => undefined };
  Object.defineProperty(globalThis, "localStorage", { value: kept, configurable: true });
  function Said() {
    const { look } = useLook();
    return <Text>{`${look.style} ${look.accent}`}</Text>;
  }
  await render(
    <LookProvider first={{ mode: "light" }}>
      <Said />
    </LookProvider>,
  );
  expect(screen.getByText("lobby teal")).toBeTruthy();
  Object.defineProperty(globalThis, "localStorage", { value: before, configurable: true });
});
