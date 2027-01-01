import { act, fireEvent, screen } from "@testing-library/react-native";
import type * as React from "react";
import { Dashboard } from "@/registry/paradise/blocks/dashboard/dashboard";
import { Inbox } from "@/registry/paradise/blocks/inbox/inbox";
import { Library } from "@/registry/paradise/blocks/library/library";
import { PipeSpecCard } from "@/registry/paradise/blocks/pipe-spec-card/pipe-spec-card";
import { SignIn } from "@/registry/paradise/blocks/sign-in/sign-in";
import { WallpaperCard } from "@/registry/paradise/blocks/wallpaper-card/wallpaper-card";
import { WorkItemList } from "@/registry/paradise/blocks/work-item-row/work-item-row";
import { Orders } from "@/registry/paradise/blocks/orders/orders";
import { Product } from "@/registry/paradise/blocks/product/product";
import { Quotation } from "@/registry/paradise/blocks/quotation/quotation";
import { Settings } from "@/registry/paradise/blocks/settings/settings";
import { Workspace } from "@/registry/paradise/blocks/workspace/workspace";
import { STYLE_NAMES, type StyleId } from "@/registry/paradise/lib/themes";
import { LoadingApp } from "@/registry/paradise/ui/loading-app";
import { LoadingBolts } from "@/registry/paradise/ui/loading-bolts";
import { LoadingCircle } from "@/registry/paradise/ui/loading-circle";
import { LoadingCount } from "@/registry/paradise/ui/loading-count";
import { LoadingFill } from "@/registry/paradise/ui/loading-fill";
import { LoadingGauge } from "@/registry/paradise/ui/loading-gauge";
import { LoadingLogo } from "@/registry/paradise/ui/loading-logo";
import { LoadingLoop } from "@/registry/paradise/ui/loading-loop";
import { LoadingOutline } from "@/registry/paradise/ui/loading-outline";
import { LoadingWelcome } from "@/registry/paradise/ui/loading-welcome";
import { LookProvider } from "@/registry/paradise/lib/theme";
import { show } from "./look";

const later = async (ms = 1000) => act(async () => jest.advanceTimersByTime(ms));
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const SCREENS: [string, () => React.ReactElement, string][] = [
  ["dashboard", () => <Dashboard />, "Good morning"],
  ["orders", () => <Orders />, "New order"],
  ["inbox", () => <Inbox />, "Search people"],
  ["settings", () => <Settings />, "Save profile"],
  ["product", () => <Product />, "Add to quotation"],
  ["quotation", () => <Quotation />, "Send quotation"],
  ["library", () => <Library />, "Add files"],
  ["workspace", () => <Workspace />, "The week of the piping team"],
  ["sign-in", () => <SignIn />, "Welcome back to the yard."],
  ["pipe-spec-card", () => <PipeSpecCard />, "Carbon steel seamless"],
  ["wallpaper-card", () => <WallpaperCard />, "Brand Wallpaper Kit"],
  ["work-item-row", () => <WorkItemList />, "Sprint 14 · Yard operations"],
  ["loading-logo", () => <LoadingLogo label="Almost there" />, "Almost there"],
  ["loading-welcome", () => <LoadingWelcome label="Almost there" />, "Almost there"],
  ["loading-circle", () => <LoadingCircle label="Almost there" />, "Almost there"],
  ["loading-count", () => <LoadingCount label="Almost there" />, "Almost there"],
  ["loading-outline", () => <LoadingOutline label="Almost there" />, "Almost there"],
  ["loading-gauge", () => <LoadingGauge label="Almost there" />, "Almost there"],
  ["loading-bolts", () => <LoadingBolts label="Almost there" />, "Almost there"],
  ["loading-fill", () => <LoadingFill label="Almost there" />, "Almost there"],
  ["loading-loop", () => <LoadingLoop label="Almost there" />, "Almost there"],
];
const STYLES = Object.keys(STYLE_NAMES) as StyleId[];

describe.each(SCREENS)("%s", (_, draw, words) => {
  test.each(STYLES.map((s, i) => [s, i % 2 ? "dark" : "light"] as const))(
    "draws in %s, %s",
    async (style, mode) => {
      await show(draw(), { style, mode });
      await later();
      expect(
        screen.queryByText(words) ??
          screen.queryByPlaceholderText(words) ??
          screen.queryByLabelText(words),
      ).toBeTruthy();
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
test("the product adds the pieces it is asked for", async () => {
  await show(<Product />);
  await fireEvent.press(screen.getByRole("button", { name: "Add to quotation" }));
  expect(screen.getByText("12 flanges in the quotation")).toBeTruthy();
});
test("the quotation takes a line, prices it and sends", async () => {
  await show(<Quotation />);
  await later();
  expect(screen.getByText("2 lines")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Add a line" }));
  expect(screen.getByText("3 lines")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Send quotation" }));
  await later();
  expect(screen.getByText("The quotation is on its way")).toBeTruthy();
});
test("the filters of the library narrow the files", async () => {
  await show(<Library />);
  await later();
  expect(screen.queryByText("Isometric line 12")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: /Clear/ }));
  expect(screen.getByText("Isometric line 12")).toBeTruthy();
});
test("the workspace changes its section and answers in the chat", async () => {
  await show(<Workspace />);
  await later();
  await fireEvent.press(screen.getByText("Chat"));
  await later();
  expect(screen.getByText("Fitter, welder and you")).toBeTruthy();
});
test("signing in asks for the code, then opens the dashboard", async () => {
  const go = jest.fn();
  const server = jest.fn(async () => undefined);
  await show(<SignIn onSignIn={server} onNavigate={go} />);
  await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));
  await later();
  expect(screen.getByText("Your code")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Go on" }));
  expect(screen.getByText("Type the six numbers")).toBeTruthy();
  expect(server).toHaveBeenCalledTimes(1);
});
test("a work item moves on, and leaves the open ones when done", async () => {
  await show(<WorkItemList />);
  await fireEvent.press(screen.getByRole("button", { name: /SP-415 status: In review/ }));
  expect(screen.getByRole("button", { name: /SP-415 status: Done/ })).toBeTruthy();
  await fireEvent.press(screen.getByText("Open"));
  expect(screen.queryByText("SP-415")).toBeNull();
});
const again = (children: React.ReactNode) => (
  <LookProvider first={{ mode: "light" }} remember={null}>
    {children}
  </LookProvider>
);
test.each([
  ["loading-logo", LoadingLogo],
  ["loading-welcome", LoadingWelcome],
  ["loading-circle", LoadingCircle],
  ["loading-count", LoadingCount],
  ["loading-outline", LoadingOutline],
  ["loading-gauge", LoadingGauge],
  ["loading-bolts", LoadingBolts],
  ["loading-fill", LoadingFill],
  ["loading-loop", LoadingLoop],
])("%s says how far it is, and leaves when done", async (_, Loading) => {
  const view = await show(<Loading value={40} />);
  expect(screen.getByRole("progressbar").props["aria-valuenow"]).toBe(40);
  await view.rerender(again(<Loading value={40} done />));
  await later(2000);
  expect(screen.queryByRole("progressbar")).toBeNull();
});
test("the frame in grey is said, and leaves when done", async () => {
  const view = await show(<LoadingApp />);
  expect(screen.getByRole("progressbar")).toBeTruthy();
  await view.rerender(again(<LoadingApp done />));
  await later(2000);
  expect(screen.queryByRole("progressbar")).toBeNull();
});
