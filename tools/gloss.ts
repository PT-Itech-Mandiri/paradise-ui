/**
 * No gloss in Paradise UI. Depth comes from a darker side, a shadow and a recess, never from white light on a cap. This
 * finds white layers in the source of a part or a theme: see-through white, white in a gradient or a shadow, and an edge
 * that is mixed with more than a tenth of white. Plain white as the colour of a word, a mask or a sheet of paper is fine.
 */
const WHITE = String.raw`(?:(?<![a-zA-Z-])white(?![a-zA-Z-])|#fff(?:fff)?\b|rgba?\(\s*255[\s,_]+255[\s,_]+255|(?:hsla?|oklch)\(\s*(?:0[\s,]+0%[\s,]+100%|1(?:00%)?\s))`;
const RULES: [RegExp, string][] = [
  [
    /\b(?:bg|border|ring|shadow|fill|stroke|outline)-white\/(?:\d+|\[[^\]]+\])/g,
    "see-through white",
  ],
  [/\b(?:from|via|to)-white\b[^\s"'`]*/g, "a white gradient"],
  [
    new RegExp(String.raw`gradient\((?:[^"'\`;]*?[\s,(_])?${WHITE}[^"'\`;]*`, "g"),
    "white in a gradient",
  ],
  [
    new RegExp(
      String.raw`shadow(?:-\[|\s*:|"\s*:)[^\]"'\`;]*?${WHITE}(?![^,]*\))[^\]"'\`;]{0,20}`,
      "g",
    ),
    "a white shadow",
  ],
  [/(?<![a-z])rgba?\(\s*255[\s,_]+255[\s,_]+255\s*[/,]\s*[\d.]+%?\s*\)/g, "see-through white"],
  [
    new RegExp(
      String.raw`(?:fill|stroke)=(?:"|\{")${WHITE}"?\}?[^>]*\b(?:opacity|fillOpacity|strokeOpacity)=`,
      "g",
    ),
    "see-through white in a drawing",
  ],
  [/(?<![a-z])(?:gloss|gleam|sheen|shine|glare|specular)(?![a-z])/gi, "a name for light on a cap"],
];
/** An edge may be a tenth lighter than what it belongs to. */
const MIX =
  /color-mix\(\s*in[\s_]+\w+\s*,\s*(?:[^,()]|\([^()]*\))+?[\s_]+([\d.]+)%\s*,\s*(?:(?<![a-zA-Z-])white(?![a-zA-Z-])|#fff(?:fff)?)\s*\)/g;
const MIX_FIRST =
  /color-mix\(\s*in[\s_]+\w+\s*,\s*(?:(?<![a-zA-Z-])white(?![a-zA-Z-])|#fff(?:fff)?)(?:[\s_]+([\d.]+)%)?\s*,/g;
export function gloss(source: string): string[] {
  // What a comment says is not drawn.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
  const found = RULES.flatMap(([find, why]) =>
    [...code.matchAll(find)].map((m) => `${why}: ${m[0].slice(0, 90)}`),
  );
  for (const m of code.matchAll(MIX))
    if (Number(m[1]) < 90) found.push(`more than a tenth of white: ${m[0].slice(0, 90)}`);
  for (const m of code.matchAll(MIX_FIRST))
    if (!m[1] || Number(m[1]) > 10) found.push(`more than a tenth of white: ${m[0].slice(0, 90)}`);
  return found;
}
