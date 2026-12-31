"use client";
import { IconCertificate, IconPlus, IconRuler2 } from "@tabler/icons-react";
import * as React from "react";
import { certificate, pipe } from "@/registry/paradise/lib/glyphs";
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
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { Meter } from "@/registry/paradise/ui/meter";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { toast } from "@/registry/paradise/ui/toast";

type PipeSpec = {
  id: string;
  label: string;
  nps: string;
  schedule: string;
  od: number;
  wt: number;
  stock: number;
  maxStock: number;
};

const SPECS: PipeSpec[] = [
  {
    id: "8-s40",
    label: '8" S40',
    nps: '8"',
    schedule: "SCH 40",
    od: 219.1,
    wt: 8.18,
    stock: 148,
    maxStock: 200,
  },
  {
    id: "10-s40",
    label: '10" S40',
    nps: '10"',
    schedule: "SCH 40",
    od: 273.0,
    wt: 9.27,
    stock: 92,
    maxStock: 200,
  },
  {
    id: "12-s80",
    label: '12" S80',
    nps: '12"',
    schedule: "SCH 80",
    od: 323.9,
    wt: 17.48,
    stock: 64,
    maxStock: 120,
  },
  {
    id: "16-s80",
    label: '16" S80',
    nps: '16"',
    schedule: "SCH 80",
    od: 406.4,
    wt: 21.44,
    stock: 24,
    maxStock: 100,
  },
];

/** Steel pipe mass in kg per metre from outside diameter and wall thickness in mm. */
const massPerMetre = (od: number, wt: number) => 0.0246615 * (od - wt) * wt;

function PipeSectionDiagram({ spec }: { spec: PipeSpec }) {
  const outer = 56;
  const inner = Math.max(22, outer - (spec.wt / spec.od) * outer * 2.4);
  const cy = 96;
  const cx = 114;
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label={`Cross section of ${spec.nps} ${spec.schedule} seamless steel pipe, outside diameter ${spec.od} mm, wall thickness ${spec.wt} mm`}
      className="h-44 w-full bg-[#10202e] text-[#dcebff]"
    >
      <defs>
        <pattern id="pipe-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M20 0H0V20"
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeWidth={1}
          />
        </pattern>
        <pattern
          id="steel-hatch"
          width="8"
          height="8"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="currentColor"
            strokeOpacity={0.42}
            strokeWidth={1.4}
          />
        </pattern>
      </defs>
      <rect width="320" height="180" fill="url(#pipe-grid)" />
      <rect
        x="6"
        y="6"
        width="308"
        height="168"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1.2}
      />
      {/* Centerlines */}
      <line
        x1="34"
        y1={cy}
        x2="196"
        y2={cy}
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeDasharray="8 4 2 4"
      />
      <line
        x1={cx}
        y1="30"
        x2={cx}
        y2="164"
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeDasharray="8 4 2 4"
      />
      {/* Pipe wall cross section */}
      <circle
        cx={cx}
        cy={cy}
        r={outer}
        fill="url(#steel-hatch)"
        stroke="currentColor"
        strokeWidth={2.2}
      />
      <circle cx={cx} cy={cy} r={inner} fill="#10202e" stroke="currentColor" strokeWidth={1.8} />
      {/* Dimension callouts in cap orange */}
      <g
        stroke="#ff8a3c"
        fill="#ff8a3c"
        fontSize="11"
        fontFamily="var(--font-mono)"
        fontWeight={700}
      >
        <line
          x1={cx}
          y1={cy - outer}
          x2="210"
          y2={cy - outer}
          strokeWidth={1}
          strokeOpacity={0.7}
        />
        <line
          x1={cx}
          y1={cy + outer}
          x2="210"
          y2={cy + outer}
          strokeWidth={1}
          strokeOpacity={0.7}
        />
        <line x1="202" y1={cy - outer} x2="202" y2={cy + outer} strokeWidth={1.5} />
        <text x="214" y={cy - 6} stroke="none">
          OD {spec.od.toFixed(1)}
        </text>
        <text x="214" y={cy + 10} stroke="none" fill="#dcebff" opacity={0.85}>
          WT {spec.wt.toFixed(2)} mm
        </text>
        <line x1={cx + inner} y1={cy} x2={cx + outer} y2={cy} strokeWidth={2.4} />
        <text x="214" y={cy + 34} stroke="none" fill="#f5c400">
          BEVEL 37.5°
        </text>
      </g>
      <text
        x="16"
        y="22"
        fill="currentColor"
        opacity={0.82}
        fontSize="10"
        fontFamily="var(--font-mono)"
      >
        ASME B36.10M · SMLS BE 6M
      </text>
    </svg>
  );
}

/** A steel pipe with its section, sizes and weight. */
export function PipeSpecCard() {
  const [sizeId, setSizeId] = React.useState("12-s80");
  const spec = SPECS.find((s) => s.id === sizeId) ?? SPECS[2]!;
  const kgM = massPerMetre(spec.od, spec.wt);
  const kg6 = kgM * 6;
  const code = `PIPE SA/A106-B API-5L-B B36.10 SMLS BE 6M ${spec.od.toFixed(1)}x${spec.wt.toFixed(2)}MM (${spec.nps} ${spec.schedule})`;

  return (
    <Card className="overflow-hidden">
      <PipeSectionDiagram spec={spec} />
      <CardHeader className="gap-y-1.5">
        <CardTitle className="text-xl">
          Seamless Line Pipe {spec.nps} {spec.schedule}
        </CardTitle>
        <CardText className="font-mono text-xs leading-relaxed">{code}</CardText>
        <CardAction>
          <Badge variant={spec.stock > 40 ? "success" : "warning"} dot>
            {spec.stock} in yard
          </Badge>
        </CardAction>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="info" className="gap-1.5">
            <Glyph icon={pipe} className="size-3.5" />
            Carbon steel seamless
          </Badge>
          <SegmentedControl
            size="sm"
            label="Nominal pipe size"
            value={sizeId}
            onValueChange={setSizeId}
            options={SPECS.map((s) => ({ value: s.id, label: s.label }))}
          />
        </div>
        <DescriptionList
          columns={2}
          items={[
            { term: "Outside diameter", value: `${spec.od.toFixed(1)} mm` },
            { term: "Wall thickness", value: `${spec.wt.toFixed(2)} mm` },
            { term: "Mass per metre", value: `${kgM.toFixed(2)} kg/m` },
            { term: "6 m joint mass", value: `${kg6.toFixed(1)} kg` },
          ]}
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <IconRuler2 className="size-3.5" aria-hidden />
              Bay 2 stock allocation
            </span>
            <span className="tabular-nums">
              {spec.stock} / {spec.maxStock} pcs
            </span>
          </div>
          <Meter
            label="Stock level"
            value={spec.stock}
            min={0}
            max={spec.maxStock}
            tone={spec.stock > 40 ? "success" : "warning"}
          />
        </div>
      </CardBody>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          className="flex-1"
          onClick={() =>
            toast.add({
              title: `Added ${spec.label} pipe`,
              description: "1 joint (6 m) added to the quotation tray.",
              type: "success",
            })
          }
        >
          <IconPlus />
          Add to quotation
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.add({
              title: "Mill certificate preview",
              description: "EN 10204 3.1 heat lot H-88412 ready.",
              type: "info",
            })
          }
        >
          <Glyph icon={certificate} className="size-4" />
          <IconCertificate className="sr-only" />
          Mill cert
        </Button>
      </CardFooter>
    </Card>
  );
}
