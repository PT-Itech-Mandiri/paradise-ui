import { IconCheck, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Field, FieldError, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Link } from "@/registry/paradise/ui/link";
import { STYLE_IDS, type StyleId } from "@/themes/colours";
import { SPACING, TOUCH, TYPE_IDS } from "@/themes/foundations";
import { STYLES } from "@/themes/shape";
import { Ours } from "../code";
import { Page, Part } from "../parts/page";

const RULES = [
  ["Colour", "Name a job, not a colour", "bg-primary, text-muted-foreground", "colours"],
  ["Type", `${TYPE_IDS.length} roles, one class each`, "type-title, type-body", "type"],
  ["Room", `Steps of ${SPACING} pixels`, "gap-4, p-6", "sizes"],
  ["Heights", "Three densities, set once for the app", 'size="sm", data-density', "sizes"],
  ["Touch", `At least ${TOUCH} by ${TOUCH} on a phone`, "built into every part", "sizes"],
  ["Motion", "Six times, and it only goes on", "--motion turns it down", "motion"],
  ["Waiting", "Show how far, or the shape of what comes", "Progress, Skeleton", "loading"],
] as const;

/** One small form, the same parts in every style: only the values under them differ. */
function Same({ id, mode }: { id: StyleId; mode: string }) {
  return (
    <div className={mode === "dark" ? "dark" : undefined}>
      <div
        data-style={id}
        className="flex h-full flex-col gap-4 rounded-[min(var(--r-box),16px)] border-(length:--bw-box) border-solid border-edge bg-card p-5 font-sans text-card-foreground shadow-(--sh-box)"
      >
        <p className="m-0 flex items-center justify-between gap-2 type-subheading">
          {STYLES[id].name}
          <Badge>Draft</Badge>
        </p>
        <Input aria-label={`A field in ${STYLES[id].name}`} defaultValue="12 lengths" />
        <Button>Send order</Button>
      </div>
    </div>
  );
}
function Styles() {
  const { look } = useLook();
  const others = STYLE_IDS.filter((id) => id !== look.style).slice(0, 3);
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[look.style, ...others].map((id) => (
        <Same key={id} id={id} mode={look.mode} />
      ))}
    </div>
  );
}

function Pair({
  title,
  why,
  good,
  bad,
}: {
  title: string;
  why: string;
  good: React.ReactNode;
  bad: React.ReactNode;
}) {
  return (
    <li className="grid gap-x-8 gap-y-4 border-t border-border py-7 lg:grid-cols-[15rem_1fr]">
      <div>
        <h3 className="m-0 type-subheading">{title}</h3>
        <p className="mt-1 mb-0 max-w-[48ch] text-sm text-muted-foreground">{why}</p>
      </div>
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {(
          [
            ["Like this", good, IconCheck, "text-success"],
            ["Not like this", bad, IconX, "text-destructive"],
          ] as const
        ).map(([label, what, Icon, tone]) => (
          <figure key={label} className="m-0 flex min-w-0 flex-col justify-between gap-4">
            <div className="flex min-h-12 items-start">{what}</div>
            <figcaption className="flex items-center gap-1.5 text-sm font-semibold">
              <Icon aria-hidden className={cn("size-4", tone)} />
              {label}
            </figcaption>
          </figure>
        ))}
      </div>
    </li>
  );
}
function Pairs() {
  return (
    <ul className="m-0 list-none border-b border-border p-0">
      <Pair
        title="One thing to press"
        why="The filled button is what most people came for. Two of them are a question."
        good={
          <div className="flex flex-wrap gap-2">
            <Button>Send order</Button>
            <Button variant="outline">Save draft</Button>
            <Button variant="ghost">Cancel</Button>
          </div>
        }
        bad={
          <div className="flex flex-wrap gap-2">
            <Button>Send order</Button>
            <Button>Save draft</Button>
            <Button>Cancel</Button>
          </div>
        }
      />
      <Pair
        title="Say what happens"
        why="Somebody who reads only the buttons still knows what they do."
        good={
          <div className="flex flex-col gap-3">
            <p className="m-0">Order SO-1034 is not sent yet.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="destructive">Throw away</Button>
              <Button variant="outline">Keep it</Button>
            </div>
          </div>
        }
        bad={
          <div className="flex flex-col gap-3">
            <p className="m-0">Are you sure you want to continue?</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="destructive">OK</Button>
              <Button variant="outline">Cancel</Button>
            </div>
          </div>
        }
      />
      <Pair
        title="Say how to put it right"
        why="A red line alone says nothing to those who cannot see red, or do not know the rule."
        good={
          <Field invalid className="w-full max-w-64">
            <FieldLabel>Length in metres</FieldLabel>
            <Input defaultValue="14" />
            <FieldError match>The longest we send is 12 m</FieldError>
          </Field>
        }
        bad={
          <Field invalid className="w-full max-w-64">
            <FieldLabel>Length in metres</FieldLabel>
            <Input defaultValue="14" />
          </Field>
        }
      />
      <Pair
        title="A word beside the colour"
        why="Printed in grey it is gone, and one man in twelve cannot tell red from green."
        good={
          <div className="flex flex-wrap gap-2">
            <Badge variant="success" dot>
              In stock
            </Badge>
            <Badge variant="warning" dot>
              Two left
            </Badge>
          </div>
        }
        bad={
          <div className="flex gap-3">
            <span className="size-4 rounded-full bg-success" />
            <span className="size-4 rounded-full bg-warning" />
          </div>
        }
      />
    </ul>
  );
}

export default function System() {
  return (
    <Page
      title="Design system"
      lead="What everything here agrees on. Seven rules, one set of values under them, and parts that read those values, so a change in one place is a change everywhere."
    >
      <Part title="The rules">
        <dl className="m-0 border-b border-border">
          {RULES.map(([name, rule, how, page]) => (
            <div
              key={name}
              className="grid items-baseline gap-x-6 gap-y-1 border-t border-border py-4 sm:grid-cols-[7rem_1fr_1fr]"
            >
              <dt className="type-subheading">
                <Link href={`#/${page}`}>{name}</Link>
              </dt>
              <dd className="m-0">{rule}</dd>
              <dd className="m-0 font-mono text-[13px] text-muted-foreground">{how}</dd>
            </div>
          ))}
        </dl>
      </Part>
      <Part
        title="One set of parts, many looks"
        about="A style is a list of values, never a second set of parts. Three parts, first in the style you chose."
      >
        <Styles />
        <p className="m-0">
          <Link href="#/themes">All {STYLE_IDS.length} styles and their colours</Link>
        </p>
      </Part>
      <Part title="Do and do not">
        <Pairs />
      </Part>
      <Part
        title="Hold an app to it"
        about="The command reads your code and says where it left the rules: colours by hand, odd sizes, fields without a name."
      >
        <Ours run="audit" />
      </Part>
    </Page>
  );
}
