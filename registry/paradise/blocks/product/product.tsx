"use client";
import { IconCube, IconHeart, IconRulerMeasure, IconShoppingCart } from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { bolt, certificate, flange, gasket, weldneck } from "@/registry/paradise/lib/glyphs";
import { Turn } from "@/registry/paradise/lib/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/paradise/ui/accordion";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/paradise/ui/collapsible";
import { Comment } from "@/registry/paradise/ui/comment";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { Meter } from "@/registry/paradise/ui/meter";
import { NumberField } from "@/registry/paradise/ui/number-field";
import {
  PreviewCard,
  PreviewCardContent,
  PreviewCardTrigger,
} from "@/registry/paradise/ui/preview-card";
import { RadioCard, RadioGroup } from "@/registry/paradise/ui/radio-group";
import { SelectField } from "@/registry/paradise/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Tab, TabPanel, TabPanels, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { toast } from "@/registry/paradise/ui/toast";
import { Toggle } from "@/registry/paradise/ui/toggle";
import { ToggleGroup } from "@/registry/paradise/ui/toggle-group";
import { FlangeDrawing } from "./flange-drawing";

/** Round numbers for a picture, not for making a flange. */
const SIZES = [
  { nps: "2 in", od: 152, thick: 19, hub: 78, holes: 4, bolt: "M16", kg: 2.7, stock: 240 },
  { nps: "3 in", od: 191, thick: 24, hub: 108, holes: 4, bolt: "M16", kg: 5.2, stock: 186 },
  { nps: "4 in", od: 229, thick: 24, hub: 135, holes: 8, bolt: "M16", kg: 7.5, stock: 312 },
  { nps: "6 in", od: 279, thick: 25, hub: 192, holes: 8, bolt: "M20", kg: 11.4, stock: 94 },
  { nps: "8 in", od: 343, thick: 29, hub: 246, holes: 8, bolt: "M20", kg: 19.1, stock: 38 },
  { nps: "10 in", od: 406, thick: 30, hub: 305, holes: 12, bolt: "M24", kg: 26.3, stock: 0 },
];
type Size = (typeof SIZES)[number];
const FIRST = SIZES[2] as Size;

export function Product() {
  const [nps, setNps] = React.useState(FIRST.nps);
  const [grade, setGrade] = React.useState("carbon");
  const [count, setCount] = React.useState<number | null>(12);
  const [view, setView] = React.useState<string[]>(["front"]);
  const size = SIZES.find((s) => s.nps === nps) ?? FIRST;
  return (
    <AppShell
      page="product"
      crumbs={[
        { label: "Home", href: "#/screens/dashboard" },
        { label: "Products", href: "#/screens/product" },
        { label: "Weld neck flange" },
      ]}
    >
      <div className="grid grid-cols-1 gap-(--gap-box) lg:grid-cols-[1.15fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between p-3">
            <ToggleGroup
              value={view}
              onValueChange={(v) => v.length > 0 && setView(v)}
              aria-label="Side of the drawing"
            >
              <Toggle value="front" size="sm">
                <IconCube />
                Front
              </Toggle>
              <Toggle value="side" size="sm">
                <IconRulerMeasure />
                Cut
              </Toggle>
            </ToggleGroup>
            <Badge variant="outline">Not to scale</Badge>
          </div>
          <Turn as="div" way="side" on={view[0] === "side" ? 1 : 0}>
            <FlangeDrawing size={size} side={view[0] === "side"} />
          </Turn>
        </Card>
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-[clamp(1.5rem,1.2rem+1.4vw,2.1rem)] leading-tight font-heading font-(weight:--w-title) tracking-(--track-title)">
              Weld neck flange, 150#
            </h1>
            <p className="mt-1 text-muted-foreground">
              Raised face, to ASME B16.5. Fits a{" "}
              <PreviewCard>
                <PreviewCardTrigger href="#/screens/product">spiral gasket</PreviewCardTrigger>
                <PreviewCardContent>
                  <div className="flex gap-3">
                    <Glyph icon={gasket} className="size-11 text-link" />
                    <div>
                      <p className="font-semibold">Spiral gasket {size.nps}</p>
                      <p className="text-muted-foreground">Graphite, 304 ring. 1,240 in stock.</p>
                    </div>
                  </div>
                </PreviewCardContent>
              </PreviewCard>{" "}
              of the same size.
            </p>
          </div>
          <Field>
            <FieldLabel>Size</FieldLabel>
            <SelectField
              value={nps}
              onValueChange={(v) => v && setNps(v)}
              options={SIZES.map((s) => ({
                value: s.nps,
                label: s.nps,
                note: s.stock ? `${s.stock} in stock` : "On order",
              }))}
            />
          </Field>
          <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
            <legend className="mb-1.5 text-(length:--fs-control) font-semibold">Steel</legend>
            <RadioGroup
              value={grade}
              onValueChange={(v) => setGrade(v)}
              aria-label="Steel"
              className="grid gap-2 sm:grid-cols-2"
            >
              <RadioCard value="carbon" title="Carbon steel" icon={<Glyph icon={flange} />}>
                ASTM A105, black
              </RadioCard>
              <RadioCard value="stainless" title="Stainless" icon={<Glyph icon={weldneck} />}>
                ASTM A182, 304L
              </RadioCard>
            </RadioGroup>
          </fieldset>
          <div className="flex flex-wrap items-end gap-3">
            <Field className="w-40">
              <FieldLabel>Pieces</FieldLabel>
              <NumberField value={count} onValueChange={setCount} min={1} max={999} />
            </Field>
            <Button
              className="min-w-52 flex-1"
              disabled={!count}
              onClick={() =>
                toast.add({
                  title: `${count} flanges in the quotation`,
                  description: `${nps}, ${((count ?? 0) * size.kg).toFixed(0)} kg`,
                  type: "success",
                })
              }
            >
              <IconShoppingCart />
              Add to quotation
            </Button>
            <Toggle aria-label="Keep in my list" className="data-pressed:[&_svg]:fill-current">
              <IconHeart />
            </Toggle>
          </div>
          <Meter
            label="In stock, warehouse 1"
            value={size.stock}
            max={320}
            valueText={`${size.stock} pieces`}
            tone={size.stock > 100 ? "success" : size.stock ? "warning" : "destructive"}
          />
        </div>
      </div>
      <Tabs defaultValue="sizes">
        <TabsList aria-label="About the flange">
          <Tab value="sizes">Sizes</Tab>
          <Tab value="facts">Facts</Tab>
          <Tab value="papers">Papers</Tab>
          <Tab value="remarks">Remarks</Tab>
        </TabsList>
        <TabPanels>
          <TabPanel value="sizes">
            <Card>
              <CardHeader>
                <CardTitle>Measures</CardTitle>
                <CardText>Millimetres</CardText>
              </CardHeader>
              <Table label="Measures of each size">
                <TableHead>
                  <tr>
                    <TableHeader>Size</TableHeader>
                    <TableHeader align="end">Outside</TableHeader>
                    <TableHeader align="end">Thick</TableHeader>
                    <TableHeader align="end">Hub</TableHeader>
                    <TableHeader align="end">Holes</TableHeader>
                    <TableHeader>Bolt</TableHeader>
                    <TableHeader align="end">Weight</TableHeader>
                    <TableHeader align="end">Stock</TableHeader>
                  </tr>
                </TableHead>
                <TableBody>
                  {SIZES.map((s) => (
                    <TableRow key={s.nps} selected={s.nps === nps}>
                      <TableCell className="font-semibold whitespace-nowrap">{s.nps}</TableCell>
                      <TableCell align="end">{s.od}</TableCell>
                      <TableCell align="end">{s.thick}</TableCell>
                      <TableCell align="end">{s.hub}</TableCell>
                      <TableCell align="end">{s.holes}</TableCell>
                      <TableCell>{s.bolt}</TableCell>
                      <TableCell align="end" className="whitespace-nowrap">
                        {s.kg.toFixed(1)} kg
                      </TableCell>
                      <TableCell align="end">
                        {s.stock || <Badge variant="warning">On order</Badge>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabPanel>
          <TabPanel value="facts" className="grid grid-cols-1 gap-(--gap-box) lg:grid-cols-2">
            <Card>
              <CardBody>
                <DescriptionList
                  items={[
                    { term: "Standard", value: "ASME B16.5" },
                    { term: "Class", value: "150#" },
                    { term: "Face", value: "Raised, 125 to 250 AARH" },
                    { term: "Bore", value: "To the schedule of the pipe" },
                    { term: "Outside", value: "Rust oil, or painted on request" },
                  ]}
                />
                <Collapsible className="mt-3">
                  <CollapsibleTrigger>How hot, how much pressure</CollapsibleTrigger>
                  <CollapsibleContent className="pl-6 text-(length:--fs-control) text-muted-foreground">
                    19.6 bar at 38 °C, 13.8 bar at 200 °C and 9.7 bar at 325 °C, for group 1.1
                    steel.
                  </CollapsibleContent>
                </Collapsible>
              </CardBody>
            </Card>
            <Accordion defaultValue={["cut"]}>
              <AccordionItem value="cut">
                <AccordionTrigger icon={<Glyph icon={weldneck} />}>
                  Can you bore it to my pipe?
                </AccordionTrigger>
                <AccordionContent>
                  Yes. Give the schedule in the quotation. It takes two more days.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="bolts">
                <AccordionTrigger icon={<Glyph icon={bolt} />}>
                  Which bolts do I need?
                </AccordionTrigger>
                <AccordionContent>{`${size.holes} stud bolts ${size.bolt} with two nuts each, for this size.`}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="papers">
                <AccordionTrigger icon={<Glyph icon={certificate} />}>
                  Do I get a mill certificate?
                </AccordionTrigger>
                <AccordionContent>With every heat, as EN 10204 type 3.1.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabPanel>
          <TabPanel value="papers" className="grid gap-2 sm:grid-cols-2">
            <FileItem
              name="weld-neck-150.pdf"
              size={1_240_000}
              note="Data sheet"
              href="#/screens/product"
            />
            <FileItem
              name="flange-sizes.xlsx"
              size={48_000}
              note="All sizes"
              href="#/screens/product"
            />
            <FileItem
              name="certificate-77A120.pdf"
              size={2_410_000}
              note="Mill certificate"
              href="#/screens/product"
            />
            <FileItem
              name="drawings.zip"
              size={8_100_000}
              note="STEP and DXF"
              href="#/screens/product"
            />
          </TabPanel>
          <TabPanel value="remarks">
            <Card>
              <CardBody>
                <Comment
                  name="Ada Flange"
                  role="Purchasing"
                  time="Monday, 14:10"
                  actions={
                    <Button size="sm" variant="ghost">
                      Reply
                    </Button>
                  }
                  replies={
                    <Comment name="Tom Valve" role="Sales" time="Monday, 15:02">
                      Noted. I tell Contoso Water that the 10 inch comes in January.
                    </Comment>
                  }
                >
                  The next 10 inch lot is on the ship. It lands on 11 January.
                </Comment>
              </CardBody>
            </Card>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </AppShell>
  );
}
