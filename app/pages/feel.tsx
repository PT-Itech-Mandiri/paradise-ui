import { IconDownload, IconHeartFilled, IconPlus, IconSend, IconTruck } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { housing, plate, slot } from "@/registry/paradise/lib/paint";
import { sit } from "@/registry/paradise/lib/pipo-poses";
import { Badge } from "@/registry/paradise/ui/badge";
import { BallValve } from "@/registry/paradise/ui/ball-valve";
import { BoltRing } from "@/registry/paradise/ui/bolt-ring";
import { type Breaker, BreakerPanel } from "@/registry/paradise/ui/breaker-panel";
import { BubbleSlider } from "@/registry/paradise/ui/bubble-slider";
import { CodeLock } from "@/registry/paradise/ui/code-lock";
import { DownloadMorphButton } from "@/registry/paradise/ui/download-morph-button";
import { DrawerStack } from "@/registry/paradise/ui/drawer-stack";
import { DrumPicker } from "@/registry/paradise/ui/drum-picker";
import { GuardButton } from "@/registry/paradise/ui/guard-button";
import { HoldButton } from "@/registry/paradise/ui/hold-button";
import { KeyBank } from "@/registry/paradise/ui/key-bank";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";
import { MascotEmpty } from "@/registry/paradise/ui/mascot-empty";
import { PaperTray } from "@/registry/paradise/ui/paper-tray";
import { PipeFrame } from "@/registry/paradise/ui/pipe-frame";
import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";
import { Pipo } from "@/registry/paradise/ui/pipo";
import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";
import { PressureGauge } from "@/registry/paradise/ui/pressure-gauge";
import { PullCord } from "@/registry/paradise/ui/pull-cord";
import { PushButton, type Tone } from "@/registry/paradise/ui/push-button";
import { RangeFaders } from "@/registry/paradise/ui/range-faders";
import { RatchetDial } from "@/registry/paradise/ui/ratchet-dial";
import { RockerSwitch } from "@/registry/paradise/ui/rocker-switch";
import { RollStepper } from "@/registry/paradise/ui/roll-stepper";
import { RotaryKnob } from "@/registry/paradise/ui/rotary-knob";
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
import { SoundKey } from "@/registry/paradise/ui/sound-key";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";
import { StampPad } from "@/registry/paradise/ui/stamp-pad";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";
import { TearTicket } from "@/registry/paradise/ui/tear-ticket";
import { ThrottleLever } from "@/registry/paradise/ui/throttle-lever";
import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";

const TONES: { tone: Tone; word: string }[] = [
  { tone: "red", word: "Send order" },
  { tone: "navy", word: "Keep it" },
  { tone: "teal", word: "Approve" },
  { tone: "yellow", word: "Remind me" },
  { tone: "cream", word: "Cancel" },
  { tone: "ink", word: "Log in" },
];
const FILTERS = ["Seamless", "SCH 80", "API 5L", "Bevelled"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const two = (n: number) => String(n).padStart(2, "0");
const money = (n: number) => `$${Math.round(n).toLocaleString("en")}`;
const PRICES = [2, 5, 9, 14, 22, 31, 27, 24, 18, 15, 11, 8, 6, 4, 3, 2, 2, 1, 1, 1];

/** A heading that leads to the page of the part, a line on how to use it, and the part. */
function Part({
  name,
  how,
  to,
  children,
  className,
}: {
  name: string;
  how?: string;
  to?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={name} className={cn("min-w-0", className)}>
      <h3 className="text-base font-extrabold tracking-tight">
        {to ? (
          <a
            href={`#/components/${to}`}
            className="rounded-sm outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:-my-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:items-center"
          >
            {name}
          </a>
        ) : (
          name
        )}
      </h3>
      {how && <p className="text-sm text-muted-foreground">{how}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
function Group({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-8 border-t border-border pt-8">
      <h2 className="text-2xl font-extrabold tracking-tight">{name}</h2>
      {children}
    </div>
  );
}

type Order = {
  customer: string;
  goods: string;
  unit: string;
  price: number;
  pieces: number;
  discount: number;
  priority: "later" | "normal" | "soon" | "now";
  when: Record<"day" | "hour", string>;
  decision: string | null;
  packed: number;
};
const ORDERS = {
  "SO-1042": {
    customer: "Acme Refinery",
    goods: "Seamless pipe, 6 in",
    unit: "pipes",
    price: 412,
    pieces: 36,
    discount: 5,
    priority: "normal",
    when: { day: "thu", hour: "09" },
    decision: null,
    packed: 0,
  },
  "SO-1047": {
    customer: "Contoso Water",
    goods: "Flange DN 50",
    unit: "flanges",
    price: 58,
    pieces: 120,
    discount: 12,
    priority: "soon",
    when: { day: "wed", hour: "14" },
    decision: "yes",
    packed: 0,
  },
  "SO-1051": {
    customer: "Fabrikam Marine",
    goods: "Gate valve, 4 in",
    unit: "valves",
    price: 940,
    pieces: 18,
    discount: 0,
    priority: "later",
    when: { day: "fri", hour: "11" },
    decision: "yes",
    packed: 8,
  },
} satisfies Record<string, Order>;
type Id = keyof typeof ORDERS;
const DAYS = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday" };
const JOBS: Breaker[] = [
  { id: "prices", label: "Price list", note: "Every hour", on: true },
  { id: "bank", label: "Bank statements", on: true, tripped: "password changed" },
  { id: "mail", label: "Morning report", note: "Weekdays, 07:00", on: false },
];

/** One field of the desk, with its name on the panel. */
function Bay({
  name,
  children,
  className,
}: {
  name: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={name}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[max(3px,min(var(--r-control),10px))] p-3 shadow-[inset_0_0_0_1.5px_var(--body-dim)] sm:p-4",
        className,
      )}
    >
      <h3 className="text-sm font-extrabold">{name}</h3>
      {children}
    </section>
  );
}

/** One desk for one job: an order is priced, planned, decided and sent, and everything on it belongs together. */
function Desk() {
  const [id, setId] = React.useState<Id>("SO-1042");
  const [orders, setOrders] = React.useState<Record<Id, Order>>(ORDERS);
  const [fetched, setFetched] = React.useState("08:40");
  const [jobs, setJobs] = React.useState(JOBS);
  const [main, setMain] = React.useState(true);
  const o = orders[id];
  const change = (patch: Partial<Order>) =>
    setOrders((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  const total = o.price * o.pieces * (1 - o.discount / 100);
  const sent = o.packed > 0;
  // Once it is sent, the yard packs it, one box after the other.
  React.useEffect(() => {
    if (!o.packed || o.packed >= 8) return;
    const t = setTimeout(
      () =>
        setOrders((all) => ({
          ...all,
          [id]: { ...all[id], packed: Math.min(8, all[id].packed + 1) },
        })),
      900,
    );
    return () => clearTimeout(t);
  }, [id, o.packed]);
  return (
    <section
      aria-label="Order desk"
      className={cn(housing, plate, "rounded-[max(6px,min(var(--r-control)*1.6,20px))] p-3 sm:p-5")}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1">
        <h2 className="text-lg font-extrabold tracking-tight">Order desk</h2>
        <KeyBank
          label="Order"
          tone="red"
          value={[id]}
          onValueChange={([v]) => v && setId(v)}
          options={(Object.keys(ORDERS) as Id[]).map((v) => ({ value: v, label: v }))}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.12fr_1fr_1fr]">
        <Bay name="Price">
          <output
            aria-label="The order"
            className={cn(slot, "block rounded-[6px] px-4 py-3 text-(--on-slot)")}
          >
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-bold">{o.customer}</span>
              <span className="shrink-0 tabular-nums">{money(o.price)} each</span>
            </span>
            <span className="mt-0.5 block truncate text-xs opacity-85">
              {o.pieces} {o.unit}, {o.goods.toLowerCase()}
            </span>
            <span className="mt-2 block text-3xl font-extrabold tracking-tight tabular-nums">
              {money(total)}
            </span>
          </output>
          <div className="flex flex-wrap items-center justify-around gap-x-2 gap-y-5 sm:flex-nowrap">
            <RotaryKnob
              label="Discount"
              value={o.discount}
              onValueChange={(discount) => change({ discount })}
              max={30}
              marks={7}
              format={(n) => `${n} %`}
            />
            <PullCord
              words="under"
              note={`At ${fetched}`}
              onPull={async () => {
                await wait(1300);
                change({ price: Math.round(ORDERS[id].price * (0.94 + Math.random() * 0.12)) });
                const now = new Date();
                setFetched(`${two(now.getHours())}:${two(now.getMinutes())}`);
              }}
            >
              New price
            </PullCord>
          </div>
          <RollStepper
            key={id}
            className="mx-auto"
            label={o.unit}
            value={o.pieces}
            onValueChange={(pieces) => change({ pieces })}
            min={1}
            max={999}
          />
        </Bay>
        <Bay name="Delivery">
          <DrumPicker
            key={id}
            label="Delivery"
            defaultValue={o.when}
            onValueChange={(when) => change({ when })}
            columns={[
              {
                id: "day",
                label: "Day",
                wide: true,
                options: Object.entries(DAYS).map(([value, label]) => ({ value, label })),
              },
              {
                id: "hour",
                label: "Hour",
                options: Array.from({ length: 12 }, (_, i) => ({
                  value: two(i + 7),
                  label: `${two(i + 7)}:00`,
                })),
              },
            ]}
          />
          <div className="flex justify-center">
            <ThrottleLever
              label="Priority"
              value={o.priority}
              onValueChange={(priority) => change({ priority })}
              options={[
                { value: "later", label: "Can wait" },
                { value: "normal", label: "Normal" },
                { value: "soon", label: "Soon" },
                { value: "now", label: "Now" },
              ]}
            />
          </div>
        </Bay>
        <Bay name="Decision" className="items-center [&>h3]:self-start">
          <StampPad
            key={id}
            label={`Order ${id}`}
            value={o.decision}
            onValueChange={(decision) => change({ decision, packed: 0 })}
            by="M. Gale"
            on="31 Dec 2026"
            options={[
              { value: "yes", label: "Approve", mark: "Approved", tone: "teal" },
              { value: "no", label: "Reject", mark: "Rejected", tone: "red" },
            ]}
          />
          <GuardButton
            key={`${id}-x`}
            onConfirm={async () => {
              await wait(700);
              change({ decision: null, packed: 0 });
            }}
            done="Taken back"
          >
            Take back the decision
          </GuardButton>
        </Bay>
        <Bay name="Send" className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-evenly gap-x-8 gap-y-6">
            <TearTicket
              key={`${id}-${o.decision}-${sent}`}
              action={o.decision === "yes" ? "Send for picking" : "Not approved yet"}
              hint={o.decision === "yes" ? "Pull down, or click" : "Stamp it first"}
              disabled={o.decision !== "yes"}
              defaultTorn={sent}
              onTear={() => setTimeout(() => change({ packed: 1 }), 900)}
            >
              <p className="text-sm font-extrabold">Pick list for {id}</p>
              <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 pb-8 text-sm tabular-nums">
                <dt>{o.goods}</dt>
                <dd className="m-0">{o.pieces}</dd>
                <dt>{DAYS[o.when.day as keyof typeof DAYS]}</dt>
                <dd className="m-0">{o.when.hour}:00</dd>
              </dl>
            </TearTicket>
            <BoltRing key={id} label="Boxes packed" value={o.packed} max={8} done="Packed" />
          </div>
        </Bay>
        <Bay name="Runs by itself">
          <BreakerPanel
            className="max-w-none bg-transparent p-0 shadow-none"
            label="Automatic jobs"
            main={main}
            onMainChange={setMain}
            mainLabel="All jobs"
            mainNote="Off for a stocktake"
            breakers={jobs}
            onChange={(job, on) =>
              setJobs((l) =>
                l.map((b) =>
                  b.id === job
                    ? { ...b, on, tripped: undefined, note: b.note ?? "Every night" }
                    : b,
                ),
              )
            }
          />
        </Bay>
      </div>
    </section>
  );
}

/** The controls you feel: a desk with work on it, then every one of them by what it is for. */
export default function Feel() {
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
      if (!next.delete(t)) next.add(t);
      return next;
    });
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Controls you feel</h1>
          <p className="mt-1 max-w-[58ch] text-base text-muted-foreground">
            Try the desk: drag, throw, press or use the keys. It sounds best with the sound on.
          </p>
        </div>
        <SoundKey />
      </header>
      <Desk />

      <Group name="Do something">
        <Part
          name="Push button"
          how="Give it a promise and it stays down until the work is done"
          to="push-button"
        >
          <div className="flex flex-wrap items-end gap-x-5 gap-y-6">
            {TONES.map(({ tone, word }) => (
              <PushButton key={tone} tone={tone}>
                {word}
              </PushButton>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-end gap-x-6 gap-y-6">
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
        <div className="grid grid-cols-1 items-start gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          <Part name="Hold button" how="Let go early and it runs empty" to="hold-button">
            <div className="flex flex-wrap items-center gap-5">
              <HoldButton size="lg" onConfirm={() => setGone((n) => n + 1)} done="Deleted">
                Hold to delete
              </HoldButton>
              <span className="text-sm text-muted-foreground tabular-nums">{gone} deleted</span>
            </div>
          </Part>
          <Part
            name="Slide to unlock"
            how="Drag it across, throw it, or press Enter"
            to="slide-unlock"
          >
            <div className="flex flex-col gap-2">
              <SlideUnlock
                label="Slide to dispatch"
                done="Dispatched"
                onUnlock={() => setReleased((n) => n + 1)}
              />
              <span className="text-xs text-muted-foreground tabular-nums">
                {released} dispatched
              </span>
            </div>
          </Part>
          <Part name="Download button" how="The bar runs inside the cap" to="download-morph-button">
            <DownloadMorphButton tone="navy">Download mill cert</DownloadMorphButton>
          </Part>
          <Part name="Code lock" how="The code is 2468. Try a wrong one first" to="code-lock">
            <CodeLock
              label="Type 2468 to release the payment"
              check={async (code) => (await wait(350), code === "2468")}
              right="Released"
            />
          </Part>
          <Part
            name="Drawers"
            how="Pull one out, the others go in"
            to="drawer-stack"
            className="md:col-span-1 lg:col-span-2"
          >
            <DrawerStack
              label="Order SO-1042"
              defaultValue="papers"
              room={150}
              items={[
                {
                  id: "lines",
                  label: "Lines",
                  note: "12 items",
                  children: (
                    <p className="m-0">
                      Twelve lines, all in stock. The heaviest box weighs 18 kg.
                    </p>
                  ),
                },
                {
                  id: "papers",
                  label: "Papers",
                  note: "3 files",
                  children: (
                    <p className="m-0">
                      Invoice, packing list and certificate of origin. All three are signed.
                    </p>
                  ),
                },
                {
                  id: "notes",
                  label: "Notes",
                  children: (
                    <p className="m-0">Call the gate before arriving. Deliver to dock 4.</p>
                  ),
                },
              ]}
            />
          </Part>
        </div>
      </Group>

      <Group name="Choose">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          <Part name="Switches" how="Push them over or tap" to="toggle-switch-3d">
            <div className="flex flex-col gap-2">
              <ToggleSwitch3D
                label="Main line pump"
                checked={pumpOn}
                onCheckedChange={setPumpOn}
                tone="teal"
              />
              <ToggleSwitch3D label="Overpressure alarm" defaultChecked tone="red" />
            </div>
          </Part>
          <Part name="Rocker switch" how="Two faces on one axle" to="rocker-switch">
            <div className="flex flex-col gap-3">
              <RockerSwitch
                label="Cutting line 2"
                hint="Feeds the saw and the beveller"
                defaultChecked
              />
              <RockerSwitch label="Night shift" hint="From 22:00 to 06:00" tone="red" />
            </div>
          </Part>
          <Part name="Valve" how="Along the pipe open, across it shut" to="ball-valve">
            <BallValve label="Send stock to the shop" hint={["Paused", "Running"]} defaultChecked />
          </Part>
          <Part name="Key checkbox" how="Goes in and stays in" to="press-checkbox">
            <div className="flex flex-col gap-2">
              <PressCheckbox label="Mill certificate" defaultChecked />
              <PressCheckbox label="Packing list" />
              <PressCheckbox label="Paint report" disabled />
            </div>
          </Part>
          <Part
            name="Tabs and filter keys"
            how="The cap runs over, the keys latch"
            to="spring-tabs"
          >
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
                  <MagneticPill
                    key={tag}
                    selected={tags.has(tag)}
                    tone="navy"
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </MagneticPill>
                ))}
              </div>
            </div>
          </Part>
          <Part name="Paper tray" how="Hold files over it" to="paper-tray">
            <PaperTray label="Supplier papers" accept=".pdf,.xlsx,image/*" max={6} />
          </Part>
        </div>
      </Group>

      <Group name="Set a value">
        <div className="grid grid-cols-1 items-start gap-x-12 gap-y-10 md:grid-cols-2">
          <Part name="Slider" how="Throw the cap and the value swings behind it" to="bubble-slider">
            <BubbleSlider
              label="Deposit"
              defaultValue={35}
              format={(n) => `${n} %`}
              className="mt-10 max-w-md"
            />
          </Part>
          <Part name="Range faders" how="One pushes the other along" to="range-faders">
            <RangeFaders
              label="Unit price"
              min={0}
              max={2000}
              step={100}
              defaultValue={[300, 1200]}
              counts={PRICES}
              names={["Lowest", "Highest"]}
              format={money}
            />
          </Part>
        </div>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[auto_auto_1fr]">
          <Part name="Valve wheel" how="Turn it notch by notch" to="ratchet-dial">
            <RatchetDial
              label="Line pressure dial"
              value={bar}
              onValueChange={setBar}
              min={0}
              max={12}
              unit="bar"
              tone="red"
            />
          </Part>
          <Part name="Pressure gauge" how="Drag the needle, or turn the wheel" to="pressure-gauge">
            <PressureGauge
              label="Line pressure gauge"
              value={bar}
              onValueChange={setBar}
              min={0}
              max={12}
              step={1}
              unit="bar"
            />
          </Part>
          <PipeFrame
            title="Pump house, line 2"
            tone="yellow"
            perch={<Pipo pose={sit} className="h-36 max-sm:h-24" />}
          >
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
                  <dd className="m-0 font-extrabold tabular-nums">
                    {(bar * 3.4).toFixed(1)} m³ an hour
                  </dd>
                  <dt className="text-muted-foreground">Pump status</dt>
                  <dd className="m-0 font-extrabold">{pumpOn ? "Running" : "Idle"}</dd>
                </dl>
                <div className="flex flex-wrap items-center gap-3">
                  <PushButton tone={bar ? "red" : "teal"} onClick={() => setBar(bar ? 0 : 7)}>
                    {bar ? "Shut line" : "Open line"}
                  </PushButton>
                  <ShutterDialog>
                    <ShutterDialogTrigger render={<PushButton tone="navy" />}>
                      Open shutter
                    </ShutterDialogTrigger>
                    <ShutterDialogContent bay="BAY 04" tone="navy">
                      <ShutterDialogHeader>
                        <ShutterDialogTitle>Warehouse shutter clearance</ShutterDialogTitle>
                        <ShutterDialogDescription>
                          Line 2 is currently at {bar} bar. Confirm bay clearance before raising the
                          shutter door.
                        </ShutterDialogDescription>
                      </ShutterDialogHeader>
                      <ShutterDialogBody>
                        <PipeProgress
                          label="Hydrotest reserve"
                          value={Math.round((bar / 12) * 100)}
                          tone="teal"
                        />
                      </ShutterDialogBody>
                      <ShutterDialogFooter>
                        <ShutterDialogClose render={<PushButton size="sm" tone="cream" />}>
                          Keep shut
                        </ShutterDialogClose>
                        <ShutterDialogClose render={<PushButton size="sm" tone="teal" />}>
                          Raise shutter
                        </ShutterDialogClose>
                      </ShutterDialogFooter>
                    </ShutterDialogContent>
                  </ShutterDialog>
                </div>
              </div>
            </div>
          </PipeFrame>
        </div>
      </Group>

      <Group name="Cards and lobby art">
        <Part name="Cards to press" how="The corner under your finger gives way" to="tactile-card">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <TactileCard tone="navy" onClick={() => setCardsClicked((n) => n + 1)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">BAY 01</span>
                <Badge variant="info">Active</Badge>
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">Seamless 12 in S80</p>
              <p className="mt-1 text-sm text-muted-foreground">
                64 lengths stacked on yellow rack A.
              </p>
            </TactileCard>
            <TactileCard tone="red" onClick={() => setCardsClicked((n) => n + 1)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">BAY 02</span>
                <Badge variant="warning">Inspection</Badge>
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">Weld Neck Flange 150#</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Heat lot H-884 waiting for hydrotest stamp.
              </p>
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
        <Part
          name="Pipe progress"
          how="For work with an end, and for work without one"
          to="pipe-progress"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <PipeProgress label="Hydrotest pressure fill" value={76} tone="teal" />
            <PipeProgress label="Batch coating transfer" value={null} tone="navy" />
          </div>
        </Part>

        <Part name="Empty states" to="mascot-empty">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <MascotEmpty
              mascot="pipo"
              pose="think"
              showBadge
              title="No matching orders"
              description="Try clearing a filter or checking another warehouse bay."
              action={
                <PushButton size="sm" tone="red">
                  Reset filters
                </PushButton>
              }
            />
            <MascotEmpty
              mascot="flo"
              pose="coffee"
              showBadge
              title="All caught up"
              description="Every quotation from today has already been reviewed and sent."
              action={
                <PushButton size="sm" tone="navy">
                  New quotation
                </PushButton>
              }
            />
            <MascotEmpty
              mascot="flavo"
              pose="wave"
              showBadge
              title="Ready for dispatch"
              description="Pick a lot from the yard racks to open a loading sheet."
              action={
                <PushButton size="sm" tone="teal">
                  Open yard list
                </PushButton>
              }
            />
          </div>
        </Part>
      </Group>
    </div>
  );
}
