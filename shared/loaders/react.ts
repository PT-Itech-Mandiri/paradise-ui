import type { ScreenCode } from "./screens";
import type { Spinner } from "./kit";
type Built = { root: string; css: string; body: string; box: readonly number[] };
/** Our own markup as JSX: the few attributes it uses, their React names, and styles as objects. */
export const jsx = (html: string) =>
  html
    .replace(/<path([^>]*?)><\/path>/g, "<path$1/>")
    .replace(/ class="/g, ' className="')
    .replace(/ ([a-z]+)-([a-z]+)="/g, (all, a: string, b: string) =>
      a === "aria" || a === "data" ? all : ` ${a}${b[0]!.toUpperCase()}${b.slice(1)}="`,
    );
/** One element to a line, so the file can be read and compared. */
const lines = (html: string, pad: string) => html.replace(/></g, `>\n${pad}<`);
const HIDDEN = `const hidden: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};`;
const safe = (css: string) => css.replace(/`|\$\{/g, "");
export function react(s: Spinner, name: string, { root, css, body, box }: Built) {
  const wide = box[2]! / box[3]!;
  const value = !!s.value;
  return `import type { CSSProperties } from "react";

const css = \`
${safe(css)}
\`;
${HIDDEN}

export type ${name}Props = {
  /** ${wide > 1 ? "Width" : "Width and height"}, in pixels or any CSS length. */
  size?: number | string;
  /** One colour for all of it, or "brand" for the Paradise colours. Without it, the colour of the text. */
  colour?: string;
  /** 1 is normal, 2 twice as fast. */
  speed?: number;
  /** Read out by a screen reader. */
  label?: string;${
    value
      ? `
  /** How far it is, 0 to 1. Leave it out while that is not known. */
  value?: number;`
      : ""
  }
  className?: string;
  style?: CSSProperties;
};

/** ${s.about}. */
export function ${name}({
  size = ${wide > 1 ? 160 : 48},
  colour,
  speed = 1,
  label = "Loading",${value ? "\n  value," : ""}
  className,
  style,
}: ${name}Props) {
  const brand = { "--pm-1": "${s.colours[0]}", "--pm-2": "${s.colours[1]}", "--pm-3": "${s.colours[2]}" };
${value ? "  const known = value === undefined ? undefined : Math.min(1, Math.max(0, value));\n" : ""}  return (
    <span
      ${
        value
          ? `role={known === undefined ? "status" : "progressbar"}
      aria-label={known === undefined ? undefined : label}
      aria-valuemin={known === undefined ? undefined : 0}
      aria-valuemax={known === undefined ? undefined : 100}
      aria-valuenow={known === undefined ? undefined : Math.round(known * 100)}`
          : 'role="status"'
      }
      className={className}
      style={{ display: "inline-block", position: "relative", lineHeight: 0, ...style }}
    >
      <style>{css}</style>
      <svg
        className="${root}"
        viewBox="${box.join(" ")}"
        fill="var(--pm-1,currentColor)"
        aria-hidden="true"${value ? "\n        data-value={known}" : ""}
        style={
          {
            width: size,
            ${wide > 1 ? `aspectRatio: "${box[2]} / ${box[3]}"` : "height: size"},
            color: colour === "brand" ? undefined : colour,
            "--pm-speed": speed,${value ? '\n            "--pm-value": known,' : ""}
            ...(colour === "brand" ? brand : {}),
          } as CSSProperties
        }
      >
        ${lines(jsx(body), "        ")}
      </svg>
      <span style={hidden}>{label}</span>
    </span>
  );
}
`;
}
export function reactScreen(s: ScreenCode, name: string) {
  const { css, steps } = s;
  const body = lines(jsx(s.body), "      ")
    .replaceAll("%LABEL%", "{label}")
    .replace(/%STEP(\d)%/g, (_, i: string) => `{steps[${+i - 1}]}`);
  return `import type { CSSProperties } from "react";

const css = \`
${safe(css)}
\`;

export type ${name}Props = {
  /** What is being waited for. */
  label?: string;${
    steps
      ? `
  /** What is done on the way, in this order. */
  steps?: readonly [${steps.map(() => "string").join(", ")}];`
      : ""
  }
  /** How far it is, 0 to 1. Leave it out while that is not known. */
  value?: number;
  /** Set it when the app is ready: the screen finishes, fades out and lets clicks through. */
  done?: boolean;
  theme?: "light" | "dark" | "system";
  /** 1 is normal, 2 twice as fast. */
  speed?: number;
  className?: string;
  /** For a part of the page instead of all of it: { position: "absolute" } in a parent that is relative. */
  style?: CSSProperties;
};

/** ${s.about}. */
export function ${name}({
  label = "${s.label ?? "Loading"}",${
    steps
      ? `
  steps = [${steps.map((t) => `"${t}"`).join(", ")}],`
      : ""
  }
  value,
  done = false,
  theme = "system",
  speed = 1,
  className = "",
  style,
}: ${name}Props) {
  const known = value === undefined ? undefined : Math.min(1, Math.max(0, value));
  return (
    <div
      className={\`pm-${s.id} \${className}\`}
      role="status"
      aria-hidden={done || undefined}
      data-value={known}
      data-done={done || undefined}
      data-theme={theme === "system" ? undefined : theme}
      style={{ "--pm-speed": speed, "--pm-value": known, ...style } as CSSProperties}
    >
      <style>{css}</style>
      ${body}
    </div>
  );
}
`;
}
