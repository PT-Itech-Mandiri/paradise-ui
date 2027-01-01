// icons.mts: writes registry/paradise/lib/icons.tsx, the few Tabler icons the parts and their examples draw (MIT). Reads them from the
// version the web parts use, so both show the same drawing.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const NAMES =
  "alert-circle alert-triangle align-center align-left align-right anchor arrow-back-up arrow-down arrow-down-right arrow-left arrow-right arrow-up arrow-up-right arrows-horizontal arrows-sort bell bold books box building-warehouse calendar camera certificate chart-bar check checks chevron-down chevron-left chevron-right chevron-up chevrons-right circle circle-check circle-dashed circle-dot clock cloud-upload columns-3 copy cube device-desktop device-floppy dots dots-vertical download external-link eye eye-off file file-invoice file-spreadsheet file-text file-type-pdf file-zip filter flag folder folder-open git-compare grip-vertical heart home inbox info-circle italic layout-grid layout-sidebar link list loader-2 lock lock-open logout mail map-2 maximize menu-2 message message-2 message-circle minimize minus mood-smile moon music notes package palette paperclip pencil phone photo pin player-pause player-play plus printer refresh ruler-2 ruler-measure search selector send send-2 settings ship shopping-cart star sun text-wrap trash truck truck-delivery underline upload user user-plus users volume volume-off x xbox-x zoom-in zoom-out".split(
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
