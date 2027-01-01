import * as React from "react";
import {
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { type Colour, letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

export type DiffPart = { type: "same" | "del" | "add"; value: string };

/** More changes than this, and the two are shown as all taken out and all put in: the search would cost too much. */
const MOST = 2000;

/** The shortest way from `a` to `b` (Myers), after the same start and end are taken off. */
export function diff(a: readonly string[], b: readonly string[], most = MOST): DiffPart[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (
    end < a.length - start &&
    end < b.length - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++;
  const same = (value: string): DiffPart => ({ type: "same", value });
  return [
    ...a.slice(0, start).map(same),
    ...middle(a.slice(start, a.length - end), b.slice(start, b.length - end), most),
    ...a.slice(a.length - end).map(same),
  ];
}
function middle(a: readonly string[], b: readonly string[], most: number): DiffPart[] {
  const n = a.length;
  const m = b.length;
  const all = (): DiffPart[] => [
    ...a.map((value): DiffPart => ({ type: "del", value })),
    ...b.map((value): DiffPart => ({ type: "add", value })),
  ];
  if (!n || !m) return all();
  const max = Math.min(n + m, most);
  const v = new Int32Array(2 * max + 2);
  const trace: Int32Array[] = [];
  /** On diagonal `k`, whether the step came from above (an addition) or from the left. */
  const down = (at: (k: number) => number, k: number, d: number) =>
    k === -d || (k !== d && at(k - 1) < at(k + 1));
  for (let d = 0; d <= max; d++) {
    // What stood before this round, from diagonal -d to d.
    trace.push(v.slice(max - d, max + d + 1));
    for (let k = -d; k <= d; k += 2) {
      const at = (i: number) => v[max + i] ?? 0;
      let x = down(at, k, d) ? at(k + 1) : at(k - 1) + 1;
      while (x < n && x - k < m && a[x] === b[x - k]) x++;
      v[max + k] = x;
      if (x >= n && x - k >= m) return back(a, b, trace, down);
    }
  }
  return all();
}
function back(
  a: readonly string[],
  b: readonly string[],
  trace: Int32Array[],
  down: (at: (k: number) => number, k: number, d: number) => boolean,
): DiffPart[] {
  const out: DiffPart[] = [];
  let x = a.length;
  let y = b.length;
  for (let d = trace.length - 1; d >= 0; d--) {
    const row = trace[d]!;
    const at = (i: number) => row[d + i] ?? 0;
    const k = x - y;
    const add = down(at, k, d);
    const from = d === 0 ? 0 : add ? at(k + 1) : at(k - 1);
    const fromY = d === 0 ? 0 : from - (add ? k + 1 : k - 1);
    while (x > from && y > fromY && a[x - 1] === b[y - 1]) {
      out.push({ type: "same", value: a[--x]! });
      y--;
    }
    if (d === 0) break;
    out.push(add ? { type: "add", value: b[--y]! } : { type: "del", value: a[--x]! });
    x = from;
    y = fromY;
  }
  return out.reverse();
}

const words = (line: string) => line.match(/[\p{L}\p{M}\p{N}_]+|\s+|[^\p{L}\p{M}\p{N}_\s]/gu) ?? [];
export type Span = { text: string; changed: boolean };
/** What of two lines differs, word by word. Null when they have too little in common for marks to help. */
export function wordDiff(before: string, after: string): { before: Span[]; after: Span[] } | null {
  const parts = diff(words(before), words(after), 500);
  const kept = parts.reduce((n, p) => n + (p.type === "same" ? p.value.trim().length : 0), 0);
  const size = Math.max(before.replace(/\s/g, "").length, after.replace(/\s/g, "").length);
  if (!size || kept / size < 0.3) return null;
  const side = (skip: "add" | "del") =>
    parts.reduce<Span[]>((spans, p) => {
      if (p.type === skip) return spans;
      const changed = p.type !== "same";
      const last = spans.at(-1);
      if (last && last.changed === changed) last.text += p.value;
      else spans.push({ text: p.value, changed });
      return spans;
    }, []);
  return { before: side("add"), after: side("del") };
}

type Line = {
  type: "same" | "del" | "add";
  text: string;
  old?: number;
  now?: number;
  spans?: Span[];
};
const split = (text: string) =>
  text ? text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n") : [];
/** The lines of both texts in the order they are read, with their numbers and the words that changed. */
export function diffLines(before: string, after: string): Line[] {
  let old = 0;
  let now = 0;
  const lines = diff(split(before), split(after)).map((p): Line => {
    const line: Line = { type: p.type, text: p.value };
    if (p.type !== "add") line.old = ++old;
    if (p.type !== "del") line.now = ++now;
    return line;
  });
  // In each run of changes the first line taken out belongs to the first put in, and so on.
  for (let i = 0; i < lines.length;) {
    if (lines[i]!.type === "same") {
      i++;
      continue;
    }
    let end = i;
    while (end < lines.length && lines[end]!.type !== "same") end++;
    const run = lines.slice(i, end);
    const added = run.filter((l) => l.type === "add");
    run
      .filter((l) => l.type === "del")
      .forEach((gone, n) => {
        const come = added[n];
        const marks = come && wordDiff(gone.text, come.text);
        if (marks) [gone.spans, come.spans] = [marks.before, marks.after];
      });
    i = end;
  }
  return lines;
}

/** Two lines beside each other: what was, and what is. */
function pairs(lines: readonly Line[]) {
  const rows: [Line | undefined, Line | undefined][] = [];
  let gone: Line[] = [];
  let come: Line[] = [];
  const flush = () => {
    for (let i = 0; i < Math.max(gone.length, come.length); i++) rows.push([gone[i], come[i]]);
    [gone, come] = [[], []];
  };
  for (const l of lines)
    if (l.type === "del") gone.push(l);
    else if (l.type === "add") come.push(l);
    else {
      flush();
      rows.push([l, l]);
    }
  flush();
  return rows;
}

const GROUND: Record<Line["type"], Colour | null> = {
  same: null,
  del: "destructiveSoft",
  add: "successSoft",
};
const MARK = { same: "destructive", del: "destructive", add: "success" } as const;
const SIGN = { same: "", del: "−", add: "+" } as const;
const SAID = { same: "", del: "Removed: ", add: "Added: " } as const;
/** A side by side view is never narrower than this. It scrolls on a phone. */
const SPLIT = 576;

/**
 * How one text became another, in one column or side by side. Lines that did not change are folded away when they are further
 * than `context` from a change.
 */
export function DiffView({
  before,
  after,
  label,
  view,
  defaultView = "unified",
  onViewChange,
  context = 3,
  style,
}: {
  before: string;
  after: string;
  label: string;
  view?: "unified" | "split";
  defaultView?: "unified" | "split";
  onViewChange?: (view: "unified" | "split") => void;
  context?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [how, setHow] = useKept(view, defaultView, onViewChange);
  const [wide, setWide] = React.useState(0);
  const lines = React.useMemo(() => diffLines(before, after), [before, after]);
  const [open, setOpen] = React.useState<{ of: Line[]; at: ReadonlySet<number> }>({
    of: lines,
    at: new Set(),
  });
  if (open.of !== lines) setOpen({ of: lines, at: new Set() });
  const rows: [Line | undefined, Line | undefined][] =
    how === "split" ? pairs(lines) : lines.map((l) => [l, undefined]);
  const near = rows.map(() => false);
  rows.forEach((r, i) => {
    if (!(r[0] && r[0].type !== "same") && !(r[1] && r[1].type !== "same")) return;
    for (let j = Math.max(0, i - context); j <= Math.min(rows.length - 1, i + context); j++)
      near[j] = true;
  });
  const added = lines.filter((l) => l.type === "add").length;
  const removed = lines.filter((l) => l.type === "del").length;
  const text: TextStyle = {
    ...letters(t, { size: t.size.fsSmall, font: "mono", weight: "400", lead: 1.625 }),
    textAlign: "left",
    writingDirection: "ltr",
  };
  const digits = String(Math.max(1, ...lines.map((l) => Math.max(l.old ?? 0, l.now ?? 0)))).length;
  const number = (n: number | undefined) => (
    <Text
      selectable={false}
      style={[
        text,
        web({ userSelect: "none" }),
        {
          width: digits * t.size.fsSmall * 0.62 + 12,
          paddingRight: 6,
          textAlign: "right",
          color: t.colors.mutedForeground,
          fontVariant: ["tabular-nums"],
        },
      ]}
    >
      {n ?? ""}
    </Text>
  );
  const cell = (line: Line | undefined) => {
    if (!line) return <View style={{ flex: 1, backgroundColor: t.colors.muted }} />;
    const ground = GROUND[line.type];
    // A quarter of the colour, behind the words that changed.
    const mark = `${t.colors[MARK[line.type]]}3d`;
    return (
      <View
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: "row",
          backgroundColor: ground ? t.colors[ground] : undefined,
        }}
      >
        <Text
          selectable={false}
          accessible={false}
          aria-hidden
          style={[
            text,
            web({ userSelect: "none" }),
            { width: 16, paddingLeft: 4, fontWeight: "700" },
          ]}
        >
          {SIGN[line.type]}
        </Text>
        <Text selectable style={[text, { flex: 1, minWidth: 0, paddingHorizontal: 6 }]}>
          {Platform.OS === "web" && line.type !== "same" && (
            <Text
              style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 }}
            >
              {SAID[line.type]}
            </Text>
          )}
          {line.spans
            ? line.spans.map((s, i) =>
                s.changed ? (
                  <Text key={i} style={{ backgroundColor: mark }}>
                    {s.text}
                  </Text>
                ) : (
                  s.text
                ),
              )
            : line.text.replaceAll("\t", "  ") || " "}
        </Text>
      </View>
    );
  };
  const said = (line: Line | undefined) =>
    line ? `${SAID[line.type]}line ${line.now ?? line.old}, ${line.text}` : "";
  const row = ([left, right]: (typeof rows)[number], i: number) => (
    <View
      key={i}
      testID={`diff-${left?.type ?? right?.type}`}
      // A phone reads the line as one. A browser reads the words in it.
      {...(Platform.OS !== "web" && {
        accessible: true,
        accessibilityLabel:
          how === "split" && left !== right
            ? [said(left), said(right)].filter(Boolean).join(". ")
            : said(left),
      })}
      style={{ flexDirection: "row" }}
    >
      {how === "split" ? (
        <>
          <View style={{ flex: 1, minWidth: 0, flexDirection: "row" }}>
            {number(left?.old)}
            {cell(left)}
          </View>
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: "row",
              borderLeftWidth: 1,
              borderColor: t.colors.border,
            }}
          >
            {number(right?.now)}
            {cell(right)}
          </View>
        </>
      ) : (
        <>
          {number(left?.old)}
          {number(left?.now)}
          {cell(left)}
        </>
      )}
    </View>
  );
  const body: React.ReactNode[] = [];
  for (let i = 0; i < rows.length; i++) {
    const [left] = rows[i]!;
    // A fold is known by the old number of its first line, which both views have.
    const key = left?.old ?? 0;
    if (added + removed && !near[i] && !open.at.has(key)) {
      let end = i;
      while (end < rows.length && !near[end]) end++;
      // A single line is shorter than the key that would show it.
      if (end - i > 1) {
        body.push(
          <View
            key={`fold-${key}`}
            style={{
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: t.colors.border,
              backgroundColor: t.colors.muted,
            }}
          >
            <Button
              variant="ghost"
              size="sm"
              style={{ borderRadius: 0, minHeight: 44 }}
              onPress={() => setOpen({ of: lines, at: new Set(open.at).add(key) })}
            >
              {`Show ${end - i} unchanged lines`}
            </Button>
          </View>,
        );
        i = end - 1;
        continue;
      }
    }
    // An opened fold stays open to its end.
    if (open.at.has(key) && !near[i]) {
      for (; i < rows.length && !near[i]; i++) body.push(row(rows[i]!, i));
      i--;
      continue;
    }
    body.push(row(rows[i]!, i));
  }
  const table = <View style={{ paddingVertical: 2 }}>{body}</View>;
  return (
    <View
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[
        {
          alignSelf: "stretch",
          minWidth: 0,
          overflow: "hidden",
          borderRadius: t.radius.field,
          borderWidth: 1,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          columnGap: 12,
          rowGap: 4,
          paddingVertical: 4,
          paddingStart: 12,
          paddingEnd: 6,
          borderBottomWidth: 1,
          borderColor: t.colors.border,
        }}
      >
        <Text
          numberOfLines={1}
          style={[
            letters(t, { size: t.size.fsSmall, weight: "600" }),
            { flexGrow: 1, flexShrink: 1, flexBasis: 160, minWidth: 0 },
          ]}
        >
          {label}
        </Text>
        <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
          {added + removed ? `${added} added, ${removed} removed` : "No differences"}
        </Text>
        <SegmentedControl
          size="sm"
          label="Layout"
          value={how}
          onValueChange={setHow}
          options={[
            { value: "unified", label: "Unified" },
            { value: "split", label: "Split" },
          ]}
        />
      </View>
      <View
        role={Platform.OS === "web" ? "region" : undefined}
        accessibilityLabel={label}
        style={{ direction: "ltr" }}
        {...web({ dir: "ltr" })}
      >
        {how === "split" ? (
          <ScrollView horizontal nestedScrollEnabled>
            <View style={{ width: Math.max(SPLIT, wide - 2) }}>{table}</View>
          </ScrollView>
        ) : (
          table
        )}
      </View>
    </View>
  );
}
