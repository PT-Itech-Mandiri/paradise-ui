import { IconFileText, IconHome, IconMoon, IconSun, IconTruckDelivery } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardAction,
  CardBody,
  CardFooter,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";
import { Field, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Switch } from "@/registry/paradise/ui/switch";
import { ACCENT_IDS, STYLE_IDS } from "@/themes/colours";
import { DENSITY_IDS, STYLE_DENSITY, STYLES } from "@/themes/shape";

const cap = (s: string) => s.slice(0, 1).toUpperCase() + s.slice(1);

function Set({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 text-sm font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}
/** A radio button that is a tile. The browser does the arrows. */
export function Tile({
  name,
  checked,
  onChoose,
  className,
  children,
}: {
  name: string;
  checked: boolean;
  onChoose: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-center gap-2 rounded-[10px] border border-edge bg-card p-2 text-sm font-semibold outline-ring has-checked:border-primary has-checked:shadow-[inset_0_0_0_1px_var(--primary)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChoose}
        className="absolute inset-0 m-0 cursor-pointer opacity-0"
      />
      {children}
    </label>
  );
}
/**
 * Style, accent, density, light or dark. It is the look of the whole showcase, so the page itself is the preview, menus and
 * all, and the bar above shows the same. A new style appears here by itself.
 */
export function LookChoice() {
  const { look, setLook } = useLook();
  const own = STYLE_DENSITY[look.style];
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Set legend="Style">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {STYLE_IDS.map((id) => (
            <Tile
              key={id}
              name="style"
              checked={look.style === id}
              onChoose={() => setLook({ style: id })}
            >
              <span
                aria-hidden
                data-style={id}
                data-accent={look.accent}
                className="flex h-9 w-12 shrink-0 items-center justify-center rounded-[6px] border border-border bg-background"
              >
                <span className="h-4 w-8 rounded-[min(var(--r-control),8px)] bg-primary shadow-(--sh-control)" />
              </span>
              {STYLES[id].name}
            </Tile>
          ))}
        </div>
        <p className="mt-2 mb-0 min-h-10 text-sm text-muted-foreground">
          {STYLES[look.style].about}
        </p>
      </Set>
      <Set legend="Accent">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ACCENT_IDS.map((id) => (
            <Tile
              key={id}
              name="accent"
              checked={look.accent === id}
              onChoose={() => setLook({ accent: id })}
            >
              <span aria-hidden data-accent={id} className="size-5 rounded-full bg-primary" />
              {cap(id)}
            </Tile>
          ))}
        </div>
      </Set>
      <div className="flex flex-wrap gap-x-6 gap-y-5">
        <div>
          <p aria-hidden className="mt-0 mb-2 text-sm font-semibold">
            Density
          </p>
          <SegmentedControl
            label="Density"
            value={look.density ?? own}
            onValueChange={(d) => setLook({ density: d === own ? null : d })}
            options={DENSITY_IDS.map((value) => ({ value, label: cap(value) }))}
          />
        </div>
        <div>
          <p aria-hidden className="mt-0 mb-2 text-sm font-semibold">
            Opens in
          </p>
          <SegmentedControl
            label="Opens in"
            value={look.mode}
            onValueChange={(mode) => setLook({ mode })}
            options={[
              { value: "light", label: "Light", icon: <IconSun /> },
              { value: "dark", label: "Dark", icon: <IconMoon /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
const PAGES = [
  ["Home", IconHome],
  ["Orders", IconTruckDelivery],
  ["Papers", IconFileText],
] as const;
/** A corner of an app in the chosen look, from real parts. */
export function LookPreview() {
  return (
    <section
      aria-label="How it looks"
      data-look-preview
      className="flex min-h-full overflow-hidden rounded-(--r-box) border border-border bg-background shadow-(--sh-box)"
    >
      <ul className="m-0 flex w-32 shrink-0 list-none flex-col gap-1 bg-sidebar p-2.5 text-sidebar-foreground max-sm:hidden">
        {PAGES.map(([name, Icon], i) => (
          <li
            key={name}
            className={cn(
              "flex h-(--h-md) items-center gap-2 rounded-(--r-item) px-2.5 text-(length:--fs-control) font-semibold [&_svg]:size-4.5",
              i === 1 && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <Icon aria-hidden />
            {name}
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-1 items-center p-4 sm:p-5">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>SO-1042</CardTitle>
            <CardText>Acme Refinery</CardText>
            <CardAction>
              <Badge dot variant="info">
                On the road
              </Badge>
            </CardAction>
          </CardHeader>
          <CardBody className="grid gap-(--gap-box)">
            <Field>
              <FieldLabel>Deliver to</FieldLabel>
              <Input defaultValue="Gate 3, Port Example" />
            </Field>
            <FieldItem>
              <Switch defaultChecked />
              <FieldLabel>Tell me when it is late</FieldLabel>
            </FieldItem>
          </CardBody>
          <CardFooter>
            <Button>Save</Button>
            <Button variant="outline">Print</Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
