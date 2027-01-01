/** A canvas context that writes SVG, so the drawings that paint the screen also come out as vectors. */
type M = [number, number, number, number, number, number];
const mul = (a: M, b: M): M => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];
const n = (v: number) => String(+v.toFixed(3));
class Grad {
  stops: [number, string][] = [];
  readonly kind: string;
  readonly at: string;
  constructor(kind: string, at: string) {
    this.kind = kind;
    this.at = at;
  }
  addColorStop(o: number, s: string) {
    this.stops.push([o, s]);
  }
}
const paint = (s: string): [string, number] => {
  const m = /^rgba\(([^)]+)\)$/.exec(s);
  if (!m) return [s, 1];
  const [r, g, b, a] = m[1]!.split(",").map(Number);
  return [`rgb(${r},${g},${b})`, a!];
};
type State = {
  m: M;
  fillStyle: any;
  strokeStyle: any;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  globalAlpha: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  letterSpacing: string;
  dash: number[];
  dashOff: number;
  open: number;
};
let serial = 0;
export class SvgCtx {
  out: string[] = [];
  defs: string[] = [];
  d = "";
  stack: State[] = [];
  id = `s${++serial}_`;
  k = 0;
  s: State = {
    m: [1, 0, 0, 1, 0, 0],
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    globalAlpha: 1,
    font: "10px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    letterSpacing: "0px",
    dash: [],
    dashOff: 0,
    open: 0,
  };
  /** Where the pen is, as a real context tells it. */
  getTransform() {
    const [a, b, c, d, e, f] = this.s.m;
    return { a, b, c, d, e, f } as DOMMatrix;
  }
  // As the setters of a real context: read and written through the state.
  get fillStyle() {
    return this.s.fillStyle;
  }
  set fillStyle(v) {
    this.s.fillStyle = v;
  }
  get strokeStyle() {
    return this.s.strokeStyle;
  }
  set strokeStyle(v) {
    this.s.strokeStyle = v;
  }
  get lineWidth() {
    return this.s.lineWidth;
  }
  set lineWidth(v) {
    this.s.lineWidth = v;
  }
  get lineCap() {
    return this.s.lineCap;
  }
  set lineCap(v) {
    this.s.lineCap = v;
  }
  get lineJoin() {
    return this.s.lineJoin;
  }
  set lineJoin(v) {
    this.s.lineJoin = v;
  }
  get globalAlpha() {
    return this.s.globalAlpha;
  }
  set globalAlpha(v) {
    this.s.globalAlpha = v;
  }
  get font() {
    return this.s.font;
  }
  set font(v) {
    this.s.font = v;
  }
  get textAlign() {
    return this.s.textAlign;
  }
  set textAlign(v) {
    this.s.textAlign = v;
  }
  get textBaseline() {
    return this.s.textBaseline;
  }
  set textBaseline(v) {
    this.s.textBaseline = v;
  }
  get letterSpacing() {
    return this.s.letterSpacing;
  }
  set letterSpacing(v) {
    this.s.letterSpacing = v;
  }
  get lineDashOffset() {
    return this.s.dashOff;
  }
  set lineDashOffset(v) {
    this.s.dashOff = v;
  }
  setLineDash(d: number[]) {
    this.s.dash = d;
  }
  save() {
    this.stack.push({ ...this.s });
    this.s = { ...this.s, open: 0 };
  }
  restore() {
    for (let i = 0; i < this.s.open; i++) this.out.push("</g>");
    const p = this.stack.pop();
    if (p) this.s = p;
  }
  translate(x: number, y: number) {
    this.s.m = mul(this.s.m, [1, 0, 0, 1, x, y]);
  }
  scale(x: number, y: number) {
    this.s.m = mul(this.s.m, [x, 0, 0, y, 0, 0]);
  }
  rotate(a: number) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    this.s.m = mul(this.s.m, [c, s, -s, c, 0, 0]);
  }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) {
    this.s.m = mul(this.s.m, [a, b, c, d, e, f]);
  }
  /** Path data as it is, for drawings that were written down (ops.ts). */
  addPath(d: string) {
    this.d += d;
  }
  beginPath() {
    this.d = "";
  }
  closePath() {
    this.d += "Z";
  }
  moveTo(x: number, y: number) {
    this.d += `M${n(x)} ${n(y)}`;
  }
  lineTo(x: number, y: number) {
    this.d += `${this.d ? "L" : "M"}${n(x)} ${n(y)}`;
  }
  quadraticCurveTo(a: number, b: number, x: number, y: number) {
    this.d += `Q${n(a)} ${n(b)} ${n(x)} ${n(y)}`;
  }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) {
    this.d += `C${n(a)} ${n(b)} ${n(c)} ${n(d)} ${n(x)} ${n(y)}`;
  }
  rect(x: number, y: number, w: number, h: number) {
    this.d += `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  }
  roundRect(x: number, y: number, w: number, h: number, r: number | number[] = 0) {
    let [a, b, c, d] =
      typeof r === "number"
        ? [r, r, r, r]
        : r.length === 4
          ? (r as [number, number, number, number])
          : [r[0]!, r[0]!, r[0]!, r[0]!];
    const k = Math.min(
      1,
      w / Math.max(1e-6, a + b),
      w / Math.max(1e-6, c + d),
      h / Math.max(1e-6, a + d),
      h / Math.max(1e-6, b + c),
    );
    a *= k;
    b *= k;
    c *= k;
    d *= k;
    this.d += `M${n(x + a)} ${n(y)}H${n(x + w - b)}A${n(b)} ${n(b)} 0 0 1 ${n(x + w)} ${n(y + b)}V${n(y + h - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x + w - c)} ${n(y + h)}H${n(x + d)}A${n(d)} ${n(d)} 0 0 1 ${n(x)} ${n(y + h - d)}V${n(y + a)}A${n(a)} ${n(a)} 0 0 1 ${n(x + a)} ${n(y)}Z`;
  }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw = false) {
    this.ellipse(x, y, r, r, 0, a0, a1, ccw);
  }
  ellipse(
    x: number,
    y: number,
    rx: number,
    ry: number,
    rot: number,
    a0: number,
    a1: number,
    ccw = false,
  ) {
    const T = Math.PI * 2;
    let da = a1 - a0;
    if (!ccw && da < 0) da = ((da % T) + T) % T;
    if (ccw && da > 0) da = Math.abs(da % T) < 1e-9 ? -T : -(((-da % T) + T) % T);
    da = Math.max(-T, Math.min(T, da));
    const P = (a: number) => {
      const [px, py] = [rx * Math.cos(a), ry * Math.sin(a)];
      return `${n(x + px * Math.cos(rot) - py * Math.sin(rot))} ${n(y + px * Math.sin(rot) + py * Math.cos(rot))}`;
    };
    const steps = Math.max(1, Math.ceil(Math.abs(da) / 3));
    this.d += `${this.d && !this.d.endsWith("Z") ? "L" : "M"}${P(a0)}`;
    for (let i = 1; i <= steps; i++)
      this.d += `A${n(rx)} ${n(ry)} ${n((rot * 180) / Math.PI)} 0 ${da > 0 ? 1 : 0} ${P(a0 + (da * i) / steps)}`;
    if (Math.abs(Math.abs(da) - T) < 1e-6) this.d += "Z";
  }
  createLinearGradient(a: number, b: number, c: number, d: number) {
    return new Grad("linearGradient", `x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}"`);
  }
  createRadialGradient(a: number, b: number, r0: number, c: number, d: number, r: number) {
    return new Grad(
      "radialGradient",
      `cx="${n(c)}" cy="${n(d)}" r="${n(r)}" fx="${n(a)}" fy="${n(b)}" fr="${n(r0)}"`,
    );
  }
  private style(s: any, what: string) {
    if (s instanceof Grad) {
      const id = `${this.id}g${this.k++}`;
      this.defs.push(
        `<${s.kind} id="${id}" gradientUnits="userSpaceOnUse" ${s.at}>${s.stops
          .map(([o, c]) => {
            const [p, a] = paint(c);
            return `<stop offset="${n(o)}" stop-color="${p}"${a < 1 ? ` stop-opacity="${n(a)}"` : ""}/>`;
          })
          .join("")}</${s.kind}>`,
      );
      return ` ${what}="url(#${id})"${this.s.globalAlpha < 1 ? ` ${what}-opacity="${n(this.s.globalAlpha)}"` : ""}`;
    }
    const [p, a] = paint(s);
    const o = a * this.s.globalAlpha;
    return ` ${what}="${p}"${o < 1 ? ` ${what}-opacity="${n(o)}"` : ""}`;
  }
  private tf() {
    const m = this.s.m;
    return m.every((v, i) => Math.abs(v - [1, 0, 0, 1, 0, 0][i]!) < 1e-9)
      ? ""
      : ` transform="matrix(${m.map((v) => +v.toFixed(5)).join(" ")})"`;
  }
  private pen() {
    const s = this.s;
    return `${this.style(s.strokeStyle, "stroke")} stroke-width="${n(s.lineWidth)}"${s.lineCap !== "butt" ? ` stroke-linecap="${s.lineCap}"` : ""}${s.lineJoin !== "miter" ? ` stroke-linejoin="${s.lineJoin}"` : ""}${s.dash.length ? ` stroke-dasharray="${s.dash.map(n).join(" ")}" stroke-dashoffset="${n(s.dashOff)}"` : ""}`;
  }
  fill(rule?: string) {
    if (this.d)
      this.out.push(
        `<path d="${this.d}"${this.style(this.s.fillStyle, "fill")}${rule === "evenodd" ? ' fill-rule="evenodd"' : ""}${this.tf()}/>`,
      );
  }
  stroke() {
    if (this.d) this.out.push(`<path d="${this.d}" fill="none"${this.pen()}${this.tf()}/>`);
  }
  clip(rule?: string) {
    const id = `${this.id}c${this.k++}`;
    this.defs.push(
      `<clipPath id="${id}"><path d="${this.d || "M0 0"}"${rule === "evenodd" ? ' clip-rule="evenodd"' : ""}${this.tf()}/></clipPath>`,
    );
    this.out.push(`<g clip-path="url(#${id})">`);
    this.s.open++;
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const d = this.d;
    this.d = "";
    this.rect(x, y, w, h);
    this.fill();
    this.d = d;
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    const d = this.d;
    this.d = "";
    this.rect(x, y, w, h);
    this.stroke();
    this.d = d;
  }
  private text(t: string, x: number, y: number, look: string) {
    const f = /^(?:(\d+|bold)\s+)?([\d.]+)px\s+(.+)$/.exec(this.s.font)!;
    const anchor = { center: "middle", right: "end" }[this.s.textAlign as string] ?? "start";
    this.out.push(
      `<text x="${n(x)}" y="${n(y)}" font-family='${f[3]}' font-size="${f[2]}" font-weight="${f[1] ?? 400}" text-anchor="${anchor}"${this.s.textBaseline === "middle" ? ' dominant-baseline="central"' : ""}${this.s.letterSpacing !== "0px" ? ` letter-spacing="${this.s.letterSpacing}"` : ""}${look}${this.tf()}>${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`,
    );
  }
  measureText(t: string) {
    const f = /([\d.]+)px/.exec(this.s.font);
    return { width: [...t].length * (f ? +f[1]! : 16) * 0.62 };
  }
  fillText(t: string, x: number, y: number) {
    this.text(t, x, y, this.style(this.s.fillStyle, "fill"));
  }
  strokeText(t: string, x: number, y: number) {
    this.text(t, x, y, ` fill="none"${this.pen()}`);
  }
  /** What `draw` paints with an even white line round it, `r` wide in the units it is called in. */
  halo(r: number, draw: () => void) {
    const size = (m: readonly number[]) => Math.sqrt(Math.abs(m[0]! * m[3]! - m[1]! * m[2]!)) || 1;
    const line = 2 * r * size(this.s.m);
    const from = this.out.length;
    draw();
    const all = this.out.splice(from);
    let deep = 0;
    // What is clipped lies inside the shape that clips it, so the shapes outside of any clip are the outline.
    const outer = all.filter((e) => {
      if (e.startsWith("<g")) deep++;
      else if (e === "</g>") deep--;
      else return !deep;
      return false;
    });
    for (const e of outer) {
      const m = / transform="matrix\(([^)]+)\)"/.exec(e);
      const k = m ? size(m[1]!.split(" ").map(Number)) : 1;
      const own = / fill="none"/.test(e) ? +(/ stroke-width="([\d.]+)"/.exec(e)?.[1] ?? 0) : 0;
      this.out.push(
        e
          .replace(
            / (fill|stroke)(-opacity|-width|-linecap|-linejoin|-dasharray|-dashoffset)?="[^"]*"/g,
            "",
          )
          .replace(
            /^<(path|text)/,
            `<$1 fill="${own ? "none" : "#ffffff"}" stroke="#ffffff" stroke-width="${n(own + line / k)}" stroke-linejoin="round" stroke-linecap="round"`,
          ),
      );
    }
    this.out.push(...all);
  }
  svg(x: number, y: number, w: number, h: number) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}">${this.defs.length ? `<defs>${this.defs.join("")}</defs>` : ""}${this.out.join("")}</svg>`;
  }
}
/** Draws `body` on an SVG context and gives the file. */
export function toSvg(
  w: number,
  h: number,
  body: (c: CanvasRenderingContext2D) => void,
  x = 0,
  y = 0,
) {
  const c = new SvgCtx();
  body(c as unknown as CanvasRenderingContext2D);
  return c.svg(x, y, w, h);
}
