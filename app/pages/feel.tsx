import {
  IconDownload,
  IconHeartFilled,
  IconPlus,
  IconSend,
  IconTruck,
  IconVolume,
  IconVolumeOff,
} from "@tabler/icons-react";
import * as React from "react";
import { FeelProvider } from "@/registry/paradise/lib/click-sound";
import { sit } from "@/registry/paradise/lib/pipo-poses";
import { Badge } from "@/registry/paradise/ui/badge";
import { BubbleSlider } from "@/registry/paradise/ui/bubble-slider";
import { DownloadMorphButton } from "@/registry/paradise/ui/download-morph-button";
import { HoldButton } from "@/registry/paradise/ui/hold-button";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";
import { MascotEmpty } from "@/registry/paradise/ui/mascot-empty";
import { PipeFrame } from "@/registry/paradise/ui/pipe-frame";
import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";
import { Pipo } from "@/registry/paradise/ui/pipo";
import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";
import { PressureGauge } from "@/registry/paradise/ui/pressure-gauge";
import { PushButton, type Tone } from "@/registry/paradise/ui/push-button";
import { RatchetDial } from "@/registry/paradise/ui/ratchet-dial";
import { RollStepper } from "@/registry/paradise/ui/roll-stepper";
import {
  ShutterDialog,
  ShutterDialogBody,
  ShutterDialogClose,
  ShutterDialogContent,
  ShutterDialogDescription,
  ShutterDialogFooter,
  ShutterDialogHeader,
  ShutterDialogTitle,
  ShutterDialogTrigger,
} from "@/registry/paradise/ui/shutter-dialog";
import { SlideUnlock } from "@/registry/paradise/ui/slide-unlock";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";
import { Toggle } from "@/registry/paradise/ui/toggle";
import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";

const TONES: { tone: Tone; word: string }[] = [
  { tone: "red", word: "Send order" },
  { tone: "navy", word: "Keep it" },
  { tone: "teal", word: "Approve" },
  { tone: "yellow", word: "Remind me" },
  { tone: "cream", word: "Cancel" },
  { tone: "ink", word: "Log in" },
];
const FILTERS = ["Seamless", "SCH 80", "API 5L", "Bevelled", "Mill Cert"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Part({
  name,
  how,
  children,
  className,
}: {
  name: string;
  how?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={name} className={className}>
      <h2 className="text-lg font-extrabold tracking-tight">{name}</h2>
      {how && <p className="text-sm text-muted-foreground">{how}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Tactile 3D controls and lobby-art stylized components. */
export default function Feel() {
  const [sound, setSound] = React.useState(false);
  const [bar, setBar] = React.useState(7);
  const [gone, setGone] = React.useState(0);
  const [released, setReleased] = React.useState(0);
  const [pumpOn, setPumpOn] = React.useState(true);
  const [lineTab, setLineTab] = React.useState("line-2");
  const [tags, setTags] = React.useState<Set<string>>(() => new Set(["Seamless", "SCH 80"]));
  const [cardsClicked, setCardsClicked] = React.useState(0);

  const toggleTag = (t: string) =>
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  return (
    <FeelProvider sound={sound}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 pb-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Controls you feel</h1>
            <p className="mt-1 text-base text-muted-foreground">
              Tactile 3D controls and lobby-art components with spring physics, full keyboard support and opt-in sound.
            </p>
          </div>
          <Toggle pressed={sound} onPressedChange={setSound}>
            {sound ? <IconVolume /> : <IconVolumeOff />}
            Sound {sound ? "on" : "off"}
          </Toggle>
        </header>

        <Part name="Push button" how="Press and feel the spring rebound; promises spin the valve wheel and tick">
          <div className="flex flex-wrap items-end gap-x-5 gap-y-7">
            {TONES.map(({ tone, word }) => (
              <PushButton key={tone} tone={tone}>
                {word}
              </PushButton>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-7">
            <PushButton size="lg" onClick={() => wait(1700)}>
              <IconSend />
              Send the quotation
            </PushButton>
            <PushButton size="lg" tone="navy" onClick={() => wait(1700)}>
              <IconTruck />
              Book a truck
            </PushButton>
            <PushButton size="sm" tone="cream">
              <IconDownload />
              Small
            </PushButton>
            <PushButton square tone="yellow" aria-label="Add">
              <IconPlus stroke={3.2} />
            </PushButton>
            <PushButton square size="lg" tone="red" aria-label="Like">
              <IconHeartFilled />
            </PushButton>
            <PushButton square size="sm" tone="ink" aria-label="Add one">
              <IconPlus stroke={3.2} />
            </PushButton>
            <PushButton disabled tone="teal">
              Not yet
            </PushButton>
          </div>
        </Part>

        <div className="grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
          <Part name="Hold to confirm" how="Let go early and it runs empty">
            <div className="flex flex-wrap items-center gap-5">
              <HoldButton size="lg" onConfirm={() => setGone((n) => n + 1)} done="Deleted">
                Hold to delete
              </HoldButton>
              <span className="text-sm text-muted-foreground tabular-nums">{gone} deleted</span>
            </div>
          </Part>

          <Part name="Slide to unlock" how="Drag the 3D handle across, or press Enter">
            <div className="flex flex-col gap-2">
              <SlideUnlock label="Slide to dispatch" done="Dispatched" onUnlock={() => setReleased((n) => n + 1)} />
              <span className="text-xs text-muted-foreground tabular-nums">{released} dispatched</span>
            </div>
          </Part>

          <Part name="Download morph" how="Collapses into a recessed progress bar, then springs back with a tick">
            <div className="flex flex-wrap items-center gap-4">
              <DownloadMorphButton tone="navy">Download mill cert</DownloadMorphButton>
              <DownloadMorphButton tone="red" done="Pack saved">
                Export bundle
              </DownloadMorphButton>
            </div>
          </Part>

          <Part name="Counter" how="Hold a button and the water-meter wheels accelerate">
            <RollStepper label="pipes" defaultValue={36} max={999} />
          </Part>

          <Part name="Slider" how="Throw the knob and watch the value sign swing">
            <BubbleSlider label="Discount" defaultValue={35} format={(n) => `${n} %`} className="mt-8 max-w-md" />
          </Part>

          <Part name="Toggle switch 3D" how="Physical rocker with LED indicator pips">
            <div className="flex flex-col gap-4">
              <ToggleSwitch3D label="Main line pump" checked={pumpOn} onCheckedChange={setPumpOn} tone="teal" />
              <ToggleSwitch3D label="Overpressure alarm" defaultChecked tone="red" />
            </div>
          </Part>

          <Part name="Key checkbox" how="Mechanical keycap that latches down with a drawn tick">
            <div className="flex flex-col gap-2">
              <PressCheckbox label="Mill certificate" defaultChecked />
              <PressCheckbox label="Packing list" />
              <PressCheckbox label="Paint report" disabled />
            </div>
          </Part>

          <Part name="Spring tabs and magnetic pills" how="Overshooting indicator pill and cursor-attracted filter chips">
            <div className="flex flex-col gap-5">
              <SpringTabs
                label="Pump lines"
                value={lineTab}
                onValueChange={setLineTab}
                options={[
                  { value: "line-1", label: "Line 1", badge: 4 },
                  { value: "line-2", label: "Line 2", badge: 7 },
                  { value: "line-3", label: "Line 3", badge: 2 },
                ]}
              />
              <div className="flex flex-wrap gap-2.5">
                {FILTERS.map((tag) => (
                  <MagneticPill key={tag} selected={tags.has(tag)} tone="navy" onClick={() => toggleTag(tag)}>
                    {tag}
                  </MagneticPill>
                ))}
              </div>
            </div>
          </Part>
        </div>

        <Part name="Tactile cards" how="Spring-damped 3D tilt on hover with crisp press depth">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <TactileCard tone="navy" onClick={() => setCardsClicked((n) => n + 1)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">BAY 01</span>
                <Badge variant="info">Active</Badge>
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">Seamless 12 in S80</p>
              <p className="mt-1 text-sm text-muted-foreground">64 lengths stacked on yellow rack A.</p>
            </TactileCard>
            <TactileCard tone="red" onClick={() => setCardsClicked((n) => n + 1)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">BAY 02</span>
                <Badge variant="warning">Inspection</Badge>
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">Weld Neck Flange 150#</p>
              <p className="mt-1 text-sm text-muted-foreground">Heat lot H-884 waiting for hydrotest stamp.</p>
            </TactileCard>
            <TactileCard tone="teal" onClick={() => setCardsClicked((n) => n + 1)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">BAY 04</span>
                <Badge variant="success">Cleared</Badge>
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">Gate Valve 6 in ANSI</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Ready for truck loading ({cardsClicked} taps).
              </p>
            </TactileCard>
          </div>
        </Part>

        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-[auto_auto_1fr]">
          <Part name="Valve wheel dial" how="Turn notch by notch">
            <RatchetDial label="Line pressure dial" value={bar} onValueChange={setBar} min={0} max={12} unit="bar" tone="red" />
          </Part>

          <Part name="Pressure gauge" how="Drag the meter or turn the valve">
            <PressureGauge label="Line pressure gauge" value={bar} onValueChange={setBar} min={0} max={12} step={1} unit="bar" />
          </Part>

          <PipeFrame title="Pump house, line 2" tone="yellow" perch={<Pipo pose={sit} className="h-36" />}>
            <div className="flex flex-col gap-6">
              <PipeProgress
                label="Header pressure"
                value={Math.round((bar / 12) * 100)}
                tone={bar >= 10 ? "red" : bar >= 7 ? "yellow" : "teal"}
              />
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
                <dl className="m-0 grid grid-cols-[auto_auto] gap-x-6 gap-y-1.5 text-sm">
                  <dt className="text-muted-foreground">Pressure</dt>
                  <dd className="m-0 font-extrabold tabular-nums">{bar} bar</dd>
                  <dt className="text-muted-foreground">Flow</dt>
                  <dd className="m-0 font-extrabold tabular-nums">{(bar * 3.4).toFixed(1)} m³ an hour</dd>
                  <dt className="text-muted-foreground">Pump status</dt>
                  <dd className="m-0 font-extrabold">{pumpOn ? "Running" : "Idle"}</dd>
                </dl>
                <div className="flex flex-wrap items-center gap-3">
                  <PushButton tone={bar ? "red" : "teal"} onClick={() => setBar(bar ? 0 : 7)}>
                    {bar ? "Shut line" : "Open line"}
                  </PushButton>
                  <ShutterDialog>
                    <ShutterDialogTrigger render={<PushButton tone="navy" />}>Open shutter</ShutterDialogTrigger>
                    <ShutterDialogContent bay="BAY 04" tone="navy">
                      <ShutterDialogHeader>
                        <ShutterDialogTitle>Warehouse shutter clearance</ShutterDialogTitle>
                        <ShutterDialogDescription>
                          Line 2 is currently at {bar} bar. Confirm bay clearance before raising the shutter door.
                        </ShutterDialogDescription>
                      </ShutterDialogHeader>
                      <ShutterDialogBody>
                        <PipeProgress label="Hydrotest reserve" value={Math.round((bar / 12) * 100)} tone="teal" />
                      </ShutterDialogBody>
                      <ShutterDialogFooter>
                        <ShutterDialogClose render={<PushButton size="sm" tone="cream" />}>Keep shut</ShutterDialogClose>
                        <ShutterDialogClose render={<PushButton size="sm" tone="teal" />}>Raise shutter</ShutterDialogClose>
                      </ShutterDialogFooter>
                    </ShutterDialogContent>
                  </ShutterDialog>
                </div>
              </div>
            </div>
          </PipeFrame>
        </div>

        <Part name="Pipe progress" how="Bolted steel sight-glass bars for determinate and indeterminate loads">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <PipeProgress label="Hydrotest pressure fill" value={76} tone="teal" />
            <PipeProgress label="Batch coating transfer" value={null} tone="navy" />
          </div>
        </Part>

        <Part name="Mascot empty states" how="Pipo, Flo and Flavo in lobby-art flat cel style">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <MascotEmpty
              mascot="pipo"
              pose="think"
              showBadge
              title="No matching orders"
              description="Try clearing a filter or checking another warehouse bay."
              action={<PushButton size="sm" tone="red">Reset filters</PushButton>}
            />
            <MascotEmpty
              mascot="flo"
              pose="coffee"
              showBadge
              title="All caught up"
              description="Every quotation from today has already been reviewed and sent."
              action={<PushButton size="sm" tone="navy">New quotation</PushButton>}
            />
            <MascotEmpty
              mascot="flavo"
              pose="wave"
              showBadge
              title="Ready for dispatch"
              description="Pick a lot from the yard racks to open a loading sheet."
              action={<PushButton size="sm" tone="teal">Open yard list</PushButton>}
            />
          </div>
        </Part>
      </div>
    </FeelProvider>
  );
}
