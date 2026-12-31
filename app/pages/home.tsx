import { IconArrowRight } from "@tabler/icons-react";
import { ITEMS } from "@/docs/items";
import { START } from "@/docs/start";
import { wave } from "@/registry/paradise/lib/pipo-poses";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardAction, CardBody, CardHeader, CardTitle } from "@/registry/paradise/ui/card";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Pipo } from "@/registry/paradise/ui/pipo";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { BASE_STYLE_IDS, type StyleId } from "@/themes/colours";
import { STYLES } from "@/themes/shape";
import { Command } from "../code";

/** A style on a piece of a page, whatever the rest of the page wears. */
export function Piece({ id }: { id: StyleId }) {
  const { look, setLook } = useLook();
  return (
    <section
      data-style={id}
      data-accent={look.accent}
      aria-label={STYLES[id].name}
      className="flex flex-col gap-5 rounded-2xl bg-background p-6 text-foreground outline-1 outline-border"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-(weight:--w-title) tracking-(--track-title)">
            {STYLES[id].name}
          </h2>
          <p className="text-sm text-muted-foreground">{STYLES[id].about}</p>
        </div>
        <Button
          size="sm"
          variant={look.style === id ? "secondary" : "outline"}
          aria-pressed={look.style === id}
          onClick={() => setLook({ style: id })}
        >
          {look.style === id ? "In use" : "Use it"}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle render="h3">SO-1042</CardTitle>
          <CardAction>
            <Badge dot variant="info">
              On the road
            </Badge>
          </CardAction>
        </CardHeader>
        <CardBody>
          <Tabs defaultValue="facts">
            <TabsList aria-label="Example">
              <Tab value="facts">Facts</Tab>
              <Tab value="papers">Papers</Tab>
              <Tab value="talk">Remarks</Tab>
            </TabsList>
            <TabPanel value="facts" className="flex flex-col gap-4">
              <Input aria-label="Remark" placeholder="Write a remark" />
              <FieldItem>
                <Switch defaultChecked />
                <FieldLabel>Tell me when it arrives</FieldLabel>
              </FieldItem>
              <div className="flex flex-wrap gap-2.5">
                <Button>Book a truck</Button>
                <Button variant="outline">Print</Button>
              </div>
            </TabPanel>
            <TabPanel value="papers">Mill certificate, packing list.</TabPanel>
            <TabPanel value="talk">Nobody has written yet.</TabPanel>
          </Tabs>
        </CardBody>
      </Card>
    </section>
  );
}
const COUNT = Object.values(ITEMS).filter(
  (i) => !["start", "blocks", "code"].includes(i.group),
).length;

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <header className="flex items-end justify-between gap-8">
        <div className="flex max-w-2xl min-w-0 flex-col gap-4">
          <h1 className="font-heading text-[clamp(2rem,1.4rem+2.6vw,3.4rem)] leading-[1.05] font-(weight:--w-title) tracking-(--track-title) text-balance">
            Paradise UI
          </h1>
          <p className="max-w-[56ch] text-lg leading-relaxed text-muted-foreground">
            {COUNT} React components on Base UI in the colours of the brand. One command copies them
            into a project, and from then on the code is yours.
          </p>
          <Command run={START.create} />
          <div className="flex flex-wrap gap-3">
            <Button render={<a href="#/start" />} nativeButton={false}>
              How to start
              <IconArrowRight />
            </Button>
            <Button variant="outline" render={<a href="#/view/dashboard" />} nativeButton={false}>
              See a whole screen
            </Button>
          </div>
        </div>
        <Pipo pose={wave} className="h-64 max-lg:hidden" />
      </header>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:[&>:last-child:nth-child(odd)]:col-span-2">
        {BASE_STYLE_IDS.map((id) => (
          <Piece key={id} id={id} />
        ))}
      </div>
    </div>
  );
}
