"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconPhoto,
  IconPlayerPlayFilled,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useWork } from "@/registry/paradise/hooks/use-work";
import { Turn } from "@/registry/paradise/lib/motion";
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
import { toast } from "@/registry/paradise/ui/toast";

type Pair = {
  id: string;
  label: string;
  ground: string;
  accent: string;
  shape: string;
  on: string;
};

const PAIRS: Pair[] = [
  {
    id: "navyYellow",
    label: "Navy & Yellow",
    ground: "#22426F",
    accent: "#F5C400",
    shape: "#2E568D",
    on: "#FFFFFF",
  },
  {
    id: "creamRed",
    label: "Cream & Red",
    ground: "#F3E9D6",
    accent: "#D8141C",
    shape: "#E6D7BC",
    on: "#15181E",
  },
  {
    id: "tealPaper",
    label: "Teal & Paper",
    ground: "#1F6F6C",
    accent: "#FBF6EC",
    shape: "#288480",
    on: "#FFFFFF",
  },
  {
    id: "inkOrange",
    label: "Ink & Orange",
    ground: "#15181E",
    accent: "#F26A14",
    shape: "#242A35",
    on: "#F7F3EA",
  },
];

const FORMATS = [
  { id: "desktop", label: "Desktop", size: "3440 × 1440", tag: "PNG" },
  { id: "phone", label: "Phone", size: "1080 × 2340", tag: "PNG" },
  { id: "live", label: "Live 8s", size: "1920 × 1080", tag: "MP4" },
] as const;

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
/** The wallpaper on the screen it is for. Both screens stand in the same room, so the card keeps its size. */
function Screen({ pair, format }: { pair: Pair; format: (typeof FORMATS)[number]["id"] }) {
  const phone = format === "phone";
  return (
    <Turn
      on={phone}
      way="fade"
      className="relative z-1 flex h-40 w-44 shrink-0 items-end justify-center self-end max-[26rem]:w-28"
    >
      <span className="flex w-full flex-col items-center">
        <span
          className={cn(
            "relative block overflow-hidden border-[#15181e] bg-[#15181e]",
            phone
              ? "-mb-3 h-39 w-20 rounded-2xl border-4"
              : "h-27 w-full rounded-lg border-5 max-[26rem]:h-18",
          )}
        >
          <svg
            aria-hidden
            viewBox={phone ? "20 0 60 120" : "0 0 120 72"}
            preserveAspectRatio="xMidYMid slice"
            className="size-full"
          >
            <path d="M0 0h120v120H0z" fill={pair.ground} />
            {TILES.map((d, i) => (
              <path key={d} d={d} fill={i % 3 === 1 ? pair.accent : pair.shape} />
            ))}
            <circle cx={60} cy={60} r={phone ? 7 : 9} fill={pair.on} />
          </svg>
          {format === "live" && (
            <IconPlayerPlayFilled
              aria-hidden
              className="absolute right-1.5 bottom-1.5 size-5 rounded-full bg-[#15181e] p-1 text-white"
            />
          )}
        </span>
        {!phone && (
          <>
            <span className="h-4 w-6 bg-[#15181e]" />
            <span className="h-1.5 w-20 rounded-t-sm bg-[#15181e]" />
          </>
        )}
      </span>
    </Turn>
  );
}

/** Ready-made Brand site wallpaper picker card with colour pair swatches, format toggle and live preview. */
export function WallpaperCard() {
  const [pairId, setPairId] = React.useState("navyYellow");
  const [formatId, setFormatId] = React.useState<string>("desktop");
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0]!;
  const fmt = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]!;
  const spec = `pattern:mosaic:${pair.id}`;
  const copy = useWork(() => navigator.clipboard.writeText(spec));

  return (
    <Card className="overflow-hidden">
      <div
        className="relative flex h-52 items-end justify-between overflow-hidden px-6 pt-5 transition-colors duration-(--m-box)"
        style={{ background: pair.ground, color: pair.on }}
      >
        {/* Seamless geometric pipe motif behind the screen */}
        <svg
          aria-hidden
          viewBox="0 0 360 200"
          className="pointer-events-none absolute inset-0 size-full [&>circle]:transition-[fill,stroke] [&>circle]:duration-(--m-box) [&>path]:transition-[fill,stroke] [&>path]:duration-(--m-box) [&>rect]:transition-[fill,stroke] [&>rect]:duration-(--m-box)"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="54" cy="48" r="36" fill={pair.shape} />
          <circle cx="54" cy="48" r="16" fill={pair.ground} />
          <rect x="128" y="24" width="110" height="24" rx="12" fill={pair.shape} />
          <rect x="164" y="12" width="16" height="48" rx="4" fill={pair.accent} opacity={0.92} />
          <circle cx="298" cy="54" r="28" fill={pair.accent} opacity={0.22} />
          <path
            d="M24 146h92a24 24 0 0 0 24-24V96"
            fill="none"
            stroke={pair.shape}
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="204" cy="148" r="14" fill={pair.accent} />
        </svg>
        <div className="relative z-1 flex flex-col gap-1 pb-5">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 font-mono text-[11px] font-bold whitespace-nowrap">
            <IconPhoto className="size-3" aria-hidden />
            {fmt.size}
            <span className="max-[26rem]:hidden">· {fmt.tag}</span>
          </span>
          <p className="font-heading text-xl font-extrabold tracking-tight">Lobby Mosaic</p>
          <Turn on={pair.id} way="fade" className="text-xs opacity-85">
            {pair.label}
          </Turn>
        </div>
        <Screen pair={pair} format={fmt.id} />
      </div>
      <CardHeader className="pb-2">
        <CardTitle>Brand Wallpaper Kit</CardTitle>
        <CardText>
          Pick a brand colour pair and screen shape, then save a crisp still or loop.
        </CardText>
        <CardAction>
          <Badge variant="outline">8 s seamless loop</Badge>
        </CardAction>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <RadioGroup
            aria-label="Wallpaper colour pair"
            value={pair.id}
            onValueChange={(v) => setPairId(v as string)}
            className="flex items-center gap-2"
          >
            {PAIRS.map((p) => (
              <Radio.Root
                key={p.id}
                value={p.id}
                aria-label={p.label}
                className="relative flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-edge outline-ring transition-[scale,box-shadow] duration-(--m-fast) focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-90 aria-checked:ring-2 aria-checked:ring-foreground aria-checked:ring-offset-2 aria-checked:ring-offset-card"
                style={{ background: `linear-gradient(135deg, ${p.ground} 52%, ${p.accent} 52%)` }}
              />
            ))}
          </RadioGroup>
          <SegmentedControl
            size="sm"
            label="Wallpaper format"
            value={formatId}
            onValueChange={setFormatId}
            options={FORMATS.map((f) => ({ value: f.id, label: f.label }))}
          />
        </div>
        <div className="flex items-center justify-between gap-2 rounded-(--r-field) border border-border bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
          <span className="truncate">{spec}</span>
          <Button
            size="sm"
            variant="ghost"
            aria-label={copy.state === "done" ? "Copied" : "Copy the recipe"}
            onClick={() => void copy.run()}
            className="-my-1 -mr-1.5 font-sans"
          >
            <Turn on={copy.state} way="pop" className="flex">
              {copy.state === "done" ? (
                <IconCheck aria-hidden />
              ) : copy.state === "error" ? (
                <IconX aria-label="Could not copy" />
              ) : (
                <IconCopy aria-hidden />
              )}
            </Turn>
            Copy
          </Button>
        </div>
      </CardBody>
      <CardFooter className="flex gap-2">
        <Button
          className="flex-1"
          onClick={() =>
            toast.add({
              title: `Saved ${fmt.label} wallpaper`,
              description: `${pair.label} (${fmt.size} ${fmt.tag}) ready.`,
              type: "success",
            })
          }
        >
          <IconDownload />
          Download {fmt.tag}
        </Button>
      </CardFooter>
    </Card>
  );
}
