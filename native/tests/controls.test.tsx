import { act, fireEvent, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { DEMOS } from "@/demos";
import { Checkbox, CheckboxGroup } from "@/registry/paradise/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import { DrumPicker } from "@/registry/paradise/ui/drum-picker";
import { FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/paradise/ui/field";
import { HoldButton } from "@/registry/paradise/ui/hold-button";
import { Progress } from "@/registry/paradise/ui/progress";
import { PushButton } from "@/registry/paradise/ui/push-button";
import { RatchetDial, turned } from "@/registry/paradise/ui/ratchet-dial";
import { thrown } from "@/registry/paradise/lib/spring";
import { RockerSwitch } from "@/registry/paradise/ui/rocker-switch";
import { nextTurn, RollStepper } from "@/registry/paradise/ui/roll-stepper";
import { SlideUnlock } from "@/registry/paradise/ui/slide-unlock";
import { StampPad } from "@/registry/paradise/ui/stamp-pad";
import { TabBar, TabBarItem } from "@/registry/paradise/ui/tab-bar";
import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";
import { show } from "./look";

const draw = async (id: string) => {
  const Demo = DEMOS[id]!;
  await show(<Demo />);
};
/** What a screen reader does when somebody swipes up or down on a control. */
const swipe = (label: string, actionName: "increment" | "decrement" | "activate") =>
  fireEvent(screen.getByLabelText(label), "accessibilityAction", { nativeEvent: { actionName } });

test("a group of checkboxes keeps the list of what is on", async () => {
  const change = jest.fn();
  await show(
    <CheckboxGroup defaultValue={["a"]} onValueChange={change}>
      {["a", "b"].map((v) => (
        <FieldItem key={v}>
          <Checkbox value={v} />
          <FieldLabel>{`Box ${v}`}</FieldLabel>
        </FieldItem>
      ))}
    </CheckboxGroup>,
  );
  expect(screen.getByRole("checkbox", { name: "Box a" })).toBeChecked();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Box b" }));
  expect(change).toHaveBeenLastCalledWith(["a", "b"]);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Box a" }));
  expect(change).toHaveBeenLastCalledWith(["b"]);
});
test("one of a few, and what is on stays on", async () => {
  await draw("radio-group");
  const month = screen.getByRole("radio", { name: "Every month" });
  await fireEvent.press(month);
  await fireEvent.press(month);
  expect(month).toBeChecked();
  expect(screen.getByRole("radio", { name: "Every week" })).not.toBeChecked();
});
test("a select opens a sheet called like its field, and closes with the choice", async () => {
  await draw("select");
  const size = screen.getByRole("combobox", { name: "Size" });
  await fireEvent.press(size);
  expect(screen.getByRole("header", { name: "Size" })).toBeTruthy();
  expect(screen.getByRole("radio", { name: /4 in/ })).toBeChecked();
  await fireEvent.press(screen.getByRole("radio", { name: /10 in/ }));
  expect(screen.getByRole("radio", { name: /4 in/ })).toBeChecked();
  await fireEvent.press(screen.getByRole("radio", { name: /6 in/ }));
  expect(size.props["aria-valuetext"] ?? size.props.accessibilityValue?.text).toBe("6 in");
});
test("a dialog opens from its button", async () => {
  await draw("dialog");
  await fireEvent.press(screen.getByRole("button", { name: "Request a sample" }));
  expect(screen.getByLabelText("Mail")).toBeTruthy();
});
test("a button that closes a dialog does its own work first", async () => {
  const gone = jest.fn();
  await show(
    <Dialog>
      <DialogTrigger>Delete</DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete it?</DialogTitle>
        <DialogClose onPress={gone}>Yes</DialogClose>
      </DialogContent>
    </Dialog>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Delete" }));
  await fireEvent.press(screen.getByRole("button", { name: "Yes" }));
  expect(gone).toHaveBeenCalledTimes(1);
});
test("a menu opens on its button", async () => {
  await draw("menu");
  expect(screen.queryByRole("menuitem", { name: /Move to/ })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Actions" }));
  expect(screen.getByRole("menuitem", { name: /Move to/ })).toBeTruthy();
});
test("a segment says which one is on", async () => {
  await draw("segmented-control");
  await fireEvent.press(screen.getByRole("radio", { name: "Day" }));
  expect(screen.getByRole("radio", { name: "Day" })).toBeChecked();
  expect(screen.getByRole("radio", { name: "Week" })).not.toBeChecked();
});
test("a tab of the bar says its number", async () => {
  const change = jest.fn();
  await show(
    <TabBar label="Places" value="a" onValueChange={change}>
      <TabBarItem value="a" icon={null}>
        Orders
      </TabBarItem>
      <TabBarItem value="b" icon={null} count={3} countLabel="unread">
        Messages
      </TabBarItem>
    </TabBar>,
  );
  expect(screen.getByRole("tab", { name: "Orders" })).toBeSelected();
  await fireEvent.press(screen.getByRole("tab", { name: "Messages, 3 unread" }));
  expect(change).toHaveBeenCalledWith("b");
});
test("a section opens and closes", async () => {
  await draw("accordion");
  const all = screen.getAllByRole("button");
  const shut = all.find(
    (b) => b.props["aria-expanded"] !== true && !b.props.accessibilityState?.expanded,
  )!;
  await fireEvent.press(shut);
  expect(shut).toBeExpanded();
});
test("a bar of progress says how far it is, and a group says its legend", async () => {
  const r = await show(<Progress label="Upload" value={40} />);
  expect(screen.getByRole("progressbar", { name: "Upload" })).toHaveAccessibilityValue({ now: 40 });
  await r.unmount();
  await show(
    <FieldSet testID="set">
      <FieldLegend>Transport</FieldLegend>
    </FieldSet>,
  );
  expect(screen.getByTestId("set").props.accessibilityLabel).toBe("Transport");
});

describe("controls you feel", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

  test("a push button stays down while its promise runs", async () => {
    const press = jest.fn(() => new Promise((done) => setTimeout(done, 500)));
    await show(<PushButton onPress={press}>Send</PushButton>);
    const b = screen.getByRole("button");
    await fireEvent.press(b);
    expect(b).toBeBusy();
    await fireEvent.press(b);
    expect(press).toHaveBeenCalledTimes(1);
    await wait(600);
    expect(b).not.toBeBusy();
    expect(Haptics.notificationAsync).toHaveBeenCalled();
  });
  test("a hold button takes one press only as a question, for who cannot hold", async () => {
    const yes = jest.fn();
    await show(<HoldButton onConfirm={yes}>Hold to delete</HoldButton>);
    await fireEvent.press(screen.getByRole("button", { name: "Hold to delete" }));
    expect(yes).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Press again to confirm" }));
    expect(yes).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Done" })).toBeTruthy();
    await wait(2000);
    expect(screen.getByRole("button", { name: "Hold to delete" })).toBeTruthy();
  });
  test("a slide opens for a screen reader, and goes back", async () => {
    const open = jest.fn();
    await show(<SlideUnlock label="Slide to dispatch" onUnlock={open} />);
    await swipe("Slide to dispatch", "activate");
    expect(open).toHaveBeenCalledTimes(1);
    await swipe("Dispatched", "activate");
    expect(open).toHaveBeenCalledTimes(1);
    await wait(2500);
    expect(screen.getByLabelText("Slide to dispatch")).toBeTruthy();
  });
  test("a finger that held still before it let go throws nothing", () => {
    const last = { get: () => Date.now() - 40 } as Parameters<typeof thrown>[1];
    expect(thrown(900, last)).toBe(900);
    const still = { get: () => Date.now() - 200 } as Parameters<typeof thrown>[1];
    expect(thrown(900, still)).toBe(0);
  });
  test("both switches flip with a press", async () => {
    const line = jest.fn();
    const pump = jest.fn();
    await show(
      <>
        <RockerSwitch label="Line 2" onCheckedChange={line} />
        <ToggleSwitch3D label="Pump" defaultChecked onCheckedChange={pump} />
      </>,
    );
    await fireEvent.press(screen.getByRole("switch", { name: "Line 2" }));
    expect(line).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch", { name: "Line 2" })).toBeChecked();
    await fireEvent.press(screen.getByRole("switch", { name: "Pump" }));
    expect(pump).toHaveBeenCalledWith(false);
  });
  test("a counter runs while its button is held, and stops at the end", async () => {
    const change = jest.fn();
    await show(<RollStepper label="pipes" defaultValue={5} max={9} onValueChange={change} />);
    const more = screen.getByRole("button", { name: "More pipes" });
    await fireEvent.press(more);
    expect(change).toHaveBeenLastCalledWith(6);
    await fireEvent(more, "pressIn");
    await wait(3000);
    expect(change).toHaveBeenLastCalledWith(9);
    expect(change).toHaveBeenCalledTimes(4);
    await fireEvent(more, "pressOut");
    await swipe("pipes", "decrement");
    expect(change).toHaveBeenLastCalledWith(8);
  });
  test("a wheel of the counter takes the way the number goes", () => {
    expect(nextTurn(9, 0, true)).toBe(10);
    expect(nextTurn(10, 9, false)).toBe(9);
    expect(nextTurn(0, 9, false)).toBe(-1);
    expect(nextTurn(3, 3, true)).toBe(3);
  });
  test("a dial moves by its notches and stays between its ends", async () => {
    const change = jest.fn();
    await show(
      <RatchetDial label="Pressure" defaultValue={9} max={10} unit="bar" onValueChange={change} />,
    );
    await swipe("Pressure", "increment");
    await swipe("Pressure", "increment");
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenLastCalledWith(10);
    expect(turned(170, -170)).toBe(20);
    expect(turned(-170, 170)).toBe(-20);
  });
  test("each drum changes only its own value", async () => {
    const change = jest.fn();
    const options = ["1", "2", "3"].map((value) => ({ value, label: value }));
    await show(
      <DrumPicker
        label="Time"
        columns={[
          { id: "hour", label: "Hour", options },
          { id: "minute", label: "Minute", options },
        ]}
        defaultValue={{ hour: "1", minute: "3" }}
        onValueChange={change}
      />,
    );
    await swipe("Hour", "increment");
    expect(change).toHaveBeenLastCalledWith({ hour: "2", minute: "3" });
    await swipe("Minute", "increment");
    expect(change).toHaveBeenCalledTimes(1);
  });
  test("a stamp leaves its mark, and the other one replaces it", async () => {
    await show(
      <StampPad
        label="Quotation"
        by="R. Place"
        options={[
          { value: "yes", label: "Approve", mark: "Approved" },
          { value: "no", label: "Reject", mark: "Rejected", tone: "red" },
        ]}
      />,
    );
    expect(screen.getByLabelText("Not decided yet")).toBeTruthy();
    const approve = screen.getByRole("radio", { name: "Approve" });
    // Without a size it has no way to go, and stamps at once.
    await fireEvent(approve, "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 96, height: 104 } },
    });
    await fireEvent.press(approve);
    await wait(100);
    // A second tap while it is in the air does not stop it, and the other one waits.
    await fireEvent(approve, "pressIn");
    await fireEvent.press(approve);
    await fireEvent.press(screen.getByRole("radio", { name: "Reject" }));
    await wait(2000);
    expect(screen.getByLabelText("Approved, R. Place")).toBeTruthy();
    await fireEvent.press(screen.getByRole("radio", { name: "Reject" }));
    await wait(2000);
    expect(screen.getByLabelText("Rejected, R. Place")).toBeTruthy();
    expect(screen.queryByLabelText("Approved, R. Place")).toBeNull();
  });
});
