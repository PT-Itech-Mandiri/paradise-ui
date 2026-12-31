import { IconCheck, IconCopy } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { NAMESPACE } from "@/address";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardBody, CardFooter } from "@/registry/paradise/ui/card";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Link } from "@/registry/paradise/ui/link";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { styleVars } from "@/themes/css";
import { type FontId, FONTS, TEXT, TYPE, TYPE_IDS, type TypeRole } from "@/themes/foundations";
import { STYLES } from "@/themes/shape";
import { Command, copy } from "../code";
import { Page, Part } from "../parts/page";

/** How each typeface shows what it is good at. */
const SHOW: Record<FontId, { text: string; look: string; weights: readonly number[] }> = {
  heading: {
    text: "Cut, bevelled, on the truck by two",
    look: "font-heading text-4xl leading-[1.05] font-extrabold tracking-[-0.02em] sm:text-6xl",
    weights: [500, 700, 800, 900],
  },
  sans: {
    text: "Every pipe arrives with its mill certificate. Keep the heat number: it is how the steel is traced, the day it was poured and the tests it passed.",
    look: "max-w-[34ch] text-xl leading-relaxed",
    weights: [400, 500, 600, 700, 800],
  },
  mono: {
    text: "0O 1lI 5S 8B 2Z\nDN150  SCH 80\nHeat  7F21-0384",
    look: "font-mono text-xl leading-relaxed whitespace-pre-wrap sm:text-2xl",
    weights: [400, 500, 700],
  },
  serif: {
    text: "“We measured it twice and sent it once.”",
    look: "max-w-[20ch] font-serif text-3xl leading-snug italic sm:text-4xl",
    weights: [400, 500, 600],
  },
};
const VIEWS = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
] as const;
type View = (typeof VIEWS)[number]["value"];

function Face({ id, own, className }: { id: FontId; own: string; className?: string }) {
  const font = FONTS[id];
  const show = SHOW[id];
  return (
    <div className={cn("flex min-w-0 flex-col justify-between gap-8 py-7", className)}>
      <p className={cn("m-0 wrap-anywhere", show.look)}>{own || show.text}</p>
      <div>
        <p className="m-0 flex flex-wrap items-baseline gap-x-3">
          <span className="type-subheading">{font.name}</span>
          <code className="font-mono text-xs text-muted-foreground">font-{id}</code>
        </p>
        <p className="mt-1 mb-0 max-w-[44ch] text-sm text-muted-foreground">
          {font.role}. {font.not}.
        </p>
        <p
          className={cn(
            "mt-3 mb-0 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-lg",
            FACE[id],
          )}
        >
          {show.weights.map((w) => (
            <span key={w} style={{ fontWeight: w }}>
              {w}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
/** Whole words, so Tailwind finds them. A class also works where the theme is inline and gives no variable. */
const FACE: Record<FontId, string> = {
  heading: "font-heading",
  sans: "font-sans",
  mono: "font-mono",
  serif: "font-serif",
};
/** The numbers of a role in a view, worked out for the chosen style. */
function facts(r: TypeRole, view: View, vars: Record<string, string>) {
  const [size, line] = TEXT[r[view]];
  const weight = typeof r.weight === "number" ? r.weight : Number(vars[`w-${r.weight}`]);
  const spacing = r.spacing === "title" ? Number.parseFloat(vars["track-title"] ?? "0") : r.spacing;
  return { size, line, weight, spacing };
}
function RoleRow({
  id,
  view,
  vars,
}: {
  id: keyof typeof TYPE;
  view: View;
  vars: Record<string, string>;
}) {
  const r: TypeRole = TYPE[id];
  const f = facts(r, view, vars);
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <li className="grid items-baseline gap-x-8 gap-y-2 border-t border-border py-5 lg:grid-cols-[1fr_17rem]">
      <p
        className={cn("m-0 min-w-0 wrap-anywhere", FACE[r.font])}
        style={{
          fontSize: f.size,
          lineHeight: `${f.line}px`,
          fontWeight: f.weight,
          letterSpacing: `${f.spacing}em`,
        }}
      >
        {r.sample}
      </p>
      <div className="min-w-0 text-sm">
        <button
          type="button"
          onClick={() => void copy(`type-${id}`).then(() => setDone(true))}
          aria-label={`Copy the class type-${id}`}
          className="-ml-2 inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-(--r-item) border-0 bg-transparent px-2 font-mono text-[13px] font-semibold text-foreground outline-ring hover:bg-accent focus-visible:outline-2 [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
        >
          type-{id}
          {done ? <IconCheck aria-hidden /> : <IconCopy aria-hidden />}
        </button>
        <p className="m-0 font-mono text-xs text-muted-foreground tabular-nums">
          {f.size}/{f.line} · {f.weight}
          {f.spacing ? ` · ${f.spacing}em` : ""} · {FONTS[r.font].name}
        </p>
        <p className="mt-1.5 mb-0 text-muted-foreground">{r.use}</p>
      </div>
    </li>
  );
}

export default function Type() {
  const { look } = useLook();
  const vars = styleVars(look.style, "light");
  const [own, setOwn] = React.useState("");
  const [view, setView] = React.useState<View>(() => (innerWidth < 640 ? "phone" : "desktop"));
  return (
    <Page
      title="Type"
      lead="Four typefaces, each with one job. All are free under the SIL Open Font License, and your own server sends them: no page asks another company for a letter."
    >
      <Part
        title="The four"
        end={
          <Field className="w-full sm:w-72">
            <FieldLabel>Try your own words</FieldLabel>
            <Input
              value={own}
              maxLength={60}
              placeholder="Valve 24, ready"
              onChange={(e) => setOwn(e.target.value)}
            />
          </Field>
        }
      >
        <div className="grid border-y border-border md:grid-cols-[1.35fr_1fr]">
          <Face id="heading" own={own} className="border-b border-border md:border-r md:pr-10" />
          <Face id="mono" own={own} className="border-b border-border md:pl-10" />
          <Face
            id="sans"
            own={own}
            className="border-b border-border md:border-r md:border-b-0 md:pr-10"
          />
          <Face id="serif" own={own} className="md:pl-10" />
        </div>
      </Part>

      <Part
        title="What a piece of text is"
        about={`One class for each job, with size, line, weight and spacing in it. Size and line in pixels. The weight of titles and labels is that of the style, here ${STYLES[look.style].name}.`}
        end={
          <SegmentedControl
            size="sm"
            label="Sizes for"
            value={view}
            onValueChange={setView}
            options={VIEWS}
          />
        }
      >
        <ul className="m-0 list-none border-b border-border p-0">
          {TYPE_IDS.map((id) => (
            <RoleRow key={id} id={id} view={view} vars={vars} />
          ))}
        </ul>
      </Part>

      <Part
        title="Together"
        about="Few sizes, clear steps between them, and room above a title that belongs to what is under it."
      >
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col justify-center gap-4 py-2">
            <p className="m-0 type-caption text-link">New on the rack</p>
            <p className="m-0 type-display">Seamless pipe, cut to length</p>
            <p className="m-0 max-w-[46ch] type-lead text-muted-foreground">
              Give us the length and the ends you need. It is measured, cut and bevelled the same
              day.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Button size="lg">Ask for a price</Button>
              <Button size="lg" variant="outline">
                See the sizes
              </Button>
            </div>
          </div>
          <Card>
            <CardBody className="flex flex-col gap-4 pt-(--pad-box)">
              <div className="flex items-start justify-between gap-3">
                <p className="m-0 type-heading">Pipe, 6 inch</p>
                <Badge variant="success" dot>
                  In stock
                </Badge>
              </div>
              <p className="m-0 type-body">
                For steam, oil and gas. Every length has its heat number painted on.
              </p>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
                {[
                  ["Standard", "ASTM A106 B"],
                  ["Outside", "168.3 mm"],
                  ["Wall", "7.11 mm"],
                ].map(([k, v]) => (
                  <React.Fragment key={k}>
                    <dt className="type-small text-muted-foreground">{k}</dt>
                    <dd className="m-0 text-right type-code">{v}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </CardBody>
            <CardFooter className="justify-between">
              <span className="type-caption text-muted-foreground">Counted this morning</span>
              <Button size="sm">Add to order</Button>
            </CardFooter>
          </Card>
        </div>
      </Part>

      <Part
        title="Take them"
        about="The four fonts from npm with the text of their licence, and the classes above. A new app from the command has both already."
      >
        <Command run={`add ${NAMESPACE}/fonts ${NAMESPACE}/sizes`} />
        <p className="m-0 max-w-[68ch] text-muted-foreground">
          Only one of them? Take{" "}
          {(
            [
              ["font", "Plus Jakarta Sans"],
              ["font-heading", "Archivo"],
              ["font-mono", "Geist Mono"],
              ["font-serif", "Newsreader"],
            ] as const
          ).map(([id, name], i) => (
            <React.Fragment key={id}>
              {i > 0 && (i === 3 ? " or " : ", ")}
              <code className="font-mono text-[13px] whitespace-nowrap">{`${NAMESPACE}/${id}`}</code>{" "}
              for {name}
            </React.Fragment>
          ))}
          . Without React, see{" "}
          <Link href="/r/tokens/paradise.css" download>
            the values as CSS
          </Link>
          .
        </p>
      </Part>
    </Page>
  );
}
