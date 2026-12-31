import { cn } from "cn";
import * as React from "react";
import { NAMESPACE } from "@/address";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Input } from "@/registry/paradise/ui/input";
import { Link } from "@/registry/paradise/ui/link";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { styleVars } from "@/themes/css";
import { BREAKPOINTS, LAYERS, PAGE, SPACE, SPACING, TOUCH } from "@/themes/foundations";
import { DENSITY, DENSITY_IDS, type DensityId, STYLES } from "@/themes/shape";
import { plain, sum } from "@/themes/tokens";
import { Command } from "../code";
import { Page, Part } from "../parts/page";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** `calc(var(--radius) * 0.8)` of a style as `9.6 px`. */
const pixels = (name: string, vars: Record<string, string>) => {
  const n = sum(plain(vars[name] ?? "", vars))?.n;
  return n === undefined ? "" : n >= 999 ? "round" : `${Math.round(n * 10) / 10} px`;
};
const Mono = ({ className, ...props }: React.ComponentProps<"code">) => (
  <code className={cn("font-mono text-xs whitespace-nowrap", className)} {...props} />
);

function Room() {
  return (
    <>
      <ul className="m-0 flex list-none flex-wrap items-end gap-x-3 gap-y-6 border-b border-border p-0 pb-5 sm:gap-x-4">
        {SPACE.map((n) => (
          <li key={n} className="flex min-w-8 flex-col items-center gap-2">
            <span
              aria-hidden
              className="block rounded-[2px] bg-primary"
              style={{ width: n * SPACING, height: n * SPACING }}
            />
            <span className="flex flex-col items-center font-mono text-xs tabular-nums">
              <b className="font-semibold">{n}</b>
              <span className="text-muted-foreground">{n * SPACING}</span>
            </span>
          </li>
        ))}
      </ul>
      <dl className="m-0 grid gap-x-10 gap-y-4 sm:grid-cols-3">
        {[
          ["2", "Things that are one", "An icon and its word, a name and its value"],
          ["4 to 5", "Things side by side", "Fields of a form, cards in a row"],
          ["8 to 14", "Things that are apart", "From one part of a page to the next"],
        ].map(([n, what, where]) => (
          <div key={n}>
            <dt className="type-subheading">
              {what} <Mono className="ml-1 text-muted-foreground">gap-{n}</Mono>
            </dt>
            <dd className="m-0 mt-1 text-sm text-muted-foreground">{where}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const HEIGHTS = [
  ["h-sm", "Small control", "In a toolbar or a row"],
  ["h-md", "Usual control", "Buttons, fields, lists"],
  ["h-lg", "Large control", "The one step a page is about"],
  ["h-item", "Line in a menu", ""],
  ["h-row", "Row of a table", ""],
  ["pad-box", "Room inside a card", ""],
  ["fs-control", "Letters in a control", ""],
] as const;
/** A line with ends beside something, as on a drawing, and how long it is. */
function Measure({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      {children}
      <span aria-hidden className="flex items-center gap-1.5 self-stretch">
        <span className="h-full w-1.5 border border-l-0 border-muted-foreground" />
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{value}</span>
      </span>
    </span>
  );
}
function Heights() {
  const { look } = useLook();
  const own = look.density;
  const [density, setDensity] = React.useState<DensityId>(own ?? "regular");
  const d = DENSITY[density];
  const px = (k: keyof typeof d) => d[k].replace("px", "");
  return (
    <>
      <SegmentedControl
        label="Density"
        value={density}
        onValueChange={setDensity}
        options={DENSITY_IDS.map((value) => ({ value, label: cap(value) }))}
        className="max-sm:w-full sm:self-start"
      />
      <div
        data-density={density}
        className="flex min-h-52 flex-wrap items-center gap-x-8 gap-y-5 rounded-[min(var(--r-box),18px)] border border-edge bg-card p-6"
      >
        <Measure value={px("h-sm")}>
          <Button size="sm" variant="outline">
            Small
          </Button>
        </Measure>
        <Measure value={px("h-md")}>
          <Button>Usual</Button>
        </Measure>
        <Measure value={px("h-lg")}>
          <Button size="lg" variant="outline">
            Large
          </Button>
        </Measure>
        <Measure value={px("h-md")}>
          <Input aria-label="A field, to see its height" defaultValue="168.3 mm" className="w-32" />
        </Measure>
        <span className="flex items-center gap-3">
          <span className="relative grid size-11 place-items-center">
            <span
              aria-hidden
              className="absolute inset-0 rounded-[4px] border border-dashed border-muted-foreground"
            />
            <Button size="icon-sm" variant="ghost" aria-label="A small button, to see its room">
              <span aria-hidden className="size-2 rounded-full bg-current" />
            </Button>
          </span>
          <span className="max-w-[19ch] text-sm text-muted-foreground">
            On a touch screen everything answers in {TOUCH} by {TOUCH}
          </span>
        </span>
      </div>
      <Table label="Sizes in each density, in pixels">
        <TableHead>
          <TableRow>
            <TableHeader>What</TableHeader>
            {DENSITY_IDS.map((id) => (
              <TableHeader key={id} align="end">
                {cap(id)}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {HEIGHTS.map(([k, name, where]) => (
            <TableRow key={k}>
              <TableCell>
                {name}
                <span className="block text-xs text-muted-foreground">
                  <Mono>--{k}</Mono>
                  {where && <span className="max-sm:hidden"> {where}</span>}
                </span>
              </TableCell>
              {DENSITY_IDS.map((id) => (
                <TableCell
                  key={id}
                  align="end"
                  className={cn(id === density && "font-semibold text-link")}
                >
                  {DENSITY[id][k].replace("px", "")}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

const CORNERS = [
  ["r-box", "Card, dialog"],
  ["r-pop", "Menu, popover"],
  ["r-control", "Button"],
  ["r-field", "Field"],
  ["r-item", "Line in a menu"],
  ["r-tag", "Badge"],
  ["r-check", "Checkbox"],
  ["r-bar", "Progress"],
] as const;
function Corners({ vars }: { vars: Record<string, string> }) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-(--r-box) border-(length:--bw-box) border-solid border-edge bg-card p-6 shadow-(--sh-box)">
        <p className="m-0 flex items-center justify-between gap-3 type-subheading">
          Pipe, 6 inch
          <Badge variant="success">In stock</Badge>
        </p>
        <Input aria-label="Length" defaultValue="12 m" className="mt-4" />
        <Button className="mt-3 w-full">Add to order</Button>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-5 p-0 sm:grid-cols-4">
        {CORNERS.map(([k, what]) => (
          <li key={k} className="min-w-0">
            <span
              aria-hidden
              className="block size-13 border-2 border-r-0 border-b-0 border-primary"
              style={{ borderTopLeftRadius: `min(var(--${k}), 52px)` }}
            />
            <span className="mt-2 block text-sm font-semibold">{what}</span>
            <span className="block font-mono text-xs text-muted-foreground">
              --{k}
              <br />
              {pixels(k, vars)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What each of them is made of: the higher it lies, the more shadow. */
const SURFACE: Record<number, string> = {
  0: "bg-background border border-border",
  10: "bg-muted border border-border",
  20: "bg-card border border-border shadow-(--sh-box)",
  50: "bg-popover border-(length:--bw-pop) border-solid border-edge shadow-(--sh-pop)",
  60: "bg-foreground text-background shadow-(--sh-pop)",
  70: "bg-popover border-(length:--bw-pop) border-solid border-edge shadow-(--sh-pop)",
  100: "bg-primary text-primary-foreground shadow-(--sh-pop)",
};
function Layers() {
  return (
    <ol className="m-0 flex list-none flex-col p-0 pb-3">
      {LAYERS.map(({ z, name, use }, i) => (
        <li
          key={z}
          className={cn(
            "relative flex min-h-16 flex-wrap items-center gap-x-4 rounded-[min(var(--r-pop),12px)] px-4 py-2.5 not-first:-mt-2.5 sm:w-[62%]",
            SURFACE[z],
          )}
          style={{ marginLeft: `calc(${i} * min(4.5%, 34px))`, zIndex: i }}
        >
          <Mono className="w-10 text-sm font-semibold">{z || "none"}</Mono>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{name}</span>
            <span className="block text-xs opacity-80">{use}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const NAMED = Object.entries(BREAKPOINTS);
const WIDEST = NAMED.at(-1)?.[1] ?? 1536;
const watch = (then: () => void) => {
  addEventListener("resize", then);
  return () => removeEventListener("resize", then);
};
function Widths() {
  const here = React.useSyncExternalStore(
    watch,
    () => innerWidth,
    () => 0,
  );
  const now = NAMED.findLast(([, w]) => here >= w)?.[0];
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {NAMED.map(([id, w]) => (
          <li
            key={id}
            className={cn(
              "flex h-9 items-center justify-between rounded-r-[4px] border-r-3 bg-muted px-3 font-mono text-xs",
              id === now ? "border-primary font-semibold" : "border-muted-foreground",
            )}
            style={{ width: `${(w / WIDEST) * 100}%` }}
          >
            <span>{id}:</span>
            <span className="tabular-nums">{w}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 max-w-[68ch] text-muted-foreground">
        Your window is <span className="tabular-nums">{here}</span> wide, so{" "}
        {now ? (
          <>
            what is written after <Mono>{now}:</Mono> holds
          </>
        ) : (
          "none of them holds: this is what a phone gets"
        )}
        . A page stops growing at {PAGE}, and a line of text at 75 letters.
      </p>
    </div>
  );
}

export default function Sizes() {
  const { look } = useLook();
  const vars = styleVars(look.style, "light");
  const style = STYLES[look.style].name;
  return (
    <Page
      title="Sizes"
      lead="How far apart, how high, how round and what lies on top. A few steps for each, so two screens by two people still look like one app."
    >
      <Part
        title="Room"
        about={`One step is ${SPACING} pixels. Above, the number for a class such as gap-4 or p-4. Below it, the pixels.`}
      >
        <Room />
      </Part>
      <Part
        title="Heights"
        about="A density sets them all at once: compact for long lists, roomy for a counter or a tablet. An app picks one, a dense part of a page may take another."
      >
        <Heights />
      </Part>
      <Part
        title="Corners"
        about={`They belong to the style. This is ${style}. What lies inside something is less round than what is round it.`}
      >
        <Corners vars={vars} />
      </Part>
      <Part
        title="What lies over what"
        about="Seven layers and no numbers between them. The higher one lies, the more shadow it has."
      >
        <Layers />
      </Part>
      <Part
        title="Widths"
        about="Draw the phone first. From each of these widths on there is room for more."
      >
        <Widths />
      </Part>
      <Part
        title="Take them"
        about="The steps for Tailwind come with the sizes, the corners and heights with every theme."
      >
        <Command run={`add ${NAMESPACE}/sizes`} />
        <p className="m-0 max-w-[68ch] text-muted-foreground">
          The same as{" "}
          <Link href="/r/tokens/paradise.css" download>
            CSS
          </Link>
          , as{" "}
          <Link href="/r/tokens/tailwind.css" download>
            a Tailwind theme
          </Link>{" "}
          and as{" "}
          <Link href="/r/tokens/paradise.tokens.json" download>
            design tokens
          </Link>{" "}
          for a drawing program.
        </p>
      </Part>
    </Page>
  );
}
