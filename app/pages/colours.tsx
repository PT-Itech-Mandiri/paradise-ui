import { IconCheck } from "@tabler/icons-react";
import * as React from "react";
import { NAMESPACE } from "@/address";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Alert } from "@/registry/paradise/ui/alert";
import { BarChartView } from "@/registry/paradise/ui/chart";
import { Link } from "@/registry/paradise/ui/link";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { accentColours, type Mode, styleColours } from "@/themes/colours";
import { DROP, STYLES } from "@/themes/shape";
import { oklch, SCALE_IDS, scale, type ScaleId, type Swatch } from "@/themes/scale";
import { COLOUR_USE } from "@/themes/tokens";
import { contrast } from "../../shared/contrast";
import { Command, copy } from "../code";
import { Page, Part } from "../parts/page";

const FORMS = [
  { value: "class", label: "Class" },
  { value: "css", label: "CSS" },
  { value: "hex", label: "Hex" },
  { value: "oklch", label: "OKLCH" },
] as const;
type Form = (typeof FORMS)[number]["value"];
type Copy = (id: string, text: string) => void;
/** How a colour is written in the form somebody chose. */
const written = (form: Form, name: string, hex: string, role: "bg" | "text" | "border") =>
  form === "class"
    ? `${role}-${name}`
    : form === "css"
      ? `var(--${name.startsWith("pd-") ? "color-" : ""}${name})`
      : form === "hex"
        ? hex
        : oklch(hex);
/** Black or white, whichever is read better. One of them always has 4.5 to one. */
const onto = (hex: string) =>
  contrast("#FFFFFF", hex) >= contrast("#000000", hex) ? "#FFFFFF" : "#000000";
const ratio = (n: number) => (Math.floor(n * 10) / 10).toFixed(1);

type Entry = { name: string; role?: "bg" | "text" | "border"; on?: string; least?: number };
const GROUPS: { title: string; about: string; all: Entry[] }[] = [
  {
    title: "Ground",
    about: "From the page up. Each lies on the one before it.",
    all: [
      { name: "background", on: "foreground" },
      { name: "card", on: "foreground" },
      { name: "popover", on: "foreground" },
      { name: "muted", on: "foreground" },
      { name: "accent", on: "foreground" },
      { name: "tag", on: "foreground" },
    ],
  },
  {
    title: "Words",
    about: "Two strengths are enough. A third is hard to read.",
    all: [
      { name: "foreground", role: "text", on: "background" },
      { name: "muted-foreground", role: "text", on: "background" },
      { name: "link", role: "text", on: "background" },
    ],
  },
  {
    title: "To press",
    about: "One primary button on a screen. Everything else is quieter.",
    all: [
      { name: "primary", on: "primary-foreground" },
      { name: "primary-hover", on: "primary-foreground" },
      { name: "secondary", on: "secondary-foreground" },
    ],
  },
  {
    title: "Lines",
    about: "A border parts things and may be faint. The line of a field has to be seen.",
    all: [
      { name: "border", role: "border" },
      { name: "edge", role: "border" },
      { name: "input", role: "border", on: "card", least: 3 },
      { name: "ring", role: "border", on: "background", least: 3 },
    ],
  },
  {
    title: "The menu at the side",
    about: "It has a ground of its own, so it can be dark beside a light page.",
    all: [
      { name: "sidebar", on: "sidebar-foreground" },
      { name: "sidebar-accent", on: "sidebar-accent-foreground" },
      { name: "sidebar-primary", on: "sidebar-primary-foreground" },
    ],
  },
];
const SIGNALS = [
  { id: "success", title: "Sent", text: "The delivery paper is with the driver." },
  { id: "info", title: "Counting", text: "The rack is closed until three." },
  { id: "warning", title: "Two lengths short", text: "Order the rest before you confirm." },
  { id: "destructive", title: "Not saved", text: "The connection broke. Your text is still here." },
] as const;
const WEEKS = [
  { week: "1", Pipe: 42, Flanges: 26, Fittings: 19, Valves: 12, Bolts: 7 },
  { week: "2", Pipe: 38, Flanges: 31, Fittings: 22, Valves: 9, Bolts: 11 },
  { week: "3", Pipe: 51, Flanges: 24, Fittings: 27, Valves: 15, Bolts: 9 },
  { week: "4", Pipe: 46, Flanges: 35, Fittings: 18, Valves: 13, Bolts: 14 },
];
const KINDS = ["Pipe", "Flanges", "Fittings", "Valves", "Bolts"] as const;
const ROW_USE: Record<ScaleId, string> = {
  red: "Lead colour, and what goes wrong",
  orange: "Lead colour, and warnings",
  yellow: "Attention and charts. Never words",
  teal: "Lead colour, and what went well",
  navy: "Lead colour, and what is good to know",
};

/** One colour in one mode, with its value on it in a colour that can be read there. */
function Chip({
  entry,
  mode,
  hex,
  other,
  form,
  done,
  onCopy,
}: {
  entry: Entry;
  mode: Mode;
  hex: string;
  other?: string;
  form: Form;
  done: string | null;
  onCopy: Copy;
}) {
  const text = written(form, entry.name, hex, entry.role ?? "bg");
  const id = `${entry.name}-${mode}`;
  const n = other ? contrast(hex, other) : null;
  return (
    <button
      type="button"
      onClick={() => onCopy(id, text)}
      style={{ background: hex, color: onto(hex) }}
      className="relative flex h-13 min-w-0 cursor-pointer items-center justify-between gap-2 border-0 px-3 text-left font-mono text-xs outline-ring first:rounded-l-(--chip) last:rounded-r-(--chip) focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <span className="sr-only">{`Copy ${text}, ${mode},`}</span>
      <span className="truncate">{done === id ? "Copied" : hex}</span>
      {n && (
        <span className="flex shrink-0 items-center gap-1 tabular-nums">
          {ratio(n)}
          {n >= (entry.least ?? 4.5) && (
            <>
              <IconCheck aria-hidden className="size-3.5" />
              <span className="sr-only">passes</span>
            </>
          )}
        </span>
      )}
    </button>
  );
}
function Row({
  id,
  form,
  done,
  onCopy,
}: {
  id: ScaleId;
  form: Form;
  done: string | null;
  onCopy: Copy;
}) {
  const row = React.useMemo(() => scale(id), [id]);
  return (
    <div>
      <p className="mt-0 mb-2 flex flex-wrap items-baseline gap-x-3">
        <span className="type-subheading capitalize">{id}</span>
        <span className="text-sm text-muted-foreground">{ROW_USE[id]}</span>
      </p>
      <div className="grid grid-cols-6 overflow-hidden rounded-(--chip) sm:grid-cols-11">
        {row.map((s) => (
          <Cell
            key={s.step}
            s={s}
            name={`pd-${id}-${s.step}`}
            form={form}
            done={done}
            onCopy={onCopy}
          />
        ))}
      </div>
    </div>
  );
}
function Cell({
  s,
  name,
  form,
  done,
  onCopy,
}: {
  s: Swatch;
  name: string;
  form: Form;
  done: string | null;
  onCopy: Copy;
}) {
  const text = written(form, name, s.hex, "bg");
  return (
    <button
      type="button"
      title={text}
      onClick={() => onCopy(name, text)}
      style={{ background: s.hex, color: onto(s.hex) }}
      className="relative flex h-18 cursor-pointer flex-col justify-between border-0 p-2 text-left font-mono text-micro outline-ring focus-visible:z-1 focus-visible:outline-2 focus-visible:-outline-offset-3"
    >
      <span className="sr-only">{`Copy ${text},`}</span>
      <span className="flex items-center justify-between font-semibold">
        {s.step}
        {s.pinned && (
          <>
            <span className="sr-only">used by the parts</span>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
          </>
        )}
      </span>
      <span className="truncate">{done === name ? "Copied" : s.hex.slice(1)}</span>
    </button>
  );
}

export default function Colours() {
  const { look } = useLook();
  const [form, setForm] = React.useState<Form>("class");
  const [done, setDone] = React.useState<string | null>(null);
  const timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const onCopy: Copy = (id, text) =>
    void copy(text).then(() => {
      setDone(id);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(null), 1200);
    });
  const of = (mode: Mode): Record<string, string> => ({
    ...styleColours(look.style, mode),
    ...accentColours(look.accent, mode),
    drop: DROP[mode],
  });
  const both = { light: of("light"), dark: of("dark") };
  const now = both[look.mode];
  const picker = (
    <SegmentedControl
      size="sm"
      label="What a press copies"
      value={form}
      onValueChange={setForm}
      options={FORMS}
    />
  );
  return (
    <Page
      title="Colours"
      lead="A part never names a colour. It names a job, such as primary or muted, and the style says which colour does it. That is why one switch changes everything."
    >
      <Part
        title={`The jobs, in ${STYLES[look.style].name} with ${look.accent}`}
        about="Light on the left, dark on the right. The number is the measured contrast with its partner. A press copies."
        end={picker}
        className="[--chip:min(var(--r-box),12px)]"
      >
        <div className="flex flex-col gap-9">
          {GROUPS.map((g) => (
            <div key={g.title} className="grid gap-x-10 gap-y-3 lg:grid-cols-[13rem_1fr]">
              <div>
                <h3 className="m-0 type-subheading">{g.title}</h3>
                <p className="mt-1 mb-0 max-w-[48ch] text-sm text-muted-foreground">{g.about}</p>
              </div>
              <ul className="m-0 flex min-w-0 list-none flex-col gap-3 p-0">
                {g.all.map((e) => (
                  <li
                    key={e.name}
                    className="grid items-center gap-x-5 gap-y-1.5 sm:grid-cols-[15rem_1fr]"
                  >
                    <span className="min-w-0">
                      <code className="font-mono text-[13px] font-semibold">{e.name}</code>
                      <span className="block text-[13px] leading-snug text-muted-foreground">
                        {COLOUR_USE[e.name]}
                      </span>
                    </span>
                    <span className="grid grid-cols-2 rounded-(--chip) shadow-[0_0_0_1px_var(--border)]">
                      {(["light", "dark"] as const).map((mode) => (
                        <Chip
                          key={mode}
                          entry={e}
                          mode={mode}
                          hex={both[mode][e.name] ?? ""}
                          other={e.on && both[mode][e.on]}
                          form={form}
                          done={done}
                          onCopy={onCopy}
                        />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Part>

      <Part
        title="What happened"
        about="Four signals. Each has a strong colour for words and icons and a soft one for the ground, and always an icon or a word beside the colour."
      >
        <ul className="m-0 grid list-none gap-x-6 gap-y-4 p-0 md:grid-cols-2">
          {SIGNALS.map((s) => (
            <li key={s.id} className="flex flex-col gap-1.5">
              <Alert tone={s.id} title={s.title} className="flex-1">
                {s.text}
              </Alert>
              <span className="flex flex-wrap justify-between gap-x-4 px-1 font-mono text-xs text-muted-foreground">
                <span>
                  text-{s.id} on bg-{s.id}-soft
                </span>
                <span className="tabular-nums">
                  {ratio(contrast(now[s.id] ?? "", now[`${s.id}-soft`] ?? ""))}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Part>

      <Part
        title="Charts"
        about="Five colours in this order. Red comes last, because it looks like a warning. Each is at least three to one against a card."
      >
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_15rem]">
          <BarChartView
            label="Tons sold in four weeks, by kind"
            data={WEEKS}
            x="week"
            series={KINDS.map((key) => ({ key, label: key }))}
            height={240}
          />
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {KINDS.map((kind, i) => {
              const name = `chart-${i + 1}`;
              const hex = now[name] ?? "";
              const text = written(form, name, hex, "bg");
              return (
                <li key={kind}>
                  <button
                    type="button"
                    onClick={() => onCopy(name, text)}
                    className="relative flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-(--r-item) border-0 bg-transparent px-1 text-left text-foreground outline-ring hover:bg-accent focus-visible:outline-2"
                  >
                    <span className="sr-only">{`Copy ${text},`}</span>
                    <span className="size-5 rounded-[5px]" style={{ background: hex }} />
                    <span className="flex-1 font-mono text-[13px]">
                      {done === name ? "Copied" : name}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {ratio(contrast(hex, now.card ?? ""))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Part>

      <Part
        title="The rows behind them"
        about="For a drawing, a chart with more parts or a page of your own. A dot marks the steps the parts use. The others are mixed between them in OKLab."
        end={picker}
        className="[--chip:min(var(--r-box),12px)]"
      >
        <div className="flex flex-col gap-6">
          {SCALE_IDS.map((id) => (
            <Row key={id} id={id} form={form} done={done} onCopy={onCopy} />
          ))}
        </div>
      </Part>

      <Part
        title="Take them"
        about="The rows for a project with Tailwind, or every value of every style as a file."
      >
        <Command run={`add ${NAMESPACE}/colours`} />
        <p className="m-0 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/r/tokens/paradise.tokens.json" download>
            Design tokens (W3C JSON)
          </Link>
          <Link href="/r/tokens/paradise.css" download>
            CSS variables
          </Link>
          <Link href="/r/tokens/tailwind.css" download>
            Tailwind theme
          </Link>
        </p>
      </Part>
    </Page>
  );
}
