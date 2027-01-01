import { IconRefresh } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { NAMESPACE } from "@/address";
import { LOADERS, type Mood, MOODS } from "@/docs/loaders";
import { LOADING_WAYS, wayCode } from "@/docs/loading";
import { LOADING_NAMES } from "@/loading/names";
import { Button } from "@/registry/paradise/ui/button";
import { Link } from "@/registry/paradise/ui/link";
import { Progress } from "@/registry/paradise/ui/progress";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Slider } from "@/registry/paradise/ui/slider";
import type { LoaderProps } from "@/registry/paradise/ui/spinner";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Code, Command } from "../code";
import { Page, Part } from "../parts/page";

const FILES = import.meta.glob<Record<string, React.ComponentType<LoaderProps>>>(
  "../../registry/paradise/ui/loader-*.tsx",
  { eager: true },
);
const HTML = import.meta.glob<string>("../../docs/loaders/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});
const SCREEN = import.meta.glob<string>("../../registry/paradise/blocks/loading-*/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** One of a row of names; the chosen one is pressed. */
const CHOICE =
  "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-(--r-control) border border-transparent bg-transparent px-3 text-sm font-semibold text-foreground outline-ring hover:bg-accent focus-visible:outline-2 aria-pressed:border-edge aria-pressed:bg-muted";
const IDS = Object.keys(LOADERS);
const partOf = (id: string) => {
  const file = FILES[`../../registry/paradise/ui/loader-${id}.tsx`] ?? {};
  const name = Object.keys(file).find((k) => k.startsWith("Loader")) ?? "";
  return { name, Part: file[name] as React.ComponentType<LoaderProps> };
};
const SIZES = [
  { value: "sm", label: "18" },
  { value: "default", label: "32" },
  { value: "lg", label: "56" },
  { value: "xl", label: "96" },
] as const;
/** The same for a loader that is longer than high: its width. */
const WIDTHS = [
  { value: "sm", label: "56" },
  { value: "default", label: "112" },
  { value: "lg", label: "160" },
  { value: "xl", label: "240" },
] as const;
const TONES = [
  { value: "text", label: "Text" },
  { value: "theme", label: "Theme" },
] as const;
const SPEEDS = [
  { value: "0.5", label: "Half" },
  { value: "1", label: "Usual" },
  { value: "2", label: "Double" },
] as const;

function Choice({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span aria-hidden className="type-label">
        {name}
      </span>
      {children}
    </div>
  );
}
function Loaders() {
  const [id, setId] = React.useState(IDS[0] ?? "ring");
  const [size, setSize] = React.useState<(typeof SIZES)[number]["value"]>("xl");
  const [tone, setTone] = React.useState<"text" | "theme">("theme");
  const [speed, setSpeed] = React.useState<(typeof SPEEDS)[number]["value"]>("1");
  const [known, setKnown] = React.useState("run");
  const [value, setValue] = React.useState(65);
  const doc = LOADERS[id];
  const { name, Part: One } = partOf(id);
  const shows = doc?.value && known === "value";
  const props = [
    size === "default" ? "" : ` size="${size}"`,
    tone === "text" ? "" : ` tone="${tone}"`,
    speed === "1" ? "" : ` speed={${speed}}`,
    shows ? ` value={${value}}` : "",
  ].join("");
  return (
    <>
      <div className="grid overflow-hidden rounded-[min(var(--r-box),18px)] border border-edge bg-card lg:grid-cols-[1fr_21rem]">
        <div className="flex min-w-0 flex-col">
          <div
            data-loader-stage
            className="flex min-h-64 flex-1 items-center justify-center p-8 sm:min-h-80"
          >
            <One
              key={id}
              size={size}
              tone={tone}
              speed={Number(speed)}
              {...(shows ? { value } : {})}
            />
          </div>
          <div className="flex flex-col gap-3 border-t border-border p-4">
            {(Object.keys(MOODS) as Mood[]).map((mood) => (
              <div key={mood} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="m-0 w-full text-sm">
                  <span className="font-semibold capitalize">{mood}.</span>{" "}
                  <span className="text-muted-foreground">{MOODS[mood]}</span>
                </p>
                {IDS.filter((i) => LOADERS[i]?.mood === mood).map((i) => {
                  const { Part: Small } = partOf(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={i === id}
                      onClick={() => setId(i)}
                      className={CHOICE}
                    >
                      <span aria-hidden className="contents">
                        <Small className={LOADERS[i]?.wide ? "w-10" : "size-6"} />
                      </span>
                      {LOADERS[i]?.title.replace(" loader", "")}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-border p-5 lg:border-t-0 lg:border-l">
          <div>
            <p className="m-0 type-subheading">{doc?.title}</p>
            <p className="mt-1 mb-0 min-h-10 text-sm text-muted-foreground">{doc?.about}</p>
          </div>
          <Choice name="Pixels">
            <SegmentedControl
              size="sm"
              label="Size in pixels"
              value={size}
              onValueChange={setSize}
              options={doc?.wide ? WIDTHS : SIZES}
            />
          </Choice>
          <Choice name="Colour">
            <SegmentedControl
              size="sm"
              label="Colour"
              value={tone}
              onValueChange={setTone}
              options={TONES}
            />
          </Choice>
          <Choice name="Speed">
            <SegmentedControl
              size="sm"
              label="Speed"
              value={speed}
              onValueChange={setSpeed}
              options={SPEEDS}
            />
          </Choice>
          <Choice name="Shows">
            <SegmentedControl
              size="sm"
              label="Shows"
              disabled={!doc?.value}
              value={shows ? "value" : "run"}
              onValueChange={setKnown}
              options={[
                { value: "run", label: "That it runs" },
                { value: "value", label: "How far" },
              ]}
            />
          </Choice>
          <div className={cn(!shows && "invisible")}>
            <Slider
              label="How far"
              value={value}
              min={0}
              max={100}
              onValueChange={(v) => setValue(v)}
            />
          </div>
        </div>
      </div>
      <Command run={`add ${NAMESPACE}/loader-${id}`} />
      <Tabs defaultValue="react">
        <TabsList aria-label="Code for">
          <Tab value="react">React</Tab>
          <Tab value="html">Plain HTML</Tab>
        </TabsList>
        <TabPanel value="react">
          <Code
            code={`import { ${name} } from "@/components/ui/loader-${id}"\n\n<${name}${props} label="Opening the catalogue" />`}
          />
        </TabPanel>
        <TabPanel value="html">
          <Code
            plain
            className="[&_pre]:max-h-72"
            code={HTML[`../../docs/loaders/${id}.html`] ?? ""}
          />
        </TabPanel>
      </Tabs>
    </>
  );
}

const WHEN = [
  {
    title: "Under half a second",
    text: "Nothing. Something that flashes feels slower than waiting.",
    show: <p className="m-0 type-body text-muted-foreground">36 orders</p>,
  },
  {
    title: "A moment, after a press",
    text: "The button says it is busy and keeps its width.",
    show: <Button loading>Save</Button>,
  },
  {
    title: "Longer, and you know how far",
    text: "A bar or a ring with a value.",
    show: <Progress className="w-full max-w-56" label="Counting the yard" value={65} />,
  },
  {
    title: "A page or a list",
    text: "Its shape in grey, in the same size, so nothing jumps.",
    show: (
      <div className="flex w-full max-w-56 items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="w-2/3" />
          <Skeleton className="h-3" />
        </div>
      </div>
    ),
  },
];

function Screens() {
  const [id, setId] = React.useState(LOADING_NAMES[0]?.id ?? "");
  const [known, setKnown] = React.useState("run");
  const [round, setRound] = React.useState(0);
  const [phone, setPhone] = React.useState("computer");
  const doc = LOADING_NAMES.find((s) => s.id === id) ?? LOADING_NAMES[0];
  if (!doc) return null;
  const shows = doc.value && known === "value";
  return (
    <>
      <div className="flex flex-col gap-1">
        {(Object.keys(MOODS) as Mood[]).map((mood) => (
          <div key={mood} className="flex flex-wrap items-center gap-x-1 gap-y-1">
            <p className="m-0 w-full text-sm">
              <span className="font-semibold capitalize">{mood}.</span>{" "}
              <span className="text-muted-foreground">{MOODS[mood]}</span>
            </p>
            {LOADING_NAMES.filter((s) => s.mood === mood).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === id}
                onClick={() => setId(s.id)}
                className={CHOICE}
              >
                {cap(s.title.replace("Loading ", ""))}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          size="sm"
          label="Shows"
          disabled={!doc.value}
          value={shows ? "value" : "run"}
          onValueChange={setKnown}
          options={[
            { value: "run", label: "That it runs" },
            { value: "value", label: "How far" },
          ]}
        />
        <SegmentedControl
          size="sm"
          label="Width"
          className="max-md:hidden"
          value={phone}
          onValueChange={setPhone}
          options={[
            { value: "computer", label: "Computer" },
            { value: "phone", label: "Phone" },
          ]}
        />
        <Button size="sm" variant="outline" onClick={() => setRound((r) => r + 1)}>
          <IconRefresh />
          Again
        </Button>
      </div>
      <p className="m-0 min-h-12 max-w-[68ch] text-muted-foreground sm:min-h-6">{doc.about}</p>
      <div
        style={{ width: phone === "phone" ? 390 : "100%" }}
        className="mx-auto h-[640px] max-w-full rounded-[min(var(--r-box),16px)] border border-edge bg-background"
      >
        <iframe
          key={`${id}-${shows}-${round}`}
          title={`${doc.title}, then the app`}
          src={`#/starts/${id}${shows ? "-steps" : ""}`}
          className="block size-full rounded-[calc(min(var(--r-box),16px)-1px)] bg-background"
        />
      </div>
      <Command run={`add ${NAMESPACE}/${id}`} />
      <Tabs defaultValue="vite">
        <TabsList aria-label="How to put it in">
          {Object.entries(LOADING_WAYS).map(([way, w]) => (
            <Tab key={way} value={way}>
              {w.label}
            </Tab>
          ))}
          <Tab value="file">The file</Tab>
        </TabsList>
        {Object.entries(LOADING_WAYS).map(([way, w]) => (
          <TabPanel key={way} value={way} className="flex flex-col gap-3">
            <p className="m-0 text-muted-foreground">{w.about}</p>
            <Code title={w.file} code={wayCode(w.code, doc)} />
          </TabPanel>
        ))}
        <TabPanel value="file">
          <Code
            plain
            title={`${id}.html`}
            code={SCREEN[`../../registry/paradise/blocks/${id}/${id}.html`] ?? ""}
          />
        </TabPanel>
      </Tabs>
    </>
  );
}

export default function Loading() {
  return (
    <Page
      title="Loading"
      lead="Small loaders for a place in the page, and whole screens for the seconds before an app is there. They only ever move forward, and for people who asked for less movement they only breathe."
    >
      <Part
        title="Loaders"
        about="One drawing for every size. In one colour it takes that of the text around it."
      >
        <Loaders />
      </Part>
      <Part title="Which one, when">
        <ul className="m-0 grid list-none gap-x-8 border-t border-border p-0 sm:grid-cols-2 lg:grid-cols-4">
          {WHEN.map((w) => (
            <li key={w.title} className="flex flex-col gap-1 border-b border-border py-5">
              <div className="mb-3 flex h-14 items-center">{w.show}</div>
              <h3 className="m-0 type-subheading">{w.title}</h3>
              <p className="m-0 text-sm text-muted-foreground">{w.text}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part
        title="Loading screens"
        about="They stand in the page before any script has loaded, and fade into the app when it is ready. The logo and the name are yours."
      >
        <Screens />
      </Part>
      <p className="m-0 text-muted-foreground">
        Also here: <Link href="#/components/spinner">Spinner</Link>,{" "}
        <Link href="#/components/progress">Progress</Link>,{" "}
        <Link href="#/components/skeleton">Skeleton</Link> and{" "}
        <Link href="#/components/pipe-progress">Pipe progress</Link>.
      </p>
    </Page>
  );
}
