import { act, fireEvent, screen } from "@testing-library/react-native";
import AutocompleteDemo from "@/demos/autocomplete";
import ButtonGroupDemo from "@/demos/button-group";
import ComboboxDemo from "@/demos/combobox";
import FormDemo from "@/demos/form";
import InputGroupDemo from "@/demos/input-group";
import NumberFieldDemo from "@/demos/number-field";
import OtpFieldDemo from "@/demos/otp-field";
import SliderDemo from "@/demos/slider";
import TagDemo from "@/demos/tag";
import TimeFieldDemo from "@/demos/time-field";
import ToggleDemo from "@/demos/toggle";
import ToggleGroupDemo from "@/demos/toggle-group";
import ToolbarDemo from "@/demos/toolbar";
import { LookProvider } from "@/registry/paradise/lib/theme";
import { COLOURS } from "@/registry/paradise/lib/themes";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/registry/paradise/ui/combobox";
import { Field } from "@/registry/paradise/ui/field";
import { mistakeIn } from "@/registry/paradise/ui/form";
import { InputGroup, InputGroupInput } from "@/registry/paradise/ui/input-group";
import { NumberField } from "@/registry/paradise/ui/number-field";
import { OtpField } from "@/registry/paradise/ui/otp-field";
import { Slider } from "@/registry/paradise/ui/slider";
import { readTime, TimeField } from "@/registry/paradise/ui/time-field";
import { ToolbarButton } from "@/registry/paradise/ui/toolbar";
import { show } from "./look";

// Some of these draw a lot, and the machine is often busy.
jest.setTimeout(30_000);

const act1 = (label: string, actionName: "increment" | "decrement") =>
  fireEvent(screen.getByLabelText(label), "accessibilityAction", { nativeEvent: { actionName } });

test("each example draws in other looks, from both sides", async () => {
  for (const Demo of [
    AutocompleteDemo,
    ButtonGroupDemo,
    ComboboxDemo,
    FormDemo,
    InputGroupDemo,
    NumberFieldDemo,
    OtpFieldDemo,
    SliderDemo,
    TagDemo,
    TimeFieldDemo,
    ToggleDemo,
    ToggleGroupDemo,
    ToolbarDemo,
  ])
    for (const [style, mode] of [
      ["console", "dark"],
      ["outline", "light"],
    ] as const) {
      const r = await show(<Demo />, { style, mode }, mode === "dark");
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
});
test("a group shows what its field is", async () => {
  await show(
    <Field invalid>
      <InputGroup>
        <InputGroupInput accessibilityLabel="Weight" />
      </InputGroup>
    </Field>,
  );
  expect(JSON.stringify(screen.toJSON())).toContain(COLOURS.lobby.light.destructive);
});
test("a number steps, stays inside its ends and takes typing", async () => {
  const change = jest.fn();
  await show(
    <NumberField
      accessibilityLabel="Pieces"
      defaultValue={1}
      min={1}
      max={3}
      onValueChange={change}
    />,
  );
  expect(screen.getByRole("button", { name: "Decrease Pieces" })).toBeDisabled();
  await fireEvent.press(screen.getByRole("button", { name: "Increase Pieces" }));
  expect(change).toHaveBeenLastCalledWith(2);
  await act1("Pieces", "increment");
  expect(screen.getByLabelText("Pieces").props.value).toBe("3");
  await fireEvent.changeText(screen.getByLabelText("Pieces"), "12");
  await fireEvent(screen.getByLabelText("Pieces"), "blur");
  expect(change).toHaveBeenLastCalledWith(3);
});
test("a code keeps only numbers and says when it is whole", async () => {
  const whole = jest.fn();
  await show(<OtpField accessibilityLabel="Code" length={4} onValueComplete={whole} />);
  await fireEvent.changeText(screen.getByLabelText("Code"), "1a 2");
  expect(screen.getByLabelText("Code").props.value).toBe("12");
  expect(whole).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText("Code"), "123456");
  expect(whole).toHaveBeenCalledWith("1234");
});
test("a thumb goes by steps and pushes the other one", async () => {
  const change = jest.fn();
  await show(<Slider label="Tons" defaultValue={[4, 5]} max={10} onValueChange={change} />);
  await act1("Least", "increment");
  expect(change).toHaveBeenLastCalledWith([5, 5]);
  await act1("Least", "increment");
  expect(change).toHaveBeenLastCalledWith([6, 6]);
});
test("a toggle says that it is on", async () => {
  await show(<ToggleDemo />);
  const bold = screen.getByRole("button", { name: "Bold" });
  expect(bold).toBeSelected();
  await fireEvent.press(bold);
  expect(bold).not.toBeSelected();
  expect(screen.getByRole("button", { name: "Off" })).toBeDisabled();
});
test("one toggle of a group at a time", async () => {
  await show(<ToggleGroupDemo />);
  await fireEvent.press(screen.getByRole("button", { name: "Right" }));
  expect(screen.getByRole("button", { name: "Right" })).toBeSelected();
  expect(screen.getByRole("button", { name: "Left" })).not.toBeSelected();
});
test("the buttons of a group stay buttons", async () => {
  await show(<ButtonGroupDemo />);
  expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Other ways to print" })).toBeTruthy();
});
test("a tool presses, and an open one is marked", async () => {
  const press = jest.fn();
  await show(
    <ToolbarButton accessibilityLabel="Bold" onPress={press}>
      B
    </ToolbarButton>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Bold" }));
  expect(press).toHaveBeenCalled();
  await screen.rerender(
    <LookProvider remember={null}>
      <ToolbarButton accessibilityLabel="Bold" pressed>
        B
      </ToolbarButton>
    </LookProvider>,
  );
  expect(screen.getByRole("button", { name: "Bold" })).toBeSelected();
});
test("a combobox filters and chooses in its sheet", async () => {
  const change = jest.fn();
  await show(
    <Combobox items={["Pipe", "Flange", "Valve"]} onValueChange={change}>
      <ComboboxInput accessibilityLabel="Part" />
      <ComboboxContent<string>>
        {(p) => (
          <ComboboxItem key={p} value={p}>
            {p}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>,
  );
  await fireEvent.press(screen.getByRole("combobox", { name: "Part" }));
  await fireEvent.changeText(screen.getByLabelText("Search Part"), "fla");
  expect(screen.queryByRole("radio", { name: "Pipe" })).toBeNull();
  await fireEvent.press(screen.getByRole("radio", { name: "Flange" }));
  expect(change).toHaveBeenCalledWith("Flange");
});
test("several choices are chips that go again", async () => {
  await show(<ComboboxDemo />);
  await fireEvent.press(screen.getByRole("button", { name: "Remove Packing list" }));
  expect(screen.queryByRole("button", { name: "Remove Packing list" })).toBeNull();
  await fireEvent.press(screen.getByRole("combobox", { name: "Several" }));
  await fireEvent.press(screen.getByRole("checkbox", { name: "Paint report" }));
  expect(screen.getByRole("checkbox", { name: "Paint report" })).toBeChecked();
});
test("an autocomplete suggests, and what is chosen stands in the field", async () => {
  await show(<AutocompleteDemo />);
  const field = screen.getByLabelText("Subject");
  await fireEvent.changeText(field, "fla");
  await fireEvent.press(screen.getByRole("button", { name: "Flanges for line 2" }));
  expect(screen.getByLabelText("Subject").props.value).toBe("Flanges for line 2");
  expect(screen.queryByRole("button", { name: "Flanges for line 2" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByLabelText("Subject").props.value).toBe("");
});
test("a time is read from what is typed, and set on the drums", async () => {
  expect(readTime("830")).toBe("08:30");
  expect(readTime("25:00")).toBeNull();
  const change = jest.fn();
  await show(<TimeField accessibilityLabel="From" defaultValue="08:30" onValueChange={change} />);
  await fireEvent.press(screen.getByRole("button", { name: "From" }));
  await act1("Hour", "increment");
  await fireEvent.press(screen.getByRole("button", { name: "Done" }));
  expect(change).toHaveBeenCalledWith("09:30");
});
test("a form says what is wrong, and what the server found", async () => {
  expect(mistakeIn("SO-1", {}, { pattern: /SO-\d{4}/ })?.[0]).toBe("patternMismatch");
  await show(<FormDemo />);
  const number = () => screen.getByLabelText("Order number");
  await fireEvent.press(screen.getByRole("button", { name: "Make order" }));
  expect(screen.getByText("SO-1042 is already an order")).toBeTruthy();
  await fireEvent.changeText(number(), "");
  expect(screen.queryByText("SO-1042 is already an order")).toBeNull();
  expect(screen.getByText("Give it a number")).toBeTruthy();
  await act(async () => {});
});
test("a tag is taken away", async () => {
  await show(<TagDemo />);
  await fireEvent.press(screen.getByRole("button", { name: "Remove Late" }));
  expect(screen.queryByText("Late")).toBeNull();
  expect(screen.getByText("Stays")).toBeTruthy();
});
