/** A curve of CSS as a line: time goes to the right, the way goes up. */
export function curve(css: string): string {
  const of = (text: string) =>
    text
      .slice(text.indexOf("(") + 1, -1)
      .split(",")
      .map(Number);
  const y = (v: number) => Math.round((100 - v * 100) * 10) / 10;
  if (css.startsWith("cubic-bezier")) {
    const [a = 0, b = 0, c = 1, d = 1] = of(css);
    return `M0 100C${a * 100} ${y(b)} ${c * 100} ${y(d)} 100 0`;
  }
  const list = of(css);
  return `M${list.map((v, i) => `${Math.round((i / (list.length - 1)) * 1000) / 10} ${y(v)}`).join("L")}`;
}
