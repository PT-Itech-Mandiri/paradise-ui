import { IconPlayerPlay } from "@tabler/icons-react";
import * as React from "react";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Button } from "@/registry/paradise/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverText,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Switch } from "@/registry/paradise/ui/switch";
import { styleVars } from "@/themes/css";
import { STYLES } from "@/themes/shape";
import { Code } from "../code";
import { curve } from "../curve";
import { Page, Part } from "../parts/page";

const TIMES = [
  ["t-press", "Under a finger", "Going down. It has to feel like the finger did it"],
  ["t-out", "Closing", "Always shorter than opening: the eye is already elsewhere"],
  ["t-fast", "Small changes", "A colour under the pointer, coming back up"],
  ["t-pop", "Opening beside something", "Menus, lists, tips"],
  ["t-glide", "Moving on the page", "A mark going to the chosen tab, a row to its new place"],
  ["t-box", "Opening over the page", "Dialogs, drawers, notices"],
] as const;
const SPEEDS = [
  { value: "1", label: "As it is" },
  { value: "8", label: "Eight times slower" },
] as const;
const ms = (v: string | undefined) => Number.parseFloat(v ?? "0");

function Times({ vars }: { vars: Record<string, string> }) {
  const [round, setRound] = React.useState(0);
  const [slow, setSlow] = React.useState<(typeof SPEEDS)[number]["value"]>("8");
  const box = React.useRef<HTMLUListElement>(null);
  const longest = Math.max(...TIMES.map(([k]) => ms(vars[k])));
  React.useEffect(() => {
    if (!round) return;
    // A bar in the length of its time: what is quick is short, and all run at one pace.
    const all = [...(box.current?.querySelectorAll<HTMLElement>("[data-time]") ?? [])].map((el) =>
      el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: Number(el.dataset.time) * Number(slow),
        easing: "linear",
      }),
    );
    return () => all.forEach((a) => a.cancel());
  }, [round, slow]);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setRound((r) => r + 1)}>
          <IconPlayerPlay />
          Play
        </Button>
        <SegmentedControl
          size="sm"
          label="Speed"
          value={slow}
          onValueChange={setSlow}
          options={SPEEDS}
        />
      </div>
      <ul ref={box} className="m-0 list-none border-b border-border p-0">
        {TIMES.map(([k, what, why]) => (
          <li
            key={k}
            className="grid items-center gap-x-8 gap-y-2 border-t border-border py-4 md:grid-cols-[19rem_1fr]"
          >
            <span>
              <span className="block text-sm font-semibold">{what}</span>
              <span className="block text-sm text-muted-foreground">{why}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span
                  aria-hidden
                  className="block h-3 rounded-(--r-bar) bg-muted"
                  style={{ width: `${(ms(vars[k]) / longest) * 100}%` }}
                >
                  <span
                    data-time={ms(vars[k])}
                    className="block size-full origin-left rounded-[inherit] bg-primary"
                  />
                </span>
              </span>
              <span className="w-24 text-right font-mono text-xs">
                <span className="block font-semibold tabular-nums">{ms(vars[k])} ms</span>
                <span className="text-muted-foreground">--m-{k.slice(2)}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const CURVES = [
  [
    "ease",
    "Coming and going",
    "Quick at once, then it settles. For all that opens, closes or changes colour.",
  ],
  [
    "ease-glide",
    "From here to there",
    "Leaves softly and arrives softly. For what moves on the page.",
  ],
  [
    "ease-mark",
    "The mark of a tab",
    "In lively styles it swings a little too far. In calm ones it does not.",
  ],
] as const;
function Curves({ vars }: { vars: Record<string, string> }) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
      {CURVES.map(([k, what, why]) => (
        <figure key={k} className="m-0 flex flex-col gap-3">
          <svg
            viewBox="-2 -14 106 118"
            preserveAspectRatio="xMinYMid"
            aria-hidden
            className="h-36 w-full max-w-48 overflow-visible"
            fill="none"
          >
            <path d="M0 0V100H100" stroke="var(--border)" strokeWidth="1.5" />
            <path d="M0 0H100" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="3 4" />
            <path
              d={curve(vars[k] ?? "")}
              stroke="var(--primary)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <figcaption>
            <span className="block text-sm font-semibold">{what}</span>
            <span className="block font-mono text-xs text-muted-foreground">--{k}</span>
            <span className="mt-1.5 block text-sm text-muted-foreground">{why}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const TURN = [
  { value: "1", label: "As drawn" },
  { value: "0.5", label: "Twice as quick" },
  { value: "0", label: "None" },
] as const;
function Try() {
  const [motion, setMotion] = React.useState<(typeof TURN)[number]["value"]>("1");
  const [tab, setTab] = React.useState("day");
  // What opens hangs on the body, so the value has to stand on the root while this page is open.
  React.useEffect(() => {
    const root = document.documentElement;
    const before = root.style.getPropertyValue("--motion");
    root.style.setProperty("--motion", motion);
    return () => {
      if (before) root.style.setProperty("--motion", before);
      else root.style.removeProperty("--motion");
    };
  }, [motion]);
  return (
    <>
      <SegmentedControl
        label="Movement"
        value={motion}
        onValueChange={setMotion}
        options={TURN}
        className="max-sm:w-full sm:self-start"
      />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-[min(var(--r-box),18px)] border border-edge bg-card p-6">
        <Button>Press</Button>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>Open beside</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Rack 4</PopoverTitle>
            <PopoverText>It grows out of the button that opened it.</PopoverText>
          </PopoverContent>
        </Popover>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Open over</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Close the rack?</DialogTitle>
            </DialogHeader>
            <DialogBody>Nobody can take from it until you open it again.</DialogBody>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Close it</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <SegmentedControl
          label="Shown"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
        <Switch aria-label="Counting" defaultChecked />
      </div>
      <Code
        title="Your CSS"
        plain
        code={`:root {\n  --motion: ${motion}; /* 1 as drawn, 0.5 twice as quick, 0 none */\n}`}
      />
    </>
  );
}

const RULES = [
  ["It answers", "A press, a drag, a wait. If it does none of these, leave it still."],
  ["It goes one way", "A bar never runs back, a needle never drops to begin again."],
  ["It says where from", "A menu grows out of its button and goes back into it."],
  ["It never holds up", "Open again half way through closing, and it turns round where it is."],
  [
    "Not for keys",
    "What the keyboard moves is there at once. People press faster than anything glides.",
  ],
  ["Not for what is read", "Rows do not run about while somebody types in the search."],
] as const;

export default function Motion() {
  const { look } = useLook();
  const vars = styleVars(look.style, "light");
  const style = STYLES[look.style].name;
  return (
    <Page
      title="Motion"
      lead="People have this open all day, so movement is short and quiet. It answers a press, shows where something came from and closes a gap that would otherwise jump."
    >
      <Part
        title="How long"
        about={`Six times, here those of ${style}. Another style has others, and the parts follow it.`}
      >
        <Times vars={vars} />
      </Part>
      <Part
        title="How"
        about="The way something goes in that time. Never even, which looks like a machine."
      >
        <Curves vars={vars} />
      </Part>
      <Part title="When">
        <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2">
          {RULES.map(([title, text]) => (
            <li key={title} className="border-t border-border py-4">
              <h3 className="m-0 type-subheading">{title}</h3>
              <p className="mt-1 mb-0 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part
        title="Turn it down"
        about="One value for the whole app. For people who asked their computer for less movement, nothing changes its place, and only short fades stay. You need not write anything for that."
      >
        <Try />
      </Part>
    </Page>
  );
}
