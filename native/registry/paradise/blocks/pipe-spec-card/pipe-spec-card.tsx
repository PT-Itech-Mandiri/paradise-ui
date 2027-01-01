import * as React from "react";
import { View } from "react-native";
import Svg, { Circle, Defs, G, Line, Path, Pattern, Rect, Text as Words } from "react-native-svg";
import { certificate, pipe } from "@/registry/paradise/lib/glyphs";
import { IconPlus, IconRuler2 } from "@/registry/paradise/lib/icons";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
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
import { Text } from "@/registry/paradise/ui/text";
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
const spec = (
  nps: number,
  s: number,
  od: number,
  wt: number,
  stock: number,
  maxStock: number,
): PipeSpec => ({
  id: `${nps}-s${s}`,
  label: `${nps}" S${s}`,
  nps: `${nps}"`,
  schedule: `SCH ${s}`,
  od,
  wt,
  stock,
  maxStock,
});
const SPECS = [
  spec(8, 40, 219.1, 8.18, 148, 200),
  spec(10, 40, 273.0, 9.27, 92, 200),
  spec(12, 80, 323.9, 17.48, 64, 120),
  spec(16, 80, 406.4, 21.44, 24, 100),
];
/** Steel pipe mass in kg per metre from outside diameter and wall thickness in mm. */
const massPerMetre = (od: number, wt: number) => 0.0246615 * (od - wt) * wt;

const INK = "#dcebff";
const MARK = "#ff8a3c";
const GROUND = "#10202e";
/** The section of the pipe as a drawing on blue paper. */
function PipeSectionDiagram({ spec }: { spec: PipeSpec }) {
  const mono = letters(useTheme(), { size: 11, font: "mono" }).fontFamily;
  const outer = 56;
  const inner = Math.max(22, outer - (spec.wt / spec.od) * outer * 2.4);
  const cy = 96;
  const cx = 114;
  const words = { fontSize: 11, fontWeight: "700" as const, fontFamily: mono };
  return (
    <Svg
      viewBox="0 0 320 180"
      width="100%"
      style={{ aspectRatio: 320 / 180, maxHeight: 220, backgroundColor: GROUND }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Cross section of ${spec.nps} ${spec.schedule} seamless steel pipe, outside diameter ${spec.od} mm, wall thickness ${spec.wt} mm`}
    >
      <Defs>
        <Pattern id="pipe-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <Path d="M20 0H0V20" fill="none" stroke={INK} strokeOpacity={0.12} />
        </Pattern>
        <Pattern
          id="steel-hatch"
          width="8"
          height="8"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <Line x1="0" y1="0" x2="0" y2="8" stroke={INK} strokeOpacity={0.42} strokeWidth={1.4} />
        </Pattern>
      </Defs>
      <Rect width="320" height="180" fill="url(#pipe-grid)" />
      <Rect x="6" y="6" width="308" height="168" fill="none" stroke={INK} strokeOpacity={0.35} />
      <G stroke={INK} strokeOpacity={0.35} strokeDasharray="8 4 2 4">
        <Line x1="34" y1={cy} x2="196" y2={cy} />
        <Line x1={cx} y1="30" x2={cx} y2="164" />
      </G>
      <Circle cx={cx} cy={cy} r={outer} fill="url(#steel-hatch)" stroke={INK} strokeWidth={2.2} />
      <Circle cx={cx} cy={cy} r={inner} fill={GROUND} stroke={INK} strokeWidth={1.8} />
      <G stroke={MARK}>
        <Line x1={cx} y1={cy - outer} x2="210" y2={cy - outer} strokeOpacity={0.7} />
        <Line x1={cx} y1={cy + outer} x2="210" y2={cy + outer} strokeOpacity={0.7} />
        <Line x1="202" y1={cy - outer} x2="202" y2={cy + outer} strokeWidth={1.5} />
        <Line x1={cx + inner} y1={cy} x2={cx + outer} y2={cy} strokeWidth={2.4} />
      </G>
      <Words x="214" y={cy - 6} fill={MARK} {...words}>
        {`OD ${spec.od.toFixed(1)}`}
      </Words>
      <Words x="214" y={cy + 10} fill={INK} {...words}>
        {`WT ${spec.wt.toFixed(2)} mm`}
      </Words>
      <Words x="214" y={cy + 34} fill="#f5c400" {...words}>
        BEVEL 37.5°
      </Words>
      <Words x="16" y="22" fill={INK} opacity={0.82} fontSize={10} fontFamily={mono}>
        ASME B36.10M · SMLS BE 6M
      </Words>
    </Svg>
  );
}

/** A steel pipe with its section, sizes and weight. */
export function PipeSpecCard() {
  const t = useTheme();
  const [sizeId, setSizeId] = React.useState("12-s80");
  const spec = SPECS.find((s) => s.id === sizeId) ?? SPECS[2]!;
  const kgM = massPerMetre(spec.od, spec.wt);
  const code = `PIPE SA/A106-B API-5L-B B36.10 SMLS BE 6M ${spec.od.toFixed(1)}x${spec.wt.toFixed(2)}MM (${spec.nps} ${spec.schedule})`;
  const low = spec.stock <= 40;
  return (
    <Card style={{ width: "100%", maxWidth: 560, overflow: "hidden" }}>
      <PipeSectionDiagram spec={spec} />
      <CardHeader>
        <CardTitle>{`Seamless Line Pipe ${spec.nps} ${spec.schedule}`}</CardTitle>
        <CardText>{code}</CardText>
        <CardAction>
          <Badge variant={low ? "warning" : "success"} dot>
            {`${spec.stock} in yard`}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardBody style={{ gap: 16 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Badge variant="info">
            <Glyph icon={pipe} size={14} color={t.colors.info} />
            Carbon steel seamless
          </Badge>
          <SegmentedControl
            size="sm"
            label="Nominal pipe size"
            value={sizeId}
            onValueChange={setSizeId}
            options={SPECS.map((s) => ({ value: s.id, label: s.label }))}
          />
        </View>
        <DescriptionList
          columns={2}
          items={[
            { term: "Outside diameter", value: `${spec.od.toFixed(1)} mm` },
            { term: "Wall thickness", value: `${spec.wt.toFixed(2)} mm` },
            { term: "Mass per metre", value: `${kgM.toFixed(2)} kg/m` },
            { term: "6 m joint mass", value: `${(kgM * 6).toFixed(1)} kg` },
          ]}
        />
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <IconRuler2 size={14} color={t.colors.mutedForeground} />
            <Text role="small" ink="mutedForeground">
              Bay 2 stock allocation
            </Text>
          </View>
          <Meter
            label="Stock level"
            value={spec.stock}
            max={spec.maxStock}
            valueText={`${spec.stock} / ${spec.maxStock} pcs`}
            tone={low ? "warning" : "success"}
          />
        </View>
      </CardBody>
      <CardFooter style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Button
          style={{ flexGrow: 1 }}
          onPress={() =>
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
          onPress={() =>
            toast.add({
              title: "Mill certificate preview",
              description: "EN 10204 3.1 heat lot H-88412 ready.",
              type: "info",
            })
          }
        >
          <Glyph icon={certificate} size={16} />
          Mill cert
        </Button>
      </CardFooter>
    </Card>
  );
}
