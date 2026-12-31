// icons.mts: writes registry/paradise/lib/icons.tsx, the few Tabler icons the parts and their examples draw (MIT). Reads them from the
// version the web parts use, so both show the same drawing.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const NAMES =
  "alert-circle alert-triangle arrow-left arrow-right bell box check chevron-down chevron-right chevrons-right circle-check copy download file folder home inbox info-circle layout-grid list loader-2 lock lock-open message minus pencil plus printer search selector send settings ship trash truck user x xbox-x".split(
    " ",
  );
const range = (
  JSON.parse(readFileSync(join(ROOT, "../package.json"), "utf8")) as {
    dependencies: Record<string, string>;
  }
).dependencies["@tabler/icons-react"];
const version = (range ?? "").replace(/^\D+/, "");
const icon = (name: string) =>
  `Icon${name.replaceAll(/(?:^|-)(\w)/g, (_, c: string) => c.toUpperCase())}`;
const found = await Promise.all(
  NAMES.map(async (name) => {
    const r = await fetch(`https://unpkg.com/@tabler/icons@${version}/icons/outline/${name}.svg`);
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    const paths = [...(await r.text()).matchAll(/<path d="([^"]+)"\s*\/>/g)].map((m) => m[1]);
    if (!paths.length) throw new Error(`${name} has no path`);
    return `export const ${icon(name)} = drawn(${JSON.stringify(paths.join(""))});`;
  }),
);
writeFileSync(
  join(ROOT, "registry/paradise/lib/icons.tsx"),
  `/** The Tabler icons the parts and their examples need, version ${version}, MIT License. Yours may come from any set that takes \`color\` and \`size\`. */
import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";

export type IconProps = { color?: ColorValue; size?: number; strokeWidth?: number };
const drawn = (d: string) =>
  function Icon({ color = "black", size = 24, strokeWidth = 2 }: IconProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        // What it means is said by the words beside it, or by the label of the button.
        accessible={false}
        aria-hidden
      >
        <Path d={d} />
      </Svg>
    );
  };
${found.join("\n")}
`,
);
