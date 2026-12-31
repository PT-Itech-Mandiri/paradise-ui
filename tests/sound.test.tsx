import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { LEVEL, SOUNDS } from "@/registry/paradise/lib/sound";
import { Button } from "@/registry/paradise/ui/button";

/** An AudioContext that only counts. */
const made: Fake[] = [];
const param = () => ({
  value: 0,
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
});
class Fake {
  state = "running";
  currentTime = 0;
  sampleRate = 8000;
  destination = {};
  voices = 0;
  resume = vi.fn(async () => {
    this.state = "running";
  });
  suspend = vi.fn(async () => {
    this.state = "suspended";
  });
  constructor() {
    made.push(this);
  }
  #node = () => {
    const n = {
      gain: param(),
      frequency: param(),
      Q: param(),
      threshold: param(),
      knee: param(),
      ratio: param(),
      attack: param(),
      release: param(),
      type: "",
      buffer: null,
      curve: null,
      start: () => (this.voices += 1),
      stop: () => undefined,
      connect: (to: unknown) => to,
    };
    return n;
  };
  createGain = this.#node;
  createBiquadFilter = this.#node;
  createBufferSource = this.#node;
  createOscillator = this.#node;
  createDynamicsCompressor = this.#node;
  createWaveShaper = this.#node;
  createBuffer = (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) });
}
/** The line of sound lives in the module, so every test gets a fresh one. */
const fresh = async () => {
  vi.resetModules();
  const sound = await import("@/registry/paradise/lib/click-sound");
  return sound;
};
beforeEach(() => {
  made.length = 0;
  localStorage.clear();
  vi.stubGlobal("AudioContext", Fake);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("off until somebody turns it on, and then no context before the first sound", async () => {
  const { FeelProvider, useFeel } = await fresh();
  function Part() {
    const play = useFeel();
    return (
      <>
        <button type="button" onClick={() => play("down")}>
          Knock
        </button>
        <button type="button" onClick={() => play.toggle()}>
          Sound
        </button>
        <output>{play.volume}</output>
      </>
    );
  }
  const { unmount } = render(
    <FeelProvider>
      <Part />
    </FeelProvider>,
  );
  await userEvent.click(screen.getByText("Knock"));
  expect(made).toHaveLength(0);
  expect(screen.getByRole("status").textContent).toBe("off");
  await userEvent.click(screen.getByText("Sound"));
  expect(screen.getByRole("status").textContent).toBe("normal");
  expect(made).toHaveLength(0);
  await userEvent.click(screen.getByText("Knock"));
  expect(made).toHaveLength(1);
  expect(made[0]?.voices).toBeGreaterThan(3);
  // The browser paused it for a call: the next click wakes it.
  if (made[0]) made[0].state = "interrupted";
  await new Promise((r) => setTimeout(r, 30));
  await userEvent.click(screen.getByText("Knock"));
  expect(made[0]?.resume).toHaveBeenCalled();
  // Kept for the next visit.
  unmount();
  render(
    <FeelProvider>
      <Part />
    </FeelProvider>,
  );
  expect(screen.getByRole("status").textContent).toBe("normal");
});
test("the loudness is kept while it is off", async () => {
  const { FeelProvider, useFeel } = await fresh();
  let feel: ReturnType<typeof useFeel> | undefined;
  function Part() {
    feel = useFeel();
    return null;
  }
  render(
    <FeelProvider>
      <Part />
    </FeelProvider>,
  );
  act(() => feel?.setVolume("loud"));
  act(() => feel?.toggle());
  expect(feel?.volume).toBe("off");
  act(() => feel?.toggle());
  expect(feel?.volume).toBe("loud");
});
test("the old way still works: sound as a yes or no, and a volume from outside", async () => {
  const { FeelProvider, useFeel } = await fresh();
  function Part() {
    return <output>{useFeel().volume}</output>;
  }
  const { rerender } = render(
    <FeelProvider sound>
      <Part />
    </FeelProvider>,
  );
  const said = () => screen.getByRole("status").textContent;
  expect(said()).toBe("normal");
  rerender(
    <FeelProvider sound={false}>
      <Part />
    </FeelProvider>,
  );
  expect(said()).toBe("off");
  rerender(
    <FeelProvider volume="low">
      <Part />
    </FeelProvider>,
  );
  expect(said()).toBe("low");
});
test("many at once stay few: no more than ten voices start in a blink", async () => {
  const { FeelProvider, useFeel } = await fresh();
  let play: ReturnType<typeof useFeel> | undefined;
  function Part() {
    play = useFeel();
    return null;
  }
  render(
    <FeelProvider volume="loud">
      <Part />
    </FeelProvider>,
  );
  // All of it in the same moment.
  vi.spyOn(performance, "now").mockReturnValue(5000);
  for (const kind of SOUNDS) play?.(kind);
  const first = made[0]?.voices ?? 0;
  for (let i = 0; i < 200; i++) for (const kind of SOUNDS) play?.(kind);
  expect(made).toHaveLength(1);
  expect((made[0]?.voices ?? 0) - first).toBe(0);
});
test("the sound key: one click on, arrows for the loudness, and it says so", async () => {
  const { FeelProvider } = await fresh();
  const { SoundKey } = await import("@/registry/paradise/ui/sound-key");
  render(
    <FeelProvider remember={null}>
      <SoundKey />
      <Button>Plain</Button>
    </FeelProvider>,
  );
  const key = screen.getByRole("button", { name: /Turn sound on/ });
  await userEvent.click(key);
  expect(key.getAttribute("aria-pressed")).toBe("true");
  const normal = screen.getByRole("radio", { name: "Normal" });
  expect(normal.getAttribute("aria-checked")).toBe("true");
  act(() => normal.focus());
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("radio", { name: "Loud" }).getAttribute("aria-checked")).toBe("true");
});
test("loud is louder than normal, normal than low", () => {
  expect(LEVEL.off).toBe(0);
  expect(LEVEL.low).toBeLessThan(LEVEL.normal);
  expect(LEVEL.normal).toBeLessThan(LEVEL.loud);
});
