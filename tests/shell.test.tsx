import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import BottomBarDemo from "../docs/demos/bottom-bar";
import ColorPickerDemo from "../docs/demos/color-picker";
import ColumnChooserDemo from "../docs/demos/column-chooser";
import CopyButtonDemo from "../docs/demos/copy-button";
import FilterBarDemo from "../docs/demos/filter-bar";
import SaveBarDemo from "../docs/demos/save-bar";
import ThemeSwitcherDemo from "../docs/demos/theme-switcher";
import UserMenuDemo from "../docs/demos/user-menu";
import { BottomBar, BottomBarItem } from "@/registry/paradise/ui/bottom-bar";
import { ColorPicker, hexToHsv, hsvToHex, normalHex } from "@/registry/paradise/ui/color-picker";
import { type ChooserColumn, ColumnChooser } from "@/registry/paradise/ui/column-chooser";
import { CopyButton } from "@/registry/paradise/ui/copy-button";
import { SaveBar } from "@/registry/paradise/ui/save-bar";
import { ThemeSwitcher } from "@/registry/paradise/ui/theme-switcher";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const status = () =>
  screen
    .getAllByRole("status")
    .map((s) => s.textContent)
    .join("");

test("every example draws", () => {
  for (const Demo of [
    BottomBarDemo,
    ColorPickerDemo,
    ColumnChooserDemo,
    CopyButtonDemo,
    FilterBarDemo,
    SaveBarDemo,
    ThemeSwitcherDemo,
    UserMenuDemo,
  ]) {
    expect(render(<Demo />).container.firstChild).not.toBeNull();
    cleanup();
  }
});

test("copying writes the text and says so, and the handler of the app runs too", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  const onClick = vi.fn();
  const onCopy = vi.fn();
  render(<CopyButton text="abc" onClick={onClick} onCopy={onCopy} />);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(write).toHaveBeenCalledWith("abc");
  expect(onClick).toHaveBeenCalledOnce();
  expect(onCopy).toHaveBeenCalledWith("abc");
  expect(status()).toBe("Copied");
});
test("a clipboard that refuses, or is not there, is told", async () => {
  const user = userEvent.setup();
  const onCopyError = vi.fn();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  render(<CopyButton text="abc" onCopyError={onCopyError} />);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(status()).toBe("Could not copy");
  vi.spyOn(navigator, "clipboard", "get").mockReturnValue(undefined as unknown as Clipboard);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));
  expect(onCopyError).toHaveBeenCalledTimes(2);
  expect(status()).toBe("Could not copy");
});

test("the theme switcher works held and on its own", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<ThemeSwitcher onValueChange={told} />);
  expect(screen.getByRole("radio", { name: "System" }).getAttribute("aria-checked")).toBe("true");
  await user.click(screen.getByRole("radio", { name: "Dark" }));
  expect(told).toHaveBeenCalledWith("dark");
  expect(screen.getByRole("radio", { name: "Dark" }).getAttribute("aria-checked")).toBe("true");
  cleanup();
  render(<ThemeSwitcher value="light" onValueChange={told} />);
  await user.click(screen.getByRole("radio", { name: "Dark" }));
  expect(screen.getByRole("radio", { name: "Light" }).getAttribute("aria-checked")).toBe("true");
});

test("the user menu names who is signed in and signs out", async () => {
  const user = userEvent.setup();
  render(<UserMenuDemo />);
  await user.click(screen.getByRole("button", { name: "Account of Sample User" }));
  expect(await screen.findByText("user@example.com")).toBeTruthy();
  await user.click(screen.getByRole("menuitem", { name: "Sign out" }));
  expect(screen.getByText("Signed out")).toBeTruthy();
});

test("the save bar shows each state and cannot be pressed twice", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  const discard = vi.fn();
  const bar = (state: React.ComponentProps<typeof SaveBar>["state"]) => (
    <SaveBar state={state} onSave={save} onDiscard={discard} />
  );
  const view = render(bar("clean"));
  expect(screen.queryByRole("button")).toBeNull();
  view.rerender(bar("unsaved"));
  expect(status()).toBe("You have unsaved changes");
  await user.click(screen.getByRole("button", { name: "Save" }));
  await user.click(screen.getByRole("button", { name: "Discard" }));
  expect([save.mock.calls.length, discard.mock.calls.length]).toEqual([1, 1]);
  view.rerender(bar("saving"));
  expect(screen.getByRole("button", { name: "Discard" }).hasAttribute("disabled")).toBe(true);
  await user.click(screen.getByRole("button", { name: /Save/ }));
  expect(save).toHaveBeenCalledOnce();
  view.rerender(bar("saved"));
  expect(status()).toBe("Saved");
  await user.click(screen.getByRole("button", { name: /Save/ }));
  expect(save).toHaveBeenCalledOnce();
  view.rerender(bar("failed"));
  expect(status()).toContain("Could not save");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(save).toHaveBeenCalledTimes(2);
});

test("the bottom bar marks the place, reads the badge and keeps both click handlers", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
  render(
    <BottomBar>
      <BottomBarItem icon={<i />} href="#a" active onClick={onClick}>
        Home
      </BottomBarItem>
      <BottomBarItem icon={<i />} href="#b" badge={120}>
        Inbox
      </BottomBarItem>
    </BottomBar>,
  );
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(nav.className).toContain("fixed");
  expect(nav.className).toContain("safe-area-inset-bottom");
  const home = within(nav).getByRole("link", { name: "Home" });
  expect(home.getAttribute("aria-current")).toBe("page");
  expect(within(nav).getByRole("link", { name: /Inbox.*120 new/ }).textContent).toContain("99+");
  await user.click(home);
  expect(onClick).toHaveBeenCalledOnce();
});

test("filters are removed one by one, added, and cleared", async () => {
  const user = userEvent.setup();
  render(<FilterBarDemo />);
  const add = screen.getByRole("button", { name: "Add filter" });
  await user.click(add);
  await user.click(await screen.findByRole("menuitem", { name: "Priority: High" }));
  expect(screen.getByRole("button", { name: "Remove filter Priority: High" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Remove filter Status: Open" }));
  expect(screen.queryByRole("button", { name: "Remove filter Status: Open" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear all" }));
  expect(screen.queryByRole("button", { name: /Remove filter/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
  expect(document.activeElement).toBe(add);
});

function Columns({ told }: { told: (ids: string) => void }) {
  const [columns, set] = React.useState<ChooserColumn[]>([
    { id: "a", label: "Alpha", locked: true },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma", hidden: true },
  ]);
  return (
    <ColumnChooser
      columns={columns}
      onColumnsChange={(next) => {
        told(next.map((c) => (c.hidden ? `-${c.id}` : c.id)).join());
        set(next);
      }}
    />
  );
}
test("columns are shown, hidden and moved with the keys", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<Columns told={told} />);
  const box = (name: string) => screen.getByRole("checkbox", { name });
  expect(box("Alpha").getAttribute("aria-disabled")).toBe("true");
  await user.click(box("Gamma"));
  expect(told).toHaveBeenLastCalledWith("a,b,c");
  told.mockClear();
  box("Beta").focus();
  await user.keyboard(" ");
  expect(told.mock.calls).toEqual([["a,-b,c"]]);
  screen.getByRole("button", { name: "Move Gamma" }).focus();
  await user.keyboard(" {ArrowUp}{ArrowUp} ");
  expect(told).toHaveBeenLastCalledWith("c,a,-b");
});
test("the last column that is shown stays", () => {
  render(
    <ColumnChooser
      columns={[
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta", hidden: true },
      ]}
      onColumnsChange={() => undefined}
    />,
  );
  expect(screen.getByRole("checkbox", { name: "Alpha" }).getAttribute("aria-disabled")).toBe(
    "true",
  );
});

test("colours go to hex and back", () => {
  expect(normalHex("ABC")).toBe("#aabbcc");
  expect(normalHex("#12345")).toBeNull();
  for (const hex of ["#000000", "#ffffff", "#808080", "#1565c0", "#c62828", "#00ff7f"])
    expect(hsvToHex(hexToHsv(hex))).toBe(hex);
});
test("the area answers the keys and keeps the hue of a grey", () => {
  const told = vi.fn();
  render(<ColorPicker defaultValue="#ff0000" onValueChange={told} />);
  const area = screen.getByRole("slider", { name: "Hue and saturation" });
  fireEvent.keyDown(area, { key: "ArrowRight", shiftKey: true });
  expect(told).toHaveBeenLastCalledWith("#ff2a00");
  fireEvent.keyDown(area, { key: "PageDown" });
  expect(area.getAttribute("aria-valuetext")).toContain("saturation 90 percent");
  for (let i = 0; i < 12; i++) fireEvent.keyDown(area, { key: "PageDown" });
  expect(told).toHaveBeenLastCalledWith("#ffffff");
  expect(area.getAttribute("aria-valuenow")).toBe("10");
});
test("the field takes a colour, marks a wrong one and escape puts it back", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<ColorPicker defaultValue="#ff0000" onValueChange={told} />);
  const field = screen.getByRole("textbox", { name: "Hex colour" }) as HTMLInputElement;
  await user.clear(field);
  await user.type(field, "#00ff00");
  expect(told).toHaveBeenLastCalledWith("#00ff00");
  await user.clear(field);
  await user.type(field, "zz{Enter}");
  expect(field.getAttribute("aria-invalid")).toBe("true");
  await user.keyboard("{Escape}");
  expect(field.value).toBe("#00ff00");
  await user.clear(field);
  await user.type(field, "00f{Enter}");
  expect(told).toHaveBeenLastCalledWith("#0000ff");
});
test("a swatch is chosen, and a held colour does not move without the app", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  const swatches = [
    { value: "#112233", label: "Ink" },
    { value: "#445566", label: "Steel" },
  ];
  render(<ColorPicker value="#112233" onValueChange={told} swatches={swatches} />);
  await user.click(screen.getByRole("radio", { name: "Steel" }));
  expect(told).toHaveBeenLastCalledWith("#445566");
  expect(screen.getByRole("radio", { name: "Ink" }).getAttribute("aria-checked")).toBe("true");
});
