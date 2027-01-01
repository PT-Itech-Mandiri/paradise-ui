// loading-kit.ts: the loading screens of our own apps, shared/loaders/{calm,lively,starts}.ts, as screens for anybody's app: their
// colours are those of the theme, their fonts too, and where our mark and name stood there is a place for a logo and a name.
import { CALM_STARTS } from "../shared/loaders/calm.ts";
import { pathOf } from "../shared/loaders/kit.ts";
import { LIVELY_STARTS } from "../shared/loaders/lively.ts";
import type { ScreenCode } from "../shared/loaders/screens.ts";
import { SPACE_START } from "../shared/loaders/starts.ts";
import { corners, hole } from "../shared/shape.ts";
import { DRAWN } from "../loading/names.ts";
import type { LoadingScreen } from "../loading/screens.ts";

const mix = (a: string, part: number, b = "transparent") =>
  `color-mix(in oklab,${a} ${part}%,${b})`;
const [INK, SOFT, MAIN, GROUND] = [
  "var(--p-foreground)",
  "var(--p-muted-foreground)",
  "var(--p-primary)",
  "var(--p-background)",
] as const;
// Paint on a handwheel, the same in light and dark. The yellow of a theme is for letters and charts, and too dark for this.
const YELLOW = "var(--pd-yellow,#f5c400)";
/** What the colours of our two apps are in a theme. */
const COLOURS: Record<string, string> = {
  ground: GROUND,
  rail: mix(INK, 13, GROUND),
  "rail-soft": mix(INK, 7, GROUND),
  accent: MAIN,
  red: MAIN,
  "red-low": mix(MAIN, 78, "black"),
  fluid: MAIN,
  "fluid-low": mix(MAIN, 78, "black"),
  "fluid-soft": mix(MAIN, 55, GROUND),
  yellow: YELLOW,
  "yellow-low": mix(YELLOW, 82, "black"),
  teal: "var(--success,#1fa3a0)",
  steel: mix(SOFT, 48, GROUND),
  "steel-low": mix(SOFT, 68, GROUND),
  "steel-high": mix(SOFT, 34, GROUND),
  hole: mix(SOFT, 55, "black"),
  ink: INK,
  soft: SOFT,
};
const TEXT = "var(--font-sans,ui-sans-serif,system-ui,sans-serif)";
const HEAD = `var(--font-heading,${TEXT})`;
const LOGO = `<div class="logo">%LOGO%</div>`;
type Edit = readonly [from: string | RegExp, to: string];
/** The nut that is drawn until somebody puts the outline of their own logo there. */
const OUTLINE = pathOf([
  corners(
    ...Array.from({ length: 6 }, (_, i) => {
      const a = ((i - 0.5) / 6) * Math.PI * 2;
      return [Math.cos(a) * 80, Math.sin(a) * 80, 12] as const;
    }),
  ),
  hole(0, 0, 34),
]);
const use = (cls: string, more = "") => `<g class="${cls}"><use href="#pd-outline"${more}/></g>`;
const MARK_SVG = /<svg[^>]*viewBox="0 0 (?:652 582|512 512)"[^>]*>.*?<\/svg>/;
const PLACE = "& .logo{display:grid;place-items:center";
/** For each: which drawing it is, and what has to change before it is anybody's. */
const FROM: Record<
  string,
  { of: ScreenCode | undefined; body: readonly Edit[]; css: readonly Edit[]; more: string }
> = {
  logo: {
    of: SPACE_START,
    body: [
      [MARK_SVG, LOGO],
      ["Paradise Perkasa, ", ""],
    ],
    css: [["& .mark{display:block}", ""]],
    more: `${PLACE};height:48px}`,
  },
  welcome: {
    of: SPACE_START,
    body: [
      [MARK_SVG, `<div class="picture">%PICTURE%</div>${LOGO}`],
      [
        /<span class="sr">.*?<\/span>(<div class="bar".*?<\/div>)/,
        `$1<div class="words"><p class="name">%NAME%</p><p class="text">%LABEL%</p></div>`,
      ],
    ],
    css: [["& .mark{display:block}", ""]],
    more: `${PLACE};height:48px}
& .picture{position:absolute;bottom:100%;left:50%;display:grid;place-items:end center;width:160px;height:160px;margin:0 0 12px -80px}
& .words{position:absolute;top:100%;left:50%;display:grid;gap:6px;width:min(288px,86cqw);padding-top:18px;text-align:center;transform:translateX(-50%)}
& .name{font:700 16px/1.4 ${HEAD}}
& .text{font-size:14px;line-height:21px;color:var(--pm-soft)}`,
  },
  circle: {
    of: CALM_STARTS.find((s) => s.id === "circle"),
    body: [[MARK_SVG, LOGO]],
    css: [],
    more: `${PLACE};height:76px}`,
  },
  count: {
    of: CALM_STARTS.find((s) => s.id === "count"),
    body: [[MARK_SVG, LOGO]],
    css: [["& .mark{", "& .logo{height:40px;"]],
    more: "",
  },
  outline: {
    of: CALM_STARTS.find((s) => s.id === "outline"),
    body: [
      [
        /<svg.*?<\/svg>/,
        `<svg viewBox="-94 -94 188 188" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs><path id="pd-outline" d="%OUTLINE%" pathLength="1" fill-rule="evenodd"/></defs>${use("rail")}${use("idle go", ' stroke-dasharray=".28 .72"')}${use("known to", ' stroke-dasharray="1 1"')}${use("full")}</svg>`,
      ],
      ["Paradise Perkasa<span>One Stop Piping Solution</span>", "%NAME%"],
    ],
    css: [
      [
        /& \.to path:nth-child\(1\)\{.*\n.*\n.*\}/,
        "& .to use{stroke-dashoffset:calc(1 - var(--pm-value))}",
      ],
      ["& .go path{", "& .go use{"],
      ["& .to path{transition", "& .to use{transition"],
      [/& \.name span\{.*\}\n/, ""],
    ],
    more: "",
  },
  steps: {
    of: CALM_STARTS.find((s) => s.id === "drop"),
    body: [[MARK_SVG, LOGO]],
    css: [["& .mark{flex:none;", "& .logo{flex:none;width:76px;height:68px;"]],
    more: `${PLACE}}
& li{right:16px}
& .step{min-width:0}`,
  },
  gauge: {
    of: LIVELY_STARTS.find((s) => s.id === "pressure"),
    body: [
      ["Paradise Perkasa", "%NAME%"],
      [/<svg viewBox="-50 -46 100 92">.*?<\/svg>/, LOGO],
      // A logo may be anything, and a paragraph holds only words.
      [/<p class="read"(.*?)<\/p>/, '<div class="read"$1</div>'],
    ],
    css: [
      ["& .read svg{width:calc(var(--r)*.22);", "& .read .logo{height:calc(var(--r)*.19);"],
      [/& \.read \.mark\{.*\}\n/, ""],
    ],
    more: "",
  },
  bolts: {
    of: LIVELY_STARTS.find((s) => s.id === "bolts"),
    body: [
      ["Paradise Perkasa", "%NAME%"],
      [/<g transform="translate\(0 1\)"><path class="mark".*?<\/g>/, ""],
      [/(<svg.*?<\/svg>)/, `<div class="pic">$1${LOGO}</div>`],
    ],
    css: [
      ["& svg{width:", "& .pic{position:relative;width:"],
      ["& .mark,& .nut{", "& .nut{"],
      ["[data-done] svg{", "[data-done] .pic{"],
    ],
    more: `${PLACE};position:absolute;inset:39%}`,
  },
  fill: {
    of: LIVELY_STARTS.find((s) => s.id === "tank"),
    body: [[/Paradise Perkasa/g, "%NAME%"]],
    css: [["#fff8f6", "var(--p-primary-foreground)"]],
    more: "",
  },
  loop: {
    of: LIVELY_STARTS.find((s) => s.id === "run"),
    body: [
      ["Paradise Perkasa", "%NAME%"],
      [/<g transform="translate\(244 186\)"><path class="mark".*?<\/g>/, ""],
      [/(<svg.*?<\/svg>)/, `<div class="pic">$1${LOGO}</div>`],
    ],
    css: [
      ["& svg{width:", "& .pic{position:relative;width:"],
      [/& \.mark\{.*\}\n/, ""],
    ],
    more: `${PLACE};position:absolute;left:46.2%;top:51.2%;width:9.2%;height:13.8%}`,
  },
};
/** Every change has to find its place: a drawing that was changed in shared/loaders must not slip through with our name in it. */
const edit = (id: string, text: string, edits: readonly Edit[]) =>
  edits.reduce((all, [from, to]) => {
    const now = all.replace(from, to);
    if (now === all) throw new Error(`loading-${id}: found no ${from} in shared/loaders`);
    return now;
  }, text);
/** Names of ours that would meet another one, or a class of Tailwind. */
const RENAME: Record<string, string> = { in: "inside", says: "text" };
const cls = (name: string) => `pd-${RENAME[name] ?? name}`;

function neutral(screen: (typeof DRAWN)[number]): LoadingScreen {
  const id = screen.id.replace("loading-", "");
  const from = FROM[id];
  if (!from?.of) throw new Error(`No drawing for ${screen.id}`);
  const root = `.pm-${from.of.id}`;
  // Its first three rules set our colours, the fourth the page it covers: BASE in loading/screens.ts does that here.
  const [, , , , ...rules] = from.of.css.split("\n");
  let css = edit(id, rules.join("\n").replaceAll(root, "&"), from.css);
  if (from.more) css += `\n${from.more}`;
  const used = Object.keys(COLOURS).filter((c) => css.includes(`var(--pm-${c})`));
  css = css
    .replaceAll(/word-spacing:[^;}]+;?/g, "")
    .replaceAll(
      `Archivo,"Archivo Variable","Plus Jakarta Sans","Plus Jakarta Sans Variable",system-ui,sans-serif`,
      HEAD,
    )
    .replaceAll("--pm-value:0;", "")
    .replaceAll("counter-reset:pm ", "counter-reset:n ")
    .replaceAll("counter(pm)", "counter(n)")
    .replaceAll(/\.([a-z][\w-]*)/g, (_, name: string) => `.${cls(name)}`)
    // What stood for the whole screen is a layer in it, which only shows after a moment.
    .replaceAll(
      /&((?:\[[^\]]*\]|:(?:not|is)\((?:[^()]|\([^)]*\))*\))*)/g,
      (_, when: string) => `.pd-${screen.id}${when} .pd-in`,
    )
    .replaceAll(`pm-${from.of.id}`, `pd-${screen.id}`)
    .replaceAll("pm-flow", `pd-${screen.id}-flow`)
    .replaceAll(/\bpm-in\b(?!-)/g, `pd-${screen.id}-in`)
    .replaceAll("--pm-", "--l-");
  const own = `.pd-${screen.id} .pd-in`;
  const late =
    from.of === SPACE_START ? "" : `\n.pd-${screen.id}[data-done]{transition-delay:.32s,.6s}`;
  css = `${own}{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 ${TEXT};--l-value:calc(var(--p-value,0)/100);${used.map((c) => `--l-${c}:${COLOURS[c]}`).join(";")}}${late}
${css}
${own} .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
${own} .pd-name:empty{display:none}`;
  const body = edit(id, from.of.body, from.body)
    .replaceAll("%LABEL%…", "%LABEL%")
    .replaceAll("%LABEL%", '<span class="@">%LABEL%</span>')
    .replaceAll(
      / class="([^"]+)"/g,
      (_, names: string) =>
        ` class="${names
          .split(" ")
          .map((n) => (n === "@" ? "pd-says" : cls(n)))
          .join(" ")}"`,
    )
    .replace("%OUTLINE%", screen.own === "outline" ? `%OUTLINE%` : "");
  for (const text of [css, body])
    if (/pm-|perkasa|piping/i.test(text))
      throw new Error(
        `${screen.id} still holds ours: ${text.match(/.{40}(pm-|perkasa|piping).{20}/i)?.[0]}`,
      );
  return { ...screen, css, body: `<div class="pd-in pd-loading-in">${body}</div>` };
}
export const NEUTRAL = DRAWN.map(neutral);
export const SHAPE = OUTLINE;
