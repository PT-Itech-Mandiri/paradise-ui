import { act, fireEvent, screen } from "@testing-library/react-native";
import { Dimensions, Linking, Text } from "react-native";
import BreadcrumbDemo from "@/demos/breadcrumb";
import BottomBarDemo from "@/demos/bottom-bar";
import CollapsibleDemo from "@/demos/collapsible";
import LinkDemo from "@/demos/link";
import ResizableDemo from "@/demos/resizable";
import SaveBarDemo from "@/demos/save-bar";
import ScrollAreaDemo from "@/demos/scroll-area";
import SeparatorDemo from "@/demos/separator";
import SidebarDemo from "@/demos/sidebar";
import { IconHome } from "@/registry/paradise/lib/icons";
import { BottomBar, BottomBarItem } from "@/registry/paradise/ui/bottom-bar";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/paradise/ui/collapsible";
import { Link } from "@/registry/paradise/ui/link";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@/registry/paradise/ui/resizable";
import { SaveBar } from "@/registry/paradise/ui/save-bar";
import { ScrollArea } from "@/registry/paradise/ui/scroll-area";
import { Separator } from "@/registry/paradise/ui/separator";
import {
  Sidebar,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/paradise/ui/sidebar";
import { show } from "./look";

const wide = async (width: number) => {
  await act(async () => {
    const window = { ...Dimensions.get("window"), width };
    Dimensions.set({ window, screen: window });
  });
};
const DEMOS = [
  BreadcrumbDemo,
  BottomBarDemo,
  CollapsibleDemo,
  LinkDemo,
  ResizableDemo,
  SaveBarDemo,
  ScrollAreaDemo,
  SeparatorDemo,
  SidebarDemo,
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
}, 60_000);

test("a collapsible opens and closes, and a disabled one stays", async () => {
  const changed = jest.fn();
  const r = await show(
    <Collapsible onOpenChange={changed}>
      <CollapsibleTrigger>More</CollapsibleTrigger>
      <CollapsibleContent>Inside</CollapsibleContent>
    </Collapsible>,
  );
  const button = screen.getByRole("button", { name: "More" });
  expect(screen.queryByText("Inside")).toBeNull();
  await fireEvent.press(button);
  expect(changed).toHaveBeenLastCalledWith(true);
  expect(screen.getByText("Inside")).toBeTruthy();
  expect(button).toBeExpanded();
  await fireEvent.press(button);
  expect(screen.queryByText("Inside")).toBeNull();
  await r.unmount();
  await show(
    <Collapsible disabled>
      <CollapsibleTrigger>More</CollapsibleTrigger>
      <CollapsibleContent>Inside</CollapsibleContent>
    </Collapsible>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "More" }));
  expect(screen.queryByText("Inside")).toBeNull();
});
test("a breadcrumb on a phone shows the page above and this one", async () => {
  const up = jest.fn();
  await wide(390);
  await show(
    <Breadcrumb
      items={[{ label: "Home" }, { label: "Products", onPress: up }, { label: "Pipe" }]}
    />,
  );
  expect(screen.queryByText("Home")).toBeNull();
  expect(screen.getByText("Pipe")).toBeSelected();
  await fireEvent.press(screen.getByRole("link", { name: "Products" }));
  expect(up).toHaveBeenCalled();
  await wide(750);
});
test("a link opens its address unless the press says no", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await show(
    <Text>
      <Link external href="https://example.com">
        Sheet
      </Link>
      <Link href="https://example.com/b" onPress={(e) => e.preventDefault()}>
        Own
      </Link>
    </Text>,
  );
  await fireEvent.press(screen.getByRole("link", { name: "Sheet, opens a new tab" }), {
    defaultPrevented: false,
  });
  expect(open).toHaveBeenCalledWith("https://example.com");
  open.mockClear();
  await fireEvent.press(screen.getByRole("link", { name: "Own" }), {
    defaultPrevented: true,
    preventDefault: () => {},
  });
  expect(open).not.toHaveBeenCalled();
  open.mockRestore();
});
test("a wide sidebar folds and keeps the names of its pages", async () => {
  await wide(1000);
  const go = jest.fn();
  await show(
    <SidebarProvider>
      <Sidebar>
        <SidebarItem icon={<IconHome />} active onPress={go}>
          Home
        </SidebarItem>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>,
  );
  expect(screen.getByRole("link", { name: "Home" })).toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Fold the menu" }));
  expect(screen.getByRole("button", { name: "Widen the menu" })).not.toBeExpanded();
  await fireEvent.press(screen.getByRole("link", { name: "Home" }));
  expect(go).toHaveBeenCalled();
  await wide(750);
});
test("on a phone the sidebar is a drawer that a page closes", async () => {
  await show(
    <SidebarProvider>
      <Sidebar label="Places">
        <SidebarItem icon={<IconHome />}>Home</SidebarItem>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>,
    { mode: "light" },
  );
  expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Open the menu" }));
  jest.useFakeTimers();
  await fireEvent.press(screen.getByRole("link", { name: "Home" }));
  await act(() => jest.runAllTimers());
  expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
  jest.useRealTimers();
});
test("a scroll area is named", async () => {
  await show(
    <ScrollArea label="Sizes" style={{ height: 100 }}>
      <Text>1 in</Text>
    </ScrollArea>,
  );
  expect(screen.getByLabelText("Sizes")).toBeTruthy();
});
test("a separator with a word shows the word", async () => {
  await show(<Separator label="or" />);
  expect(screen.getByText("or")).toBeTruthy();
});
test("a save bar saves, discards and is gone when clean", async () => {
  const save = jest.fn();
  const discard = jest.fn();
  const r = await show(<SaveBar state="unsaved" onSave={save} onDiscard={discard} />);
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  await fireEvent.press(screen.getByRole("button", { name: "Discard" }));
  expect(save).toHaveBeenCalledTimes(1);
  expect(discard).toHaveBeenCalledTimes(1);
  await r.unmount();
  const busy = await show(<SaveBar state="saving" onSave={save} onDiscard={discard} />);
  expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
  await busy.unmount();
  const failed = await show(<SaveBar state="failed" onSave={save} />);
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  await failed.unmount();
  await show(<SaveBar state="clean" onSave={save} />);
  expect(screen.queryByRole("button")).toBeNull();
});
test("a bottom bar says which place is open and what waits", async () => {
  const go = jest.fn();
  await show(
    <BottomBar fixed={false}>
      <BottomBarItem icon={<IconHome />} active>
        Home
      </BottomBarItem>
      <BottomBarItem icon={<IconHome />} badge={3} onPress={go}>
        Inbox
      </BottomBarItem>
    </BottomBar>,
  );
  expect(screen.getByRole("link", { name: "Home" })).toBeSelected();
  await fireEvent.press(screen.getByRole("link", { name: "Inbox, 3 new" }));
  expect(go).toHaveBeenCalled();
});
test("a handle moves its border in steps, up to the limits", async () => {
  const sizes = jest.fn();
  await show(
    <ResizableGroup onLayoutChange={sizes}>
      <ResizablePanel defaultSize="35%" minSize="20%">
        A
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel minSize="30%">B</ResizablePanel>
    </ResizableGroup>,
  );
  const handle = screen.getByRole("adjustable", { name: "Resize" });
  const press = (actionName: string) =>
    fireEvent(handle, "accessibilityAction", { nativeEvent: { actionName } });
  expect(handle).toHaveAccessibilityValue({ min: 20, max: 100, now: 35 });
  await press("increment");
  expect(sizes).toHaveBeenLastCalledWith([40, 60]);
  for (let i = 0; i < 8; i++) await press("decrement");
  expect(handle).toHaveAccessibilityValue({ now: 20 });
  for (let i = 0; i < 20; i++) await press("increment");
  expect(handle).toHaveAccessibilityValue({ now: 70 });
});
