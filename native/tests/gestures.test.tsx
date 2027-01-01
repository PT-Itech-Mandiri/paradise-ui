import { act, fireEvent, screen } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import { AccessibilityInfo, Dimensions, Text } from "react-native";
import BubbleSliderDemo from "@/demos/bubble-slider";
import DockDemo from "@/demos/dock";
import DownloadDemo from "@/demos/download-morph-button";
import BinDemo from "@/demos/drag-to-bin";
import DrawerStackDemo from "@/demos/drawer-stack";
import PaperTrayDemo from "@/demos/paper-tray";
import ShutterDemo from "@/demos/shutter-dialog";
import StoryDemo from "@/demos/story-player";
import TearDemo from "@/demos/tear-ticket";
import { BubbleSlider } from "@/registry/paradise/ui/bubble-slider";
import { Dock } from "@/registry/paradise/ui/dock";
import { DownloadMorphButton } from "@/registry/paradise/ui/download-morph-button";
import { DragToBin, lidAt, rowsOf } from "@/registry/paradise/ui/drag-to-bin";
import { DrawerStack } from "@/registry/paradise/ui/drawer-stack";
import { PaperTray } from "@/registry/paradise/ui/paper-tray";
import { StoryPlayer } from "@/registry/paradise/ui/story-player";
import { TearTicket } from "@/registry/paradise/ui/tear-ticket";
import { show } from "./look";

const DEMOS = [
  BubbleSliderDemo,
  DockDemo,
  DownloadDemo,
  BinDemo,
  DrawerStackDemo,
  PaperTrayDemo,
  ShutterDemo,
  StoryDemo,
  TearDemo,
];
const later = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};
afterEach(() => jest.useRealTimers());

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

test("a bubble slider steps with a screen reader and stops at its end", async () => {
  const changed = jest.fn();
  await show(<BubbleSlider label="Share" defaultValue={99} onValueChange={changed} />);
  const slider = screen.getByRole("adjustable", { name: "Share" });
  const act_ = async (actionName: string) => {
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName } });
  };
  await act_("increment");
  await act_("increment");
  expect(changed.mock.calls).toEqual([[100]]);
  await act_("decrement");
  expect(changed).toHaveBeenLastCalledWith(99);
});
test("a dock says where one is and goes where it is pressed", async () => {
  const go = jest.fn();
  await show(
    <Dock
      label="Places"
      items={[
        { id: "a", label: "Home", icon: null, current: true },
        { id: "b", label: "Map", icon: null, onPress: go },
      ]}
    />,
  );
  expect(screen.getByRole("button", { name: "Home" })).toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Map" }));
  expect(go).toHaveBeenCalled();
});
test("a download button reports, ends and comes back", async () => {
  jest.useFakeTimers();
  let report: (n: number) => void = () => {};
  let end: () => void = () => {};
  const work = jest.fn(
    (r: (n: number) => void) =>
      new Promise<void>((done) => {
        report = r;
        end = done;
      }),
  );
  await show(<DownloadMorphButton onDownload={work}>Get</DownloadMorphButton>);
  const button = screen.getByRole("button", { name: "Get" });
  await fireEvent.press(button);
  await fireEvent.press(button);
  expect(work).toHaveBeenCalledTimes(1);
  await act(async () => {
    report(60);
    report(20);
    end();
  });
  expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
  await later(2000);
  expect(screen.getByRole("button", { name: "Get" })).toBeTruthy();
});
test("what is thrown away by its button falls in and can be taken back", async () => {
  jest.useFakeTimers();
  expect(lidAt(0)).toBe(1);
  expect(lidAt(400)).toBe(0);
  expect(rowsOf(3, 200, [92, 92]).rows).toBe(2);
  const removed = jest.fn();
  const restored = jest.fn();
  await show(
    <DragToBin
      label="Things"
      items={[
        { id: "a", name: "Cup", node: <Text>c</Text> },
        { id: "b", name: "Key", node: <Text>k</Text> },
      ]}
      onRemove={removed}
      onRestore={restored}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Throw Cup away" }));
  expect(screen.getByText("Cup is in the bin. 1 left.")).toBeTruthy();
  await later(1000);
  expect(removed).toHaveBeenCalledWith("a");
  await fireEvent.press(screen.getByRole("button", { name: "Take it back" }));
  expect(restored).toHaveBeenCalledWith("a");
  await later(1000);
  expect(screen.getByText("2 to sort")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Throw Cup away" })).toBeTruthy();
});
test("one drawer is open at a time", async () => {
  const changed = jest.fn();
  await show(
    <DrawerStack
      label="Cabinet"
      onValueChange={changed}
      items={[
        { id: "a", label: "First", children: "one" },
        { id: "b", label: "Second", children: "two" },
      ]}
    />,
  );
  const first = screen.getByRole("button", { name: "First" });
  await fireEvent.press(first);
  expect(first).toBeExpanded();
  await fireEvent.press(screen.getByRole("button", { name: "Second" }));
  expect(changed).toHaveBeenLastCalledWith("b");
  expect(first).not.toBeExpanded();
  await fireEvent.press(screen.getByRole("button", { name: "Second" }));
  expect(changed).toHaveBeenLastCalledWith(null);
});
test("a paper tray takes what fits and lets it go again", async () => {
  const changed = jest.fn();
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [
      { name: "a.pdf", size: 2000, mimeType: "application/pdf", uri: "a", lastModified: 0 },
      { name: "b.exe", size: 10, mimeType: "application/x-exe", uri: "b", lastModified: 0 },
    ],
  });
  await show(<PaperTray label="Papers" accept=".pdf" onValueChange={changed} />);
  await fireEvent.press(screen.getByRole("button", { name: /^Papers\./ }));
  expect(screen.getByText("1 added, 1 not taken")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Take out a.pdf" }));
  expect(changed).toHaveBeenLastCalledWith([]);
});
test("a shutter opens and its button closes it", async () => {
  jest.useFakeTimers();
  await show(<ShutterDemo />);
  await fireEvent.press(screen.getByRole("button", { name: "Open bay shutter" }));
  expect(screen.getByRole("header", { name: "Dispatch gate clearance" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Close shutter" }));
  await later(1000);
  expect(screen.queryByRole("header", { name: "Dispatch gate clearance" })).toBeNull();
});
test("stories go on by themselves, wait when asked, and close after the last", async () => {
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
  await act(async () => {
    const window = { ...Dimensions.get("window"), width: 390 };
    Dimensions.set({ window, screen: window });
  });
  const index = jest.fn();
  const open = jest.fn();
  const end = jest.fn();
  await show(
    <StoryPlayer
      label="Year"
      open
      onOpenChange={open}
      onIndexChange={index}
      onEnd={end}
      stories={[
        { id: "a", title: "One", node: null },
        { id: "b", title: "Two", node: null },
      ]}
    />,
  );
  await later(3000);
  await fireEvent.press(screen.getByRole("button", { name: "Pause" }));
  await later(9000);
  expect(index).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Go on" }));
  await later(2100);
  expect(index).toHaveBeenLastCalledWith(1);
  await fireEvent.press(screen.getByRole("button", { name: "Close the stories" }));
  expect(end).toHaveBeenCalled();
  expect(open).toHaveBeenCalledWith(false);
});
test("a ticket is torn once by a press and gets a new stub", async () => {
  jest.useFakeTimers();
  const tear = jest.fn();
  await show(
    <TearTicket action="Send" onTear={tear} resetAfter={1000}>
      <Text>Slip</Text>
    </TearTicket>,
  );
  const stub = screen.getByRole("button", { name: "Send. Pull down, or press" });
  await fireEvent.press(stub);
  await fireEvent.press(stub);
  expect(tear).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Sent")).toBeTruthy();
  await later(1100);
  expect(screen.queryByText("Sent")).toBeNull();
});
