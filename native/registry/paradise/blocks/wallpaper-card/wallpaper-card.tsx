import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconPhoto,
  IconPlayerPlay,
  IconX,
} from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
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
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Text } from "@/registry/paradise/ui/text";
import { toast } from "@/registry/paradise/ui/toast";

const pair = (
  id: string,
  label: string,
  ground: string,
  accent: string,
  shape: string,
  on: string,
) => ({ id, label, ground, accent, shape, on });
const PAIRS = [
  pair("navyYellow", "Navy & Yellow", "#22426F", "#F5C400", "#2E568D", "#FFFFFF"),
  pair("creamRed", "Cream & Red", "#F3E9D6", "#D8141C", "#E6D7BC", "#15181E"),
  pair("tealPaper", "Teal & Paper", "#1F6F6C", "#FBF6EC", "#288480", "#FFFFFF"),
  pair("inkOrange", "Ink & Orange", "#15181E", "#F26A14", "#242A35", "#F7F3EA"),
];
type Pair = (typeof PAIRS)[number];
const FORMATS = [
  { id: "desktop", label: "Desktop", size: "3440 × 1440", tag: "PNG" },
  { id: "phone", label: "Phone", size: "1080 × 2340", tag: "PNG" },
  { id: "live", label: "Live 8s", size: "1920 × 1080", tag: "MP4" },
];
const TILES = [
  "M0 0h40v40A40 40 0 0 1 0 0z",
  "M40 40a40 40 0 0 1 40-40v40z",
  "M80 0h40a40 40 0 0 1-40 40z",
  "M0 40h40v40a40 40 0 0 1-40-40z",
  "M80 40h40v40H80z",
  "M40 80h40a40 40 0 0 1-40 40z",
  "M0 120a40 40 0 0 1 40-40v40z",
  "M80 80a40 40 0 0 1 40 40H80z",
];
const DARK = "#15181e";

/** The wallpaper on the screen it is for. Both screens stand in the same room, so the card keeps its size. */
function Screen({ pair, format }: { pair: Pair; format: string }) {
  const phone = format === "phone";
  return (
    <View style={{ width: 160, height: 150, alignItems: "center", justifyContent: "flex-end" }}>
      <View
        style={{
          width: phone ? 80 : 160,
          height: phone ? 148 : 108,
          marginBottom: phone ? -12 : 0,
          borderRadius: phone ? 16 : 8,
          borderWidth: phone ? 4 : 5,
          borderColor: DARK,
          backgroundColor: DARK,
          overflow: "hidden",
        }}
      >
        <Svg
          viewBox={phone ? "20 0 60 120" : "0 0 120 72"}
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
        >
          <Path d="M0 0h120v120H0z" fill={pair.ground} />
          {TILES.map((d, i) => (
            <Path key={d} d={d} fill={i % 3 === 1 ? pair.accent : pair.shape} />
          ))}
          <Circle cx={60} cy={60} r={phone ? 7 : 9} fill={pair.on} />
        </Svg>
        {format === "live" && (
          <View
            style={{
              position: "absolute",
              right: 6,
              bottom: 6,
              padding: 4,
              borderRadius: 999,
              backgroundColor: DARK,
            }}
          >
            <IconPlayerPlay size={12} color="#ffffff" />
          </View>
        )}
      </View>
      {!phone && (
        <>
          <View style={{ width: 24, height: 16, backgroundColor: DARK }} />
          <View style={{ width: 80, height: 6, borderRadius: 3, backgroundColor: DARK }} />
        </>
      )}
    </View>
  );
}

/** A wallpaper picker with colour pairs, a choice of screen and a preview. */
export function WallpaperCard() {
  const t = useTheme();
  const [pairId, setPairId] = React.useState(PAIRS[0]!.id);
  const [formatId, setFormatId] = React.useState(FORMATS[0]!.id);
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0]!;
  const fmt = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]!;
  const recipe = `pattern:mosaic:${pair.id}`;
  const [copied, setCopied] = React.useState<"idle" | "done" | "error">("idle");
  React.useEffect(() => {
    if (copied === "idle") return;
    const timer = setTimeout(() => setCopied("idle"), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = () =>
    Clipboard.setStringAsync(recipe).then(
      (ok) => setCopied(ok ? "done" : "error"),
      () => setCopied("error"),
    );
  return (
    <Card style={{ width: "100%", maxWidth: 560, overflow: "hidden" }}>
      <View
        style={{
          height: 208,
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          paddingHorizontal: 20,
          overflow: "hidden",
          backgroundColor: pair.ground,
        }}
      >
        <Svg
          viewBox="0 0 360 200"
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <Circle cx="54" cy="48" r="36" fill={pair.shape} />
          <Circle cx="54" cy="48" r="16" fill={pair.ground} />
          <Rect x="128" y="24" width="110" height="24" rx="12" fill={pair.shape} />
          <Rect x="164" y="12" width="16" height="48" rx="4" fill={pair.accent} opacity={0.92} />
          <Circle cx="298" cy="54" r="28" fill={pair.accent} opacity={0.22} />
          <Path
            d="M24 146h92a24 24 0 0 0 24-24V96"
            fill="none"
            stroke={pair.shape}
            strokeWidth="18"
            strokeLinecap="round"
          />
          <Circle cx="204" cy="148" r="14" fill={pair.accent} />
        </Svg>
        <View style={{ flexShrink: 1, gap: 4, paddingBottom: 20 }}>
          <View
            style={{
              alignSelf: "flex-start",
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 2,
              borderRadius: 999,
              backgroundColor: "rgba(0,0,0,0.2)",
            }}
          >
            <IconPhoto size={12} color={pair.on} />
            <Text role="small" style={{ color: pair.on }}>
              {fmt.size}
            </Text>
          </View>
          <Text role="heading" style={{ color: pair.on }}>
            Lobby Mosaic
          </Text>
          <Text role="small" style={{ color: pair.on, opacity: 0.85 }}>
            {pair.label}
          </Text>
        </View>
        <Screen pair={pair} format={fmt.id} />
      </View>
      <CardHeader>
        <CardTitle>Brand Wallpaper Kit</CardTitle>
        <CardText>
          Pick a brand colour pair and screen shape, then save a crisp still or loop.
        </CardText>
        <CardAction>
          <Badge variant="outline">8 s seamless loop</Badge>
        </CardAction>
      </CardHeader>
      <CardBody style={{ gap: 16 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Wallpaper colour pair"
            style={{ flexDirection: "row", gap: 4 }}
          >
            {PAIRS.map((p) => (
              <Press
                key={p.id}
                accessibilityRole="radio"
                accessibilityLabel={p.label}
                accessibilityState={{ checked: p.id === pair.id }}
                {...web({ "aria-checked": p.id === pair.id })}
                onPress={() => setPairId(p.id)}
                style={{
                  width: TOUCH,
                  height: TOUCH,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  borderWidth: 2,
                  borderColor: p.id === pair.id ? t.colors.foreground : "transparent",
                }}
              >
                <Svg viewBox="0 0 32 32" width={30} height={30}>
                  <Circle cx="16" cy="16" r="15" fill={p.ground} />
                  <Path d="M26.6 5.4A15 15 0 0 1 5.4 26.6Z" fill={p.accent} />
                  <Circle cx="16" cy="16" r="15" fill="none" stroke={t.colors.edge} />
                </Svg>
              </Press>
            ))}
          </View>
          <SegmentedControl
            size="sm"
            label="Wallpaper format"
            value={formatId}
            onValueChange={setFormatId}
            options={FORMATS.map((f) => ({ value: f.id, label: f.label }))}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: t.radius.field,
            borderWidth: 1,
            borderColor: t.colors.border,
            backgroundColor: t.colors.muted,
          }}
        >
          <Text role="small" ink="mutedForeground" numberOfLines={1} style={{ flex: 1 }}>
            {recipe}
          </Text>
          <Button
            size="sm"
            variant="ghost"
            accessibilityLabel={
              copied === "done"
                ? "Copied"
                : copied === "error"
                  ? "Could not copy"
                  : "Copy the recipe"
            }
            onPress={() => void copy()}
          >
            {copied === "done" ? <IconCheck /> : copied === "error" ? <IconX /> : <IconCopy />}
            Copy
          </Button>
        </View>
      </CardBody>
      <CardFooter>
        <Button
          style={{ flex: 1 }}
          onPress={() =>
            toast.add({
              title: `Saved ${fmt.label} wallpaper`,
              description: `${pair.label} (${fmt.size} ${fmt.tag}) ready.`,
              type: "success",
            })
          }
        >
          <IconDownload />
          {`Download ${fmt.tag}`}
        </Button>
      </CardFooter>
    </Card>
  );
}
