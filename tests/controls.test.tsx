import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import type * as React from "react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { byKey, snap, useDrag } from "@/registry/paradise/lib/drag";
import { BallValve } from "@/registry/paradise/ui/ball-valve";
import { BoltRing, crosswise } from "@/registry/paradise/ui/bolt-ring";
import { BreakerPanel } from "@/registry/paradise/ui/breaker-panel";
import { CodeLock } from "@/registry/paradise/ui/code-lock";
import { DrawerStack } from "@/registry/paradise/ui/drawer-stack";
import { DrumPicker } from "@/registry/paradise/ui/drum-picker";
import { GuardButton } from "@/registry/paradise/ui/guard-button";
import { KeyBank } from "@/registry/paradise/ui/key-bank";
import { PaperTray } from "@/registry/paradise/ui/paper-tray";
import { PullCord } from "@/registry/paradise/ui/pull-cord";
import { RangeFaders } from "@/registry/paradise/ui/range-faders";
import { RockerSwitch } from "@/registry/paradise/ui/rocker-switch";
import { RotaryKnob } from "@/registry/paradise/ui/rotary-knob";
import { StampPad } from "@/registry/paradise/ui/stamp-pad";
import { TearTicket } from "@/registry/paradise/ui/tear-ticket";
import { ThrottleLever } from "@/registry/paradise/ui/throttle-lever";

const LEVELS = [
  { value: "low", label: "Low" },
  { value: "mid", label: "Middle" },
  { value: "high", label: "High" },
];
const STAMPS = [
  { value: "yes", label: "Approve", mark: "Approved" },
  { value: "no", label: "Reject", mark: "Rejected" },
];
const COLUMNS = [
  {
    id: "day",
    label: "Day",
    options: [
      { value: "mon", label: "Monday" },
      { value: "tue", label: "Tuesday" },
      { value: "wed", label: "Wednesday" },
    ],
  },
  {
    id: "hour",
    label: "Hour",
    options: [
      { value: "08", label: "08" },
      { value: "09", label: "09" },
    ],
  },
] as const;
const DRAWERS = [
  { id: "a", label: "Lines", children: <button type="button">Print</button> },
  { id: "b", label: "Papers", children: <p>Three files</p> },
];
const JOBS = [
  { id: "prices", label: "Price list", note: "Every hour", on: true },
  { id: "bank", label: "Bank", on: true, tripped: "password changed" },
];
/** Someone who asked for less movement: every spring stands at its end at once. */
const less = (on: boolean) =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (q) =>
      ({
        matches: on && q.includes("reduced-motion"),
        media: q,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
/** Pulls at one speed, 30 ms a step: by the real clock a busy machine makes a throw out of it now and then. */
const pull = (el: Element, [dx, dy]: [number, number], steps = 6) => {
  let at = 1000;
  const send = (kind: "pointerDown" | "pointerMove" | "pointerUp", part: number) => {
    const event = createEvent[kind](el, {
      button: 0,
      pointerId: 1,
      clientX: dx * part,
      clientY: dy * part,
    });
    Object.defineProperty(event, "timeStamp", { value: (at += 30) });
    fireEvent(el, event);
  };
  send("pointerDown", 0);
  for (let i = 1; i <= steps; i++) send("pointerMove", i / steps);
  send("pointerUp", 1);
};
beforeEach(() => void less(false));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("a step has no crumbs and stays between its ends", () => {
  expect(snap(0.30000000000000004, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
  expect(byKey("ArrowUp", 10, { min: 0, max: 10, step: 1 })).toBe(10);
  expect(byKey("PageDown", 10, { min: 0, max: 10, step: 1 })).toBe(5);
  expect(byKey("a", 1, { min: 0, max: 10, step: 1 })).toBeUndefined();
});
test("bolts are tightened crosswise, each once", () => {
  for (const n of [3, 4, 6, 8, 12, 16]) {
    const order = crosswise(n);
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
    if (n > 3)
      expect(Math.abs((order[1] ?? 0) - (order[0] ?? 0))).toBeGreaterThanOrEqual(Math.floor(n / 2));
  }
});

const SLIDERS: [
  string,
  (p: { onValueChange: () => void; disabled?: boolean }) => React.ReactNode,
  string,
  [string, unknown][],
][] = [
  [
    "knob",
    (p) => <RotaryKnob label="Part" defaultValue={5} max={10} format={(n) => `${n} days`} {...p} />,
    "slider",
    [
      ["{ArrowUp}", 6],
      ["{End}", 10],
      ["{Home}", 0],
    ],
  ],
  [
    "lever",
    (p) => <ThrottleLever label="Part" options={LEVELS} defaultValue="low" {...p} />,
    "slider",
    [
      ["{ArrowUp}", "mid"],
      ["{End}", "high"],
      ["{ArrowDown}", "mid"],
    ],
  ],
];
for (const [name, make, role, keys] of SLIDERS)
  test(`${name}: the keys set it, and not when it is off`, async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    const { rerender } = render(make({ onValueChange: seen }));
    const el = screen.getByRole(role, { name: "Part" });
    await user.tab();
    expect(document.activeElement).toBe(el);
    for (const [key, value] of keys) {
      await user.keyboard(key);
      expect(seen).toHaveBeenLastCalledWith(value);
    }
    expect(el.getAttribute("aria-valuetext")).toBeTruthy();
    seen.mockClear();
    rerender(make({ onValueChange: seen, disabled: true }));
    fireEvent.keyDown(el, { key: "Home" });
    pull(el, [40, -60]);
    expect(seen).not.toHaveBeenCalled();
    expect(el.getAttribute("aria-disabled")).toBe("true");
  });
test("knob: it follows a finger round its middle and stops at its end", () => {
  const seen = vi.fn();
  render(<RotaryKnob label="Part" defaultValue={0} max={10} onValueChange={seen} />);
  const el = screen.getByRole("slider");
  // The middle is at 0, 0 here. From lower left over the top to the right, and on.
  const at = (deg: number) => ({
    pointerId: 1,
    clientX: Math.sin((deg * Math.PI) / 180) * 60,
    clientY: -Math.cos((deg * Math.PI) / 180) * 60,
  });
  fireEvent.pointerDown(el, { button: 0, ...at(-135) });
  for (let d = -130; d <= 0; d += 5) fireEvent.pointerMove(el, at(d));
  expect(seen).toHaveBeenLastCalledWith(5);
  for (let d = 5; d <= 175; d += 5) fireEvent.pointerMove(el, at(d));
  expect(seen).toHaveBeenLastCalledWith(10);
  fireEvent.pointerUp(el, at(175));
  expect(el.getAttribute("aria-valuenow")).toBe("10");
});
test("range faders: two sliders with their own names, one pushes the other", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  render(
    <RangeFaders
      label="Price"
      max={10}
      defaultValue={[2, 3]}
      names={["Lowest", "Highest"]}
      onValueChange={seen}
      format={(n) => `$${n}`}
    />,
  );
  const low = screen.getByLabelText("Price, lowest");
  expect(low.getAttribute("aria-valuetext")).toBe("$2");
  act(() => low.focus());
  await user.keyboard("{ArrowRight}");
  expect(seen).toHaveBeenLastCalledWith([3, 3]);
  act(() => screen.getByLabelText("Price, highest").focus());
  await user.keyboard("{End}");
  expect(seen).toHaveBeenLastCalledWith([3, 10]);
});
test("drum picker: arrows and letters turn a drum, the others stay", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  render(
    <DrumPicker
      label="When"
      columns={COLUMNS}
      defaultValue={{ day: "mon", hour: "08" }}
      onValueChange={seen}
    />,
  );
  const day = screen.getByRole("spinbutton", { name: "Day" });
  act(() => day.focus());
  await user.keyboard("{ArrowUp}");
  expect(seen).toHaveBeenLastCalledWith({ day: "tue", hour: "08" });
  await user.keyboard("w");
  expect(day.getAttribute("aria-valuetext")).toBe("Wednesday");
  pull(screen.getByRole("spinbutton", { name: "Hour" }), [0, -40]);
  expect(seen).toHaveBeenLastCalledWith({ day: "wed", hour: "09" });
});

for (const [name, make] of [
  ["rocker", (p) => <RockerSwitch label="Part" {...p} />],
  ["valve", (p) => <BallValve label="Part" {...p} />],
] as [
  string,
  (p: { onCheckedChange: (on: boolean) => void; disabled?: boolean }) => React.ReactNode,
][])
  test(`${name}: a switch for a click and for Space`, async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    const { rerender } = render(make({ onCheckedChange: seen }));
    const el = screen.getByRole("switch", { name: /Part/ });
    await user.click(el);
    expect(seen).toHaveBeenLastCalledWith(true);
    act(() => el.focus());
    await user.keyboard(" ");
    expect(seen).toHaveBeenLastCalledWith(false);
    expect(seen).toHaveBeenCalledTimes(2);
    rerender(make({ onCheckedChange: seen, disabled: true }));
    await user.click(el);
    expect(seen).toHaveBeenCalledTimes(2);
  });
test("key bank: one key is always in, and several when it is asked for", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  const { unmount } = render(<KeyBank label="Show" options={LEVELS} onValueChange={seen} />);
  const [low, mid] = [
    screen.getByRole("button", { name: "Low" }),
    screen.getByRole("button", { name: "Middle" }),
  ];
  expect(low.getAttribute("aria-pressed")).toBe("true");
  await user.click(low);
  expect(seen).not.toHaveBeenCalled();
  await user.click(mid);
  expect(seen).toHaveBeenLastCalledWith(["mid"]);
  expect(low.getAttribute("aria-pressed")).toBe("false");
  unmount();
  render(
    <KeyBank label="Show" options={LEVELS} multiple defaultValue={["low"]} onValueChange={seen} />,
  );
  await user.click(screen.getByRole("button", { name: "High" }));
  expect(seen).toHaveBeenLastCalledWith(["low", "high"]);
});
test("guarded button: shut there is nothing to press, open it does its work once, Esc shuts it", async () => {
  const user = userEvent.setup();
  const gone = vi.fn();
  render(<GuardButton onConfirm={gone}>Cancel order</GuardButton>);
  const lid = screen.getByRole("button", { name: /Lift to unlock/ });
  const button = screen
    .getByText("Cancel order", { selector: "[data-slot=push-button] *, [data-slot=push-button]" })
    .closest("button") as HTMLElement;
  expect(button.closest("[inert]")).toBeTruthy();
  expect(lid.getAttribute("aria-expanded")).toBe("false");
  act(() => lid.focus());
  await user.keyboard("{Enter}");
  expect(lid.getAttribute("aria-expanded")).toBe("true");
  expect(button.closest("[inert]")).toBeNull();
  await user.click(button);
  expect(gone).toHaveBeenCalledOnce();
  act(() => lid.focus());
  await user.keyboard("{Escape}");
  expect(lid.getAttribute("aria-expanded")).toBe("false");
});
test("stamps: arrows look, Space decides, and the mark says who and when", async () => {
  less(true);
  const user = userEvent.setup();
  const seen = vi.fn();
  render(
    <StampPad label="Order 7" options={STAMPS} onValueChange={seen} by="M. Gale" on="31 Dec" />,
  );
  const [yes, no] = screen.getAllByRole("radio") as [HTMLElement, HTMLElement];
  act(() => yes.focus());
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(no);
  expect(seen).not.toHaveBeenCalled();
  await user.keyboard(" ");
  expect(seen).toHaveBeenLastCalledWith("no");
  await vi.waitFor(() => expect(screen.getByRole("status").textContent).toContain("Rejected"));
  expect(document.body.textContent).toContain("M. Gale, 31 Dec");
});
test("bolt ring: a progress bar in steps", () => {
  const { rerender } = render(<BoltRing label="Packed" value={3} max={8} />);
  const bar = screen.getByRole("progressbar", { name: "Packed" });
  expect(bar.getAttribute("aria-valuetext")).toBe("3 of 8");
  rerender(<BoltRing label="Packed" value={8} max={8} done="All packed" />);
  expect(bar.getAttribute("aria-valuenow")).toBe("8");
  expect(bar.textContent).toContain("All packed");
});
test("code lock: a wrong code is said and cleared, the right one opens it", async () => {
  const user = userEvent.setup();
  const opened = vi.fn();
  render(<CodeLock label="Code" check={(c) => c === "2468"} onOpen={opened} />);
  const input = screen.getByRole("textbox", { name: "Code" }) as HTMLInputElement;
  await user.type(input, "1x111");
  expect(await screen.findByRole("status")).toHaveProperty("textContent", "That is not the code");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  await vi.waitFor(() => expect(input.value).toBe(""), { timeout: 1500 });
  await user.type(input, "2468");
  await vi.waitFor(() => expect(opened).toHaveBeenCalledWith("2468"));
  expect(screen.getByRole("status").textContent).toBe("Open");
});
test("pull cord: a short pull does nothing, a long one asks once, and it waits for the answer", async () => {
  let end = () => {};
  const work = vi.fn(() => new Promise<void>((r) => (end = r)));
  render(<PullCord onPull={work}>Fetch prices</PullCord>);
  const b = screen.getByRole("button", { name: "Fetch prices" });
  pull(b, [0, 12]);
  expect(work).not.toHaveBeenCalled();
  pull(b, [0, 90]);
  expect(work).toHaveBeenCalledOnce();
  expect(b.getAttribute("aria-busy")).toBe("true");
  pull(b, [0, 90]);
  expect(work).toHaveBeenCalledOnce();
  await act(async () => end());
  expect(b.getAttribute("aria-busy")).toBeNull();
  // From the keyboard it pulls itself.
  await userEvent.click(b);
  await vi.waitFor(() => expect(work).toHaveBeenCalledTimes(2));
});
test("drawers: one open, what is shut cannot be reached, and the height stays", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  render(<DrawerStack label="Order" items={DRAWERS} onValueChange={seen} />);
  const [a, b] = [
    screen.getByRole("button", { name: "Lines" }),
    screen.getByRole("button", { name: "Papers" }),
  ];
  const box = document.querySelector<HTMLElement>("[data-slot=drawer-stack] > div");
  const high = box?.style.height;
  expect(screen.getByText("Print").closest("[inert]")).toBeTruthy();
  await user.click(a);
  expect(seen).toHaveBeenLastCalledWith("a");
  expect(screen.getByText("Print").closest("[inert]")).toBeNull();
  act(() => b.focus());
  await user.keyboard("{Enter}");
  expect(seen).toHaveBeenLastCalledWith("b");
  expect(a.getAttribute("aria-expanded")).toBe("false");
  pull(b, [0, -160]);
  expect(seen).toHaveBeenLastCalledWith(null);
  expect(box?.style.height).toBe(high);
});
test("tear-off slip: a little pull is given back, a long one tears once", async () => {
  const sent = vi.fn();
  render(
    <TearTicket action="Send" onTear={sent}>
      Pick list
    </TearTicket>,
  );
  const stub = screen.getByRole("button", { name: /Send/ });
  pull(stub, [0, 20]);
  expect(sent).not.toHaveBeenCalled();
  pull(stub, [0, 80]);
  expect(sent).toHaveBeenCalledOnce();
  expect(screen.getByRole("status").textContent).toBe("Sent");
  expect(stub.closest("[inert]") ?? stub.hasAttribute("inert")).toBeTruthy();
});
test("tear-off slip: Enter tears, a new stub comes, and nothing happens when it is off", async () => {
  const sent = vi.fn();
  const { rerender } = render(
    <TearTicket action="Send" onTear={sent} resetAfter={40}>
      List
    </TearTicket>,
  );
  const stub = screen.getByRole("button", { name: /Send/ });
  act(() => stub.focus());
  await userEvent.keyboard("{Enter}");
  expect(sent).toHaveBeenCalledOnce();
  await vi.waitFor(() => expect(stub.hasAttribute("inert")).toBe(false));
  rerender(
    <TearTicket action="Send" onTear={sent} disabled>
      List
    </TearTicket>,
  );
  await userEvent.click(stub);
  expect(sent).toHaveBeenCalledOnce();
});
test("paper tray: files come in by the window and by hand, wrong ones do not, and each has a way out", async () => {
  const user = userEvent.setup({ applyAccept: false });
  const seen = vi.fn();
  render(<PaperTray label="Papers" accept=".pdf,image/*" max={3} onValueChange={seen} />);
  const [pdf, png, exe] = [
    new File(["a"], "invoice.pdf", { type: "application/pdf" }),
    new File(["b"], "photo.png", { type: "image/png" }),
    new File(["c"], "tool.exe"),
  ];
  await user.upload(screen.getByLabelText(/^Papers/), pdf);
  expect(seen).toHaveBeenLastCalledWith([pdf]);
  const zone = document.querySelector("[data-slot=paper-tray] > div") as Element;
  fireEvent.dragEnter(zone);
  fireEvent.drop(zone, { dataTransfer: { files: [png, exe] } });
  expect(seen).toHaveBeenLastCalledWith([pdf, png]);
  expect(screen.getByRole("status").textContent).toBe("1 added, 1 not taken");
  await user.click(screen.getByRole("button", { name: "Take out invoice.pdf" }));
  expect(seen).toHaveBeenLastCalledWith([png]);
});
test("breaker panel: a tripped one says why and is reset, the main one is a switch of its own", async () => {
  const user = userEvent.setup();
  const [one, all] = [vi.fn(), vi.fn()];
  render(<BreakerPanel label="Jobs" breakers={JOBS} onChange={one} main onMainChange={all} />);
  const bank = screen.getByRole("switch", { name: "Bank" });
  expect(bank.getAttribute("aria-checked")).toBe("false");
  const why = document.getElementById(bank.getAttribute("aria-describedby") ?? "");
  expect(why?.textContent).toBe("Stopped: password changed");
  await user.click(bank);
  expect(one).toHaveBeenLastCalledWith("bank", true);
  await user.click(screen.getByRole("switch", { name: "Price list" }));
  expect(one).toHaveBeenLastCalledWith("prices", false);
  await user.click(screen.getByRole("switch", { name: "Everything" }));
  expect(all).toHaveBeenLastCalledWith(false);
});

const EVERY: [string, React.ReactNode][] = [
  ["knob", <RotaryKnob key="1" label="Stock" />],
  ["lever", <ThrottleLever key="1" label="Priority" options={LEVELS} />],
  ["faders", <RangeFaders key="1" label="Price" counts={[1, 2, 3]} />],
  [
    "drums",
    <DrumPicker key="1" label="When" columns={COLUMNS} defaultValue={{ day: "mon", hour: "08" }} />,
  ],
  ["rocker", <RockerSwitch key="1" label="Line 2" hint="Saw" />],
  ["valve", <BallValve key="1" label="Water" />],
  ["keys", <KeyBank key="1" label="Show" options={LEVELS} />],
  [
    "guard",
    <GuardButton key="1" onConfirm={() => undefined}>
      Delete
    </GuardButton>,
  ],
  ["stamps", <StampPad key="1" label="Order" options={STAMPS} />],
  ["bolts", <BoltRing key="1" label="Packed" value={2} />],
  ["lock", <CodeLock key="1" label="Code" check={() => true} />],
  [
    "cord",
    <PullCord key="1" onPull={() => undefined}>
      Fetch
    </PullCord>,
  ],
  ["drawers", <DrawerStack key="1" label="Order" items={DRAWERS} defaultValue="a" />],
  [
    "slip",
    <TearTicket key="1" action="Send" onTear={() => undefined}>
      List
    </TearTicket>,
  ],
  ["tray", <PaperTray key="1" label="Papers" defaultValue={[new File(["a"], "a.pdf")]} />],
  [
    "breakers",
    <BreakerPanel key="1" label="Jobs" breakers={JOBS} onChange={() => undefined} main />,
  ],
];
test.each(EVERY)("%s: axe finds nothing in its roles and names", async (_, part) => {
  render(<main>{part}</main>);
  const { violations } = await axe.run(document.body, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    resultTypes: ["violations"],
  });
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
});
test("with less movement every part is at its end at once and asks for no frame", () => {
  less(true);
  const frame = vi.spyOn(window, "requestAnimationFrame");
  for (const [name, part] of EVERY) {
    const { container, unmount } = render(part);
    const el =
      within(container).queryAllByRole("slider")[0] ??
      within(container).queryAllByRole("switch")[0] ??
      within(container).queryAllByRole("button")[0];
    if (el) {
      fireEvent.keyDown(el, { key: "ArrowUp" });
      fireEvent.click(el);
    }
    // Base UI measures on frames of its own, so only our springs are asked.
    const ours = frame.mock.calls.filter(
      ([f]) => String(f).includes("#last") || String(f).includes("this.set"),
    );
    expect(ours, name).toEqual([]);
    unmount();
  }
});

test("what is held still before it is let go is not thrown", async () => {
  const speeds: number[] = [];
  function Thing() {
    const on = useDrag({ end: (d) => speeds.push(d.vx) });
    return <div data-testid="thing" {...on} />;
  }
  render(<Thing />);
  const thing = screen.getByTestId("thing");
  const rest = (ms: number) => new Promise((done) => setTimeout(done, ms));
  for (const ms of [0, 120]) {
    fireEvent.pointerDown(thing, { pointerId: 1, button: 0, clientX: 0, clientY: 0 });
    await rest(20);
    fireEvent.pointerMove(thing, { pointerId: 1, clientX: 60, clientY: 0 });
    await rest(ms);
    fireEvent.pointerUp(thing, { pointerId: 1, clientX: 60, clientY: 0 });
  }
  expect(speeds[0]).toBeGreaterThan(500);
  expect(speeds[1]).toBe(0);
});
