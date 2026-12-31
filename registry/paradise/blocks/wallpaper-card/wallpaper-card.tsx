"use client";
import { IconCheck, IconCopy, IconDownload, IconSparkles } from "@tabler/icons-react";
import * as React from "react";
import { cheer, wave } from "@/registry/paradise/lib/pipo-poses";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardAction, CardBody, CardFooter, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { Pipo } from "@/registry/paradise/ui/pipo";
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
  { id: "navyYellow", label: "Navy & Yellow", ground: "#22426F", accent: "#F5C400", shape: "#2E568D", on: "#FFFFFF" },
  { id: "creamRed", label: "Cream & Red", ground: "#F3E9D6", accent: "#D8141C", shape: "#E6D7BC", on: "#15181E" },
  { id: "tealPaper", label: "Teal & Paper", ground: "#1F6F6C", accent: "#FBF6EC", shape: "#288480", on: "#FFFFFF" },
  { id: "inkOrange", label: "Ink & Orange", ground: "#15181E", accent: "#F26A14", shape: "#242A35", on: "#F7F3EA" },
];

const FORMATS = [
  { id: "desktop", label: "Desktop", size: "3440 × 1440", tag: "PNG" },
  { id: "phone", label: "Phone", size: "1080 × 2340", tag: "PNG" },
  { id: "live", label: "Live 8s", size: "1920 × 1080", tag: "MP4" },
] as const;

/** Ready-made Brand site wallpaper picker card with colour pair swatches, format toggle and live preview. */
export function WallpaperCard() {
  const [pairId, setPairId] = React.useState("navyYellow");
  const [formatId, setFormatId] = React.useState<string>("desktop");
  const [copied, setCopied] = React.useState(false);
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0]!;
  const fmt = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]!;
  const spec = `pattern:mosaic:${pair.id}~wave_pipo`;

  return (
    <Card className="overflow-hidden">
      <div
        className="relative flex h-52 items-end justify-between overflow-hidden px-6 pt-5 transition-colors duration-200"
        style={{ background: pair.ground, color: pair.on }}
      >
        {/* Seamless geometric pipe motif behind the mascot */}
        <svg
          aria-hidden
          viewBox="0 0 360 200"
          className="pointer-events-none absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="54" cy="48" r="36" fill={pair.shape} />
          <circle cx="54" cy="48" r="16" fill={pair.ground} />
          <rect x="128" y="24" width="110" height="24" rx="12" fill={pair.shape} />
          <rect x="164" y="12" width="16" height="48" rx="4" fill={pair.accent} opacity={0.92} />
          <circle cx="298" cy="54" r="28" fill={pair.accent} opacity={0.22} />
          <path d="M24 146h92a24 24 0 0 0 24-24V96" fill="none" stroke={pair.shape} strokeWidth="18" strokeLinecap="round" />
          <circle cx="204" cy="148" r="14" fill={pair.accent} />
        </svg>
        <div className="relative z-1 flex flex-col gap-1 pb-5">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 font-mono text-[11px] font-bold backdrop-blur-xs">
            <IconSparkles className="size-3" aria-hidden />
            {fmt.size} · {fmt.tag}
          </span>
          <p className="font-heading text-xl font-extrabold tracking-tight">Lobby Mosaic</p>
          <p className="text-xs opacity-85">{pair.label}</p>
        </div>
        <Pipo
          pose={formatId === "live" ? cheer : wave}
          className="relative z-1 h-40 translate-y-2 drop-shadow-[0_10px_14px_rgba(20,16,40,0.28)]"
        />
      </div>
      <CardHeader className="pb-2">
        <CardTitle>Brand Wallpaper Kit</CardTitle>
        <CardText>Pick a brand colour pair and screen shape, then save a crisp still or loop.</CardText>
        <CardAction>
          <Badge variant="outline">8 s seamless loop</Badge>
        </CardAction>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Wallpaper colour pair" className="flex items-center gap-2">
            {PAIRS.map((p) => {
              const active = p.id === pair.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={p.label}
                  onClick={() => setPairId(p.id)}
                  className="relative flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-edge outline-ring transition-transform hover:scale-105 focus-visible:outline-2 aria-checked:ring-2 aria-checked:ring-foreground aria-checked:ring-offset-2 aria-checked:ring-offset-card"
                  style={{ background: `linear-gradient(135deg, ${p.ground} 52%, ${p.accent} 52%)` }}
                />
              );
            })}
          </div>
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
          <button
            type="button"
            aria-label="Copy wallpaper recipe"
            onClick={() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-(--r-item) px-1.5 py-0.5 font-sans font-semibold text-foreground hover:bg-accent"
          >
            {copied ? <IconCheck className="size-3.5" /> : <IconCopy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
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
