import * as React from "react";
import { LoadingApp } from "@/registry/paradise/blocks/loading-app/loading-app";
import { LoadingBar } from "@/registry/paradise/blocks/loading-bar/loading-bar";
import { day, ORDERS } from "@/registry/paradise/blocks/orders/data";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { pipestack } from "@/registry/paradise/lib/glyphs";
import { loadingAt, loadingDone } from "@/registry/paradise/lib/loading";
import { Card } from "@/registry/paradise/ui/card";
import { Glyph } from "@/registry/paradise/ui/glyph";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { PageHeader } from "@/registry/paradise/ui/top-bar";

/** What an app does while it starts, and how long each takes here. */
const STEPS = [
  [18, "Signing you in", 700],
  [46, "Fetching orders", 900],
  [82, "Opening the page", 800],
] as const;
export const DEMO_SCREENS = {
  "loading-bar": { label: "Bar", steps: false },
  "loading-bar-steps": { label: "Bar with a value", steps: true },
  "loading-app": { label: "Frame of the app", steps: false },
} as const;
export type DemoId = keyof typeof DEMO_SCREENS;
/** A page of the usual kind, a title over a list, in the shell of an app. */
function Page() {
  return (
    <AppShell page="orders" crumbs={[{ label: "Home" }, { label: "Orders" }]}>
      <PageHeader title="Orders" note="The six newest, and when they came in" />
      <Card>
        <Table label="The six newest orders" className="table-fixed">
          <TableHead>
            <TableRow>
              <TableHeader className="w-[43%] sm:w-[31%]">Order</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader className="w-28 max-sm:hidden">Day</TableHeader>
              <TableHeader align="end" className="w-22 max-sm:hidden">
                Tons
              </TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {ORDERS.slice(0, 6).map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-semibold">{o.id}</TableCell>
                <TableCell>{o.customer}</TableCell>
                <TableCell className="max-sm:hidden">{day(o.day)}</TableCell>
                <TableCell align="end" className="max-sm:hidden">
                  {o.tons.toFixed(1)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
/** A loading screen over a real page, which it leaves after a while. `hold` keeps it, for looking at. */
export default function LoadingDemo({ id, hold }: { id: string; hold: boolean }) {
  const steps = id === "loading-bar-steps";
  React.useEffect(() => {
    if (hold) {
      if (steps) loadingAt(46, "Fetching orders");
      return;
    }
    const all: number[] = [];
    let at = 300;
    if (steps)
      for (const [value, says, long] of STEPS) {
        all.push(window.setTimeout(() => loadingAt(value, says), at));
        at += long;
      }
    all.push(window.setTimeout(() => void loadingDone(), steps ? at : 3200));
    return () => all.forEach(clearTimeout);
  }, [hold, steps]);
  return (
    <>
      <Page />
      {id === "loading-app" ? (
        <LoadingApp />
      ) : (
        <LoadingBar
          name="Example Pipe Co."
          logo={<Glyph icon={pipestack} filled className="text-primary" />}
        />
      )}
    </>
  );
}
