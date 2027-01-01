import * as React from "react";
import { View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import { bolt, certificate, flange, gasket, weldneck } from "@/registry/paradise/lib/glyphs";
import {
  IconCube,
  IconHeart,
  IconRulerMeasure,
  IconShoppingCart,
} from "@/registry/paradise/lib/icons";
import { Beside, Tiles } from "@/registry/paradise/lib/layout";
import { useTheme } from "@/registry/paradise/lib/theme";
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
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/registry/paradise/ui/field";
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
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Text } from "@/registry/paradise/ui/text";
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
const FACTS = [
  { term: "Standard", value: "ASME B16.5" },
  { term: "Class", value: "150#" },
  { term: "Face", value: "Raised, 125 to 250 AARH" },
  { term: "Bore", value: "To the schedule of the pipe" },
  { term: "Outside", value: "Rust oil, or painted on request" },
];
const HEADS = ["Size", "Outside", "Thick", "Hub", "Holes", "Bolt", "Weight", "Stock"];

function Measures({ nps }: { nps: string }) {
  return (
    <Card style={{ overflow: "hidden" }}>
      <CardHeader>
        <CardTitle>Measures</CardTitle>
        <CardText>Millimetres</CardText>
      </CardHeader>
      <Table label="Measures of each size" stickFirst>
        <TableHead>
          <TableRow>
            {HEADS.map((h) => (
              <TableHeader key={h} align={h === "Size" || h === "Bolt" ? "start" : "end"}>
                {h}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {SIZES.map((s) => (
            <TableRow key={s.nps} selected={s.nps === nps}>
              <TableCell>{s.nps}</TableCell>
              <TableCell align="end">{s.od}</TableCell>
              <TableCell align="end">{s.thick}</TableCell>
              <TableCell align="end">{s.hub}</TableCell>
              <TableCell align="end">{s.holes}</TableCell>
              <TableCell>{s.bolt}</TableCell>
              <TableCell align="end">{`${s.kg.toFixed(1)} kg`}</TableCell>
              <TableCell align="end" width={84}>
                {s.stock || <Badge variant="warning">On order</Badge>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export function Product({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const [nps, setNps] = React.useState(FIRST.nps);
  const [grade, setGrade] = React.useState("carbon");
  const [count, setCount] = React.useState<number | null>(12);
  const [view, setView] = React.useState<string[]>(["front"]);
  const [kept, setKept] = React.useState(false);
  const size = SIZES.find((s) => s.nps === nps) ?? FIRST;
  return (
    <AppShell
      page="product"
      crumbs={[
        { label: "Home", page: "dashboard" },
        { label: "Products", page: "product" },
        { label: "Weld neck flange" },
      ]}
      onNavigate={onNavigate}
    >
      <Beside from={700} share={[1.15, 1]}>
        <Card style={{ overflow: "hidden" }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: 12,
            }}
          >
            <ToggleGroup
              value={view}
              onValueChange={(v) => v.length > 0 && setView(v)}
              accessibilityLabel="Side of the drawing"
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
          </View>
          <FlangeDrawing size={size} side={view[0] === "side"} />
        </Card>
        <View style={{ gap: 20 }}>
          <View style={{ gap: 4 }}>
            <Text role="title">Weld neck flange, 150#</Text>
            <PreviewCard>
              <Text ink="mutedForeground">
                Raised face, to ASME B16.5. Fits a{" "}
                <PreviewCardTrigger>spiral gasket</PreviewCardTrigger> of the same size.
              </Text>
              <PreviewCardContent>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Glyph icon={gasket} size={44} color={t.colors.link} />
                  <View style={{ flex: 1 }}>
                    <Text role="label">Spiral gasket {size.nps}</Text>
                    <Text role="small" ink="mutedForeground">
                      Graphite, 304 ring. 1,240 in stock.
                    </Text>
                  </View>
                </View>
              </PreviewCardContent>
            </PreviewCard>
          </View>
          <Field>
            <FieldLabel>Size</FieldLabel>
            <SelectField
              value={nps}
              onValueChange={setNps}
              options={SIZES.map((s) => ({
                value: s.nps,
                label: s.nps,
                note: s.stock ? `${s.stock} in stock` : "On order",
              }))}
            />
          </Field>
          <FieldSet>
            <FieldLegend>Steel</FieldLegend>
            <RadioGroup value={grade} onValueChange={setGrade} accessibilityLabel="Steel">
              <Tiles min={170} most={2}>
                <RadioCard value="carbon" title="Carbon steel" icon={<Glyph icon={flange} />}>
                  ASTM A105, black
                </RadioCard>
                <RadioCard value="stainless" title="Stainless" icon={<Glyph icon={weldneck} />}>
                  ASTM A182, 304L
                </RadioCard>
              </Tiles>
            </RadioGroup>
          </FieldSet>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", gap: 12 }}>
            <Field style={{ width: 160 }}>
              <FieldLabel>Pieces</FieldLabel>
              <NumberField value={count} onValueChange={setCount} min={1} max={999} />
            </Field>
            <Toggle pressed={kept} onPressedChange={setKept} accessibilityLabel="Keep in my list">
              <IconHeart />
            </Toggle>
            <Button
              style={{ flexGrow: 1, flexBasis: 208 }}
              disabled={!count}
              onPress={() =>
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
          </View>
          <Meter
            label="In stock, warehouse 1"
            value={size.stock}
            max={320}
            valueText={`${size.stock} pieces`}
            tone={size.stock > 100 ? "success" : size.stock ? "warning" : "destructive"}
          />
        </View>
      </Beside>
      <Tabs defaultValue="sizes" style={{ gap: t.size.gapBox }}>
        <TabsList accessibilityLabel="About the flange">
          <Tab value="sizes">Sizes</Tab>
          <Tab value="facts">Facts</Tab>
          <Tab value="papers">Papers</Tab>
          <Tab value="remarks">Remarks</Tab>
        </TabsList>
        <TabPanel value="sizes">
          <Measures nps={nps} />
        </TabPanel>
        <TabPanel value="facts">
          <Beside from={700}>
            <Card>
              <CardBody style={{ gap: 12 }}>
                <DescriptionList items={FACTS} />
                <Collapsible>
                  <CollapsibleTrigger>How hot, how much pressure</CollapsibleTrigger>
                  <CollapsibleContent>
                    <Text role="small" ink="mutedForeground">
                      19.6 bar at 38 °C, 13.8 bar at 200 °C and 9.7 bar at 325 °C, for group 1.1
                      steel.
                    </Text>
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
                  <Text role="small">
                    Yes. Give the schedule in the quotation. It takes two more days.
                  </Text>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="bolts">
                <AccordionTrigger icon={<Glyph icon={bolt} />}>
                  Which bolts do I need?
                </AccordionTrigger>
                <AccordionContent>
                  <Text role="small">{`${size.holes} stud bolts ${size.bolt} with two nuts each, for this size.`}</Text>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="papers">
                <AccordionTrigger icon={<Glyph icon={certificate} />}>
                  Do I get a mill certificate?
                </AccordionTrigger>
                <AccordionContent>
                  <Text role="small">With every heat, as EN 10204 type 3.1.</Text>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Beside>
        </TabPanel>
        <TabPanel value="papers">
          <Tiles min={280} most={2}>
            <FileItem name="weld-neck-150.pdf" size={1_240_000} note="Data sheet" />
            <FileItem name="flange-sizes.xlsx" size={48_000} note="All sizes" />
            <FileItem name="certificate-77A120.pdf" size={2_410_000} note="Mill certificate" />
            <FileItem name="drawings.zip" size={8_100_000} note="STEP and DXF" />
          </Tiles>
        </TabPanel>
        <TabPanel value="remarks">
          <Card>
            <CardBody>
              <Comment
                name="Buyer"
                role="Purchasing"
                time="Monday, 14:10"
                actions={
                  <Button size="sm" variant="ghost">
                    Reply
                  </Button>
                }
                replies={
                  <Comment name="Sales desk" role="Sales" time="Monday, 15:02">
                    Noted. I tell the waterworks that the 10 inch comes in January.
                  </Comment>
                }
              >
                The next 10 inch lot is on the ship. It lands on 11 January.
              </Comment>
            </CardBody>
          </Card>
        </TabPanel>
      </Tabs>
    </AppShell>
  );
}
