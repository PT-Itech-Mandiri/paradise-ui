import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { step } from "@/registry/paradise/lib/spring";
import { DownloadMorphButton } from "@/registry/paradise/ui/download-morph-button";
import { Empty } from "@/registry/paradise/ui/empty";
import { HoldButton } from "@/registry/paradise/ui/hold-button";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";
import { joints } from "@/registry/paradise/ui/pipe-frame";
import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";
import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";
import { PressureGauge } from "@/registry/paradise/ui/pressure-gauge";
import { PushButton } from "@/registry/paradise/ui/push-button";
import { RatchetDial, turned } from "@/registry/paradise/ui/ratchet-dial";
import { nextTurn, RollStepper } from "@/registry/paradise/ui/roll-stepper";
import {
  ShutterDialog,
  ShutterDialogContent,
  ShutterDialogHeader,
  ShutterDialogTitle,
  ShutterDialogTrigger,
} from "@/registry/paradise/ui/shutter-dialog";
import { SlideUnlock } from "@/registry/paradise/ui/slide-unlock";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";
import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";

afterEach(cleanup);
test("a spring comes to rest, also when frames are late", () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    let [x, v] = [0, 0];
    for (let t = 0; t < 2; t += dt) [x, v] = step(x, v, 1, dt, { stiffness: 1400, damping: 62 });
    expect(Math.abs(x - 1)).toBeLessThan(0.001);
    expect(Math.abs(v)).toBeLessThan(0.01);
  }
});
test("a press is most of the way down after a tenth of a second", () => {
  let [x, v] = [0, 0];
  for (let i = 0; i < 6; i++) [x, v] = step(x, v, 1, 1 / 60, { stiffness: 1400, damping: 62 });
  expect(x).toBeGreaterThan(0.85);
});
test("a wheel turns the way the number goes", () => {
  expect(nextTurn(9, 0, true)).toBe(10);
  expect(nextTurn(10, 9, false)).toBe(9);
  expect(nextTurn(3, 3, true)).toBe(3);
  expect(nextTurn(-1, 5, true)).toBe(5);
});
test("a turn over the top is a short one", () => {
  expect(turned(179, -179)).toBe(2);
  expect(turned(-179, 179)).toBe(-2);
});
test("joints stay on the straight part and come more on a long pipe", () => {
  for (const w of [260, 420, 900, 1600])
    for (const x of joints(w)) {
      expect(x).toBeGreaterThan(67);
      expect(x).toBeLessThan(w - 67);
    }
  expect(joints(1600).length).toBeGreaterThan(joints(500).length);
});
test("a promise keeps the button busy and pressed once", async () => {
  let end = () => {};
  const work = vi.fn(() => new Promise<void>((r) => (end = r)));
  render(<PushButton onClick={work}>Send</PushButton>);
  const b = screen.getByRole("button");
  await userEvent.click(b);
  expect(b.getAttribute("aria-busy")).toBe("true");
  await userEvent.click(b);
  expect(work).toHaveBeenCalledOnce();
  end();
  await vi.waitFor(() => expect(b.dataset.state).toBe("done"));
});
test("someone who cannot hold confirms with two clicks", () => {
  const gone = vi.fn();
  render(<HoldButton onConfirm={gone}>Delete</HoldButton>);
  const b = screen.getByRole("button");
  fireEvent.click(b, { detail: 0 });
  expect(gone).not.toHaveBeenCalled();
  expect(b.textContent).toContain("Press again to confirm");
  fireEvent.click(b, { detail: 0 });
  expect(gone).toHaveBeenCalledOnce();
});
test("a short press does not confirm", () => {
  const gone = vi.fn();
  render(<HoldButton onConfirm={gone}>Delete</HoldButton>);
  const b = screen.getByRole("button");
  fireEvent.pointerDown(b, { button: 0 });
  fireEvent.pointerUp(b);
  fireEvent.click(b, { detail: 1 });
  expect(gone).not.toHaveBeenCalled();
});
test("keys count, turn and tick", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  render(
    <>
      <RollStepper label="pipes" defaultValue={9} onValueChange={seen} />
      <RatchetDial label="Pressure" defaultValue={3} max={5} onValueChange={seen} />
      <PressCheckbox label="List" onCheckedChange={seen} />
    </>,
  );
  screen.getByRole("spinbutton").focus();
  await user.keyboard("{ArrowUp}");
  expect(seen).toHaveBeenLastCalledWith(10);
  screen.getByRole("slider").focus();
  await user.keyboard("{End}{ArrowRight}");
  expect(seen).toHaveBeenLastCalledWith(5);
  screen.getByRole("checkbox").focus();
  await user.keyboard(" ");
  expect(seen).toHaveBeenLastCalledWith(true);
});
test("slide unlock completes from keyboard and reports unlocked state", async () => {
  const user = userEvent.setup();
  const unlocked = vi.fn();
  render(
    <SlideUnlock label="Slide to dispatch" done="Dispatched" onUnlock={unlocked} resetAfter={0} />,
  );
  const slider = screen.getByRole("slider", { name: "Slide to dispatch" });
  slider.focus();
  await user.keyboard("{Enter}");
  expect(unlocked).toHaveBeenCalledOnce();
  expect(slider.dataset.state).toBe("unlocked");
  expect(slider.getAttribute("aria-valuenow")).toBe("100");
});
test("download morph button tracks progress and completes", async () => {
  let finish = () => {};
  const onDownload = vi.fn(
    (report: (pct: number) => void) =>
      new Promise<void>((resolve) => {
        report(45);
        finish = () => {
          report(100);
          resolve();
        };
      }),
  );
  render(
    <DownloadMorphButton onDownload={onDownload} resetAfter={0} done="Saved">
      Download spec
    </DownloadMorphButton>,
  );
  const btn = screen.getByRole("button");
  await userEvent.click(btn);
  expect(btn.dataset.state).toBe("loading");
  expect(btn.getAttribute("aria-busy")).toBe("true");
  finish();
  await vi.waitFor(() => expect(btn.dataset.state).toBe("done"));
  expect(btn.textContent).toContain("Saved");
});
test("toggle switch 3d, spring tabs, magnetic pill and tactile card work via keyboard", async () => {
  const user = userEvent.setup();
  const onSwitch = vi.fn();
  const onTab = vi.fn();
  const onPill = vi.fn();
  const onCard = vi.fn();
  render(
    <>
      <ToggleSwitch3D label="Pump" onCheckedChange={onSwitch} />
      <SpringTabs
        label="Lines"
        defaultValue="a"
        onValueChange={onTab}
        options={[
          { value: "a", label: "Line A" },
          { value: "b", label: "Line B" },
        ]}
      />
      <MagneticPill selected={false} onClick={onPill}>
        Seamless
      </MagneticPill>
      <TactileCard onClick={onCard}>Bay 01</TactileCard>
    </>,
  );
  const sw = screen.getByRole("switch", { name: "Pump" });
  sw.focus();
  await user.keyboard(" ");
  expect(onSwitch).toHaveBeenLastCalledWith(true);

  const tabA = screen.getByRole("tab", { name: "Line A" });
  tabA.focus();
  await user.keyboard("{ArrowRight}");
  expect(onTab).toHaveBeenLastCalledWith("b");

  await user.click(screen.getByRole("button", { name: "Seamless" }));
  expect(onPill).toHaveBeenCalledOnce();

  const card = screen.getByRole("button", { name: "Bay 01" });
  card.focus();
  await user.keyboard("{Enter}");
  expect(onCard).toHaveBeenCalledOnce();
});
test("an empty state has a drawing of its own, takes another picture, or none", () => {
  const { container, rerender } = render(<Empty title="Nothing here" />);
  const drawing = () => container.querySelector("[data-slot=drawing]");
  expect(drawing()?.getAttribute("aria-hidden")).toBe("true");
  rerender(<Empty title="Nothing here" picture={<img alt="Our yard" src="yard.png" />} />);
  expect(drawing()).toBeNull();
  expect(screen.getByAltText("Our yard")).toBeTruthy();
  rerender(<Empty title="Nothing here" picture={null} />);
  expect(container.querySelector("[data-slot=empty]")?.children).toHaveLength(1);
});
test("pressure gauge, pipe progress and shutter dialog expose clean semantics", async () => {
  const user = userEvent.setup();
  const onGauge = vi.fn();
  render(
    <>
      <PressureGauge
        label="Main gauge"
        defaultValue={6}
        min={0}
        max={12}
        step={1}
        onValueChange={onGauge}
      />
      <PipeProgress label="Fill" value={64} />
      <ShutterDialog>
        <ShutterDialogTrigger>Open bay</ShutterDialogTrigger>
        <ShutterDialogContent bay="BAY 04">
          <ShutterDialogHeader>
            <ShutterDialogTitle>Bay 04 ready</ShutterDialogTitle>
          </ShutterDialogHeader>
        </ShutterDialogContent>
      </ShutterDialog>
    </>,
  );
  const gauge = screen.getByRole("slider", { name: "Main gauge" });
  gauge.focus();
  await user.keyboard("{ArrowUp}");
  expect(onGauge).toHaveBeenLastCalledWith(7);

  const bar = screen.getByRole("progressbar", { name: "Fill" });
  expect(bar.getAttribute("aria-valuenow")).toBe("64");

  await user.click(screen.getByRole("button", { name: "Open bay" }));
  expect(await screen.findByRole("dialog")).toBeTruthy();
  expect(screen.getByText("Bay 04 ready")).toBeTruthy();
});
