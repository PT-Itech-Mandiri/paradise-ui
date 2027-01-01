// The board of examples/support/board.rs with the React parts, for a picture beside the one of GPUI.
import { IconArrowRight, IconBox, IconFile, IconMessage, IconPlus } from "@tabler/icons-react";
import { createRoot } from "react-dom/client";
import "../../../app/app.css";
import "./main.css";
import { cn } from "cn";
import { item } from "@/registry/paradise/lib/look";
import Pages from "@/docs/demos/pagination";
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
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";

const ORDERS = [
  ["SO-1042", "Acme Refinery", "On the road", "info"],
  ["SO-1043", "Northwind Water", "Packed", "neutral"],
  ["SO-1044", "Blue Harbor Yard", "Late", "destructive"],
  ["SO-1045", "Hillside Power", "Delivered", "success"],
  ["SO-1046", "Granite Works", "Waiting", "warning"],
] as const;
function Line({ on, disabled, children }: { on?: boolean; disabled?: boolean; children: string }) {
  return (
    <FieldItem disabled={disabled}>
      <Switch defaultChecked={on} disabled={disabled} />
      <FieldLabel>{children}</FieldLabel>
    </FieldItem>
  );
}
function Board() {
  return (
    <div className="flex h-screen items-start gap-7 p-7 text-(length:--fs-control)">
      <Card className="w-[380px] shrink-0">
        <CardHeader>
          <CardTitle>SO-1042</CardTitle>
          <CardText>Acme Refinery</CardText>
          <CardAction>
            <Badge dot variant="info">
              On the road
            </Badge>
          </CardAction>
        </CardHeader>
        <CardBody className="flex flex-col gap-[calc(var(--gap-box)*0.6)]">
          36 pipes of 6 inch, 12.4 tons, due on 28 December.
          <Input aria-label="Name" placeholder="Name of the customer" />
          <Input aria-label="Email" aria-invalid defaultValue="name@" />
          <Line on>Tell me when an order is late</Line>
          <Line>Send the numbers of the week</Line>
          <Line disabled>Only an owner can change this</Line>
        </CardBody>
        <CardFooter>
          <Button size="sm">Open</Button>
          <Button size="sm" variant="ghost">
            Where is it?
          </Button>
        </CardFooter>
      </Card>
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Button>Send order</Button>
            <Button variant="secondary">Keep draft</Button>
            <Button variant="outline">Preview</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="destructive">Delete</Button>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>
              <IconPlus />
              Usual
            </Button>
            <Button size="lg">
              Large
              <IconArrowRight />
            </Button>
            <IconButton label="Add" variant="outline">
              <IconPlus />
            </IconButton>
            <Button loading>Sending</Button>
            <Button disabled>Not now</Button>
            <Button variant="link">Read more</Button>
          </div>
        </div>
        <Tabs defaultValue="goods" className="gap-3">
          <TabsList aria-label="Parts of the order">
            <Tab value="goods">
              <IconBox />
              Goods
            </Tab>
            <Tab value="papers">
              <IconFile />
              Papers
            </Tab>
            <Tab value="talk">
              <IconMessage />
              Remarks
            </Tab>
          </TabsList>
          <TabPanel value="goods">36 pipes of 6 inch, in 3 bundles.</TabPanel>
        </Tabs>
        <Card>
          <CardHeader>
            <CardTitle>Orders</CardTitle>
          </CardHeader>
          <CardBody>
            {ORDERS.map(([number, who, state, colour], i) => (
              <div key={number} className={cn(item, "h-(--h-item)", i === 1 && "bg-accent")}>
                <IconFile className="text-muted-foreground" />
                <span className={cn("font-medium", i === 1 && "font-(weight:--w-label)")}>
                  {number}
                </span>
                <span className="flex-1 text-(length:--fs-small) text-muted-foreground">{who}</span>
                <Badge variant={colour}>{state}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
const [style = "lobby", mode = "light", part] = location.hash.slice(1).split(",");
document.documentElement.dataset.style = style;
document.documentElement.classList.toggle("dark", mode === "dark");
createRoot(document.getElementById("root") as HTMLElement).render(
  part === "pagination" ? (
    <div data-slot="card" className="p-7">
      <Pages />
    </div>
  ) : (
    <Board />
  ),
);
