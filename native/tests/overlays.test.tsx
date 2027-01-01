import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as Clipboard from "expo-clipboard";
import AlertDialogDemo from "@/demos/alert-dialog";
import CodeDemo from "@/demos/code-block";
import CommandDemo from "@/demos/command";
import ContextDemo from "@/demos/context-menu";
import CopyDemo from "@/demos/copy-button";
import DiffDemo from "@/demos/diff-view";
import KbdDemo from "@/demos/kbd";
import MenubarDemo from "@/demos/menubar";
import NavDemo from "@/demos/navigation-menu";
import PopoverDemo from "@/demos/popover";
import PreviewDemo from "@/demos/preview-card";
import ThemeDemo from "@/demos/theme-switcher";
import TooltipDemo from "@/demos/tooltip";
import UserDemo from "@/demos/user-menu";
import { AlertDialog, AlertDialogContent } from "@/registry/paradise/ui/alert-dialog";
import { CodeBlock } from "@/registry/paradise/ui/code-block";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { CopyButton } from "@/registry/paradise/ui/copy-button";
import { diffLines, DiffView } from "@/registry/paradise/ui/diff-view";
import { Kbd, KbdGroup } from "@/registry/paradise/ui/kbd";
import { show } from "./look";

const DEMOS = {
  AlertDialogDemo,
  CodeDemo,
  CommandDemo,
  ContextDemo,
  CopyDemo,
  DiffDemo,
  KbdDemo,
  MenubarDemo,
  NavDemo,
  PopoverDemo,
  PreviewDemo,
  ThemeDemo,
  TooltipDemo,
  UserDemo,
};
const press = (
  role: "button" | "radio" | "menuitem" | "link" | "checkbox",
  name: string | RegExp,
) => fireEvent.press(screen.getByRole(role, { name }));

test("the examples draw in a few looks, right to left too", async () => {
  for (const Demo of Object.values(DEMOS))
    for (const [look, rtl] of [
      [{ style: "pop", mode: "dark" }, true],
      [{ style: "console", mode: "light" }, false],
    ] as const) {
      const r = await show(<Demo />, look, rtl);
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
});
test("an alert dialog acts only on its action", async () => {
  const done = jest.fn();
  const change = jest.fn();
  await show(
    <AlertDialog defaultOpen onOpenChange={change}>
      <AlertDialogContent title="Delete SO-1042?" action="Delete order" onAction={done}>
        This cannot be undone.
      </AlertDialogContent>
    </AlertDialog>,
  );
  expect(screen.getByRole("header", { name: "Delete SO-1042?" })).toBeTruthy();
  await press("button", "Cancel");
  expect(done).not.toHaveBeenCalled();
  expect(change).toHaveBeenLastCalledWith(false);
});
test("the action of an alert dialog runs once and closes it", async () => {
  const done = jest.fn();
  const change = jest.fn();
  await show(
    <AlertDialog defaultOpen onOpenChange={change}>
      <AlertDialogContent title="Delete?" action="Delete order" onAction={done}>
        Gone.
      </AlertDialogContent>
    </AlertDialog>,
  );
  await press("button", "Delete order");
  expect(done).toHaveBeenCalledTimes(1);
  expect(change).toHaveBeenLastCalledWith(false);
});
test("a popover opens at its button", async () => {
  await show(<PopoverDemo />);
  expect(screen.queryByText("Schedule 40")).toBeNull();
  await press("button", "What is SCH 40?");
  expect(screen.getByRole("header", { name: "Schedule 40" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "What is SCH 40?", expanded: true })).toBeTruthy();
});
test("a tooltip shows on a long press and goes by itself", async () => {
  await show(<TooltipDemo />);
  expect(screen.queryByText("Ctrl P")).toBeNull();
  await fireEvent(screen.getByRole("button", { name: "Print" }), "longPress");
  expect(screen.getByText("Ctrl P")).toBeTruthy();
  await waitFor(() => expect(screen.queryByText("Ctrl P")).toBeNull(), { timeout: 4000 });
});
test("a long press opens the context menu, and a line closes it", async () => {
  await show(<ContextDemo />);
  expect(screen.queryByRole("menuitem", { name: "Open" })).toBeNull();
  await fireEvent(screen.getByText("Right click here, or press long"), "longPress", {
    nativeEvent: { pageX: 40, pageY: 80 },
  });
  await press("menuitem", "Open");
  await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Open" })).toBeNull());
});
test("a long press on the link of a preview card opens it", async () => {
  await show(<PreviewDemo />);
  expect(screen.queryByText("312 in stock")).toBeNull();
  await fireEvent(screen.getByRole("link", { name: "weld neck flange" }), "longPress", {
    nativeEvent: { pageX: 40, pageY: 80 },
  });
  expect(screen.getByText("312 in stock")).toBeTruthy();
});
test("a menu of the menubar opens its lines", async () => {
  await show(<MenubarDemo />);
  await press("button", "View");
  expect(screen.getByRole("radio", { name: "As printed" })).toBeChecked();
});
test("the navigation menu shows the links of one word at a time", async () => {
  await show(<NavDemo />);
  await press("button", "Goods");
  expect(screen.getByRole("link", { name: /Flanges/ })).toBeTruthy();
  await press("button", "Service");
  expect(screen.queryByRole("link", { name: /Flanges/ })).toBeNull();
  await press("link", /By sea/);
  await waitFor(() => expect(screen.queryByRole("link", { name: /By sea/ })).toBeNull());
});
test("the command palette searches, and runs the line", async () => {
  const run = jest.fn();
  const change = jest.fn();
  const groups = [
    {
      label: "Pages",
      items: [
        { id: "a", label: "Orders", run: jest.fn() },
        { id: "b", label: "Products", words: "stock goods", run },
      ],
    },
  ];
  await show(<CommandPalette open onOpenChange={change} groups={groups} />);
  const field = screen.getByLabelText("Search pages and actions");
  await fireEvent.changeText(field, "stock");
  expect(screen.queryByRole("button", { name: "Orders" })).toBeNull();
  await fireEvent(field, "submitEditing");
  expect(run).toHaveBeenCalledTimes(1);
  expect(change).toHaveBeenCalledWith(false);
  await fireEvent.changeText(field, "nothing");
  expect(screen.getByText("No page or action with that name")).toBeTruthy();
});
test("the user menu says who it is and signs out", async () => {
  await show(<UserDemo />);
  await press("button", "Account of Sample User");
  expect(screen.getByText("user@example.com")).toBeTruthy();
  await press("menuitem", "Sign out");
  expect(screen.getByText("Signed out")).toBeTruthy();
});
test("the theme switcher says what was chosen", async () => {
  await show(<ThemeDemo />);
  expect(screen.getAllByRole("radio", { name: "System" })[0]).toBeChecked();
  await fireEvent.press(screen.getAllByRole("radio", { name: "Dark" })[0]!);
  expect(screen.getByText("The page would be dark.")).toBeTruthy();
});
test("keys are words", async () => {
  await show(
    <KbdGroup>
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>,
  );
  expect(screen.getByText("Ctrl")).toBeTruthy();
  expect(screen.getByText("K")).toBeTruthy();
});
test("a copy button copies, and says when it could not", async () => {
  const copied = jest.fn();
  const failed = jest.fn();
  const r = await show(<CopyButton text="ORDER-1042" onCopy={copied} />);
  await press("button", "Copy");
  expect(Clipboard.setStringAsync).toHaveBeenCalledWith("ORDER-1042");
  expect(copied).toHaveBeenCalledWith("ORDER-1042");
  await r.unmount();
  jest.mocked(Clipboard.setStringAsync).mockResolvedValueOnce(false);
  await show(<CopyButton text={() => "x"} onCopyError={failed} />);
  await press("button", "Copy");
  expect(failed).toHaveBeenCalled();
});
test("a code block wraps on demand and copies the text without numbers", async () => {
  await show(<CodeBlock label="worker.log" code={"one\ntwo\n"} />);
  const wrap = () => screen.getByRole("button", { name: "Wrap long lines" });
  expect(wrap()).not.toBeSelected();
  await fireEvent.press(wrap());
  expect(wrap()).toBeSelected();
  await press("button", "Copy");
  expect(Clipboard.setStringAsync).toHaveBeenCalledWith("one\ntwo\n");
});
test("a diff numbers the lines, folds what is far and opens it", async () => {
  const before = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`).join("\n");
  const after = before.replace("line 12", "line twelve");
  expect(diffLines(before, after).filter((l) => l.type !== "same")).toHaveLength(2);
  await show(<DiffView label="a.txt" before={before} after={after} />);
  expect(screen.getByText("1 added, 1 removed")).toBeTruthy();
  expect(screen.queryByLabelText("line 1, line 1")).toBeNull();
  await press("button", "Show 8 unchanged lines");
  expect(screen.getByLabelText("line 1, line 1")).toBeTruthy();
  expect(screen.getByLabelText("Added: line 12, line twelve")).toBeTruthy();
  await press("radio", "Split");
  expect(screen.getByRole("radio", { name: "Split" })).toBeChecked();
});
