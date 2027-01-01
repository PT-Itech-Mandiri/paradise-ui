import { act, fireEvent, screen } from "@testing-library/react-native";
import type * as React from "react";
import { Dashboard } from "@/registry/paradise/blocks/dashboard/dashboard";
import { Inbox } from "@/registry/paradise/blocks/inbox/inbox";
import { Orders } from "@/registry/paradise/blocks/orders/orders";
import { Settings } from "@/registry/paradise/blocks/settings/settings";
import { STYLE_NAMES, type StyleId } from "@/registry/paradise/lib/themes";
import { show } from "./look";

const later = async (ms = 1000) => act(async () => jest.advanceTimersByTime(ms));
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const SCREENS: [string, () => React.ReactElement, string][] = [
  ["dashboard", () => <Dashboard />, "Good morning"],
  ["orders", () => <Orders />, "New order"],
  ["inbox", () => <Inbox />, "Search people"],
  ["settings", () => <Settings />, "Save profile"],
];
const STYLES = Object.keys(STYLE_NAMES) as StyleId[];

describe.each(SCREENS)("%s", (_, draw, words) => {
  test.each(STYLES.map((s, i) => [s, i % 2 ? "dark" : "light"] as const))(
    "draws in %s, %s",
    async (style, mode) => {
      await show(draw(), { style, mode });
      await later();
      expect(screen.queryByText(words) ?? screen.queryByPlaceholderText(words)).toBeTruthy();
    },
  );
});
test("the dashboard says where it wants to go", async () => {
  const go = jest.fn();
  await show(<Dashboard onNavigate={go} />);
  await fireEvent.press(screen.getByRole("button", { name: "New quotation" }));
  await fireEvent.press(screen.getByText("All orders"));
  expect(go.mock.calls).toEqual([["quotation"], ["orders"]]);
});
test("the warning of the dashboard goes away", async () => {
  await show(<Dashboard />);
  expect(screen.getByText("Rack B is nearly full")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: /close|dismiss/i }));
  await later();
  expect(screen.queryByText("Rack B is nearly full")).toBeNull();
});
test("the search of the orders keeps what fits, and says when nothing does", async () => {
  await show(<Orders />);
  await later();
  await fireEvent.changeText(screen.getByLabelText("Search orders"), "SO-1053");
  expect(screen.getByText("SO-1053")).toBeTruthy();
  expect(screen.queryByText("SO-1060")).toBeNull();
  await fireEvent.changeText(screen.getByLabelText("Search orders"), "nothing like this");
  expect(screen.getByText("No order fits")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Clear the filters" }));
  expect(screen.getByText("SO-1060")).toBeTruthy();
});
test("a message goes into the conversation once, and an empty one not at all", async () => {
  await show(<Inbox />);
  await later();
  await fireEvent.press(screen.getByRole("button", { name: /Warehouse lead/ }));
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText("Your message"), "   ");
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText("Your message"), "Count it again");
  await fireEvent.press(screen.getByRole("button", { name: "Send" }));
  await fireEvent.press(screen.getByRole("button", { name: /Food plant/ }));
  await fireEvent.press(screen.getByRole("button", { name: /Warehouse lead/ }));
  expect(screen.getAllByText("Count it again")).toHaveLength(1);
});
test("a name is asked for before the profile is saved", async () => {
  await show(<Settings />);
  await fireEvent.changeText(screen.getByDisplayValue("Store lead"), "");
  await fireEvent.press(screen.getByRole("button", { name: "Save profile" }));
  expect(screen.getByText("Your colleagues need a name")).toBeTruthy();
});
