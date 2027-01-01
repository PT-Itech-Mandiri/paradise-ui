/**
 * The styles, accents, densities and text sizes of Paradise UI, as React Native wants them. Written from the design tokens that
 * every version of Paradise UI shares. In your app this copy is yours to change.
 */
import type { TextStyle, ViewStyle } from "react-native";

export type StyleId =
  | "lobby"
  | "steel"
  | "outline"
  | "pop"
  | "console"
  | "linen"
  | "foundry"
  | "brand";
export type AccentId = "red" | "navy" | "teal" | "orange";
export type DensityId = "compact" | "regular" | "roomy";
export type AccentColour = "primary" | "primaryHover" | "primaryForeground" | "link" | "ring";
export type Colour =
  | AccentColour
  | "edge"
  | "background"
  | "foreground"
  | "card"
  | "popover"
  | "muted"
  | "mutedForeground"
  | "accent"
  | "tag"
  | "secondary"
  | "secondaryForeground"
  | "border"
  | "input"
  | "sidebar"
  | "sidebarForeground"
  | "sidebarPrimary"
  | "sidebarPrimaryForeground"
  | "sidebarAccent"
  | "sidebarBorder"
  | "secondaryHover"
  | "destructiveSoftHover"
  | "switchOff"
  | "cardForeground"
  | "popoverForeground"
  | "accentForeground"
  | "sidebarAccentForeground"
  | "sidebarRing"
  | "success"
  | "successSoft"
  | "warning"
  | "warningSoft"
  | "info"
  | "infoSoft"
  | "destructive"
  | "destructiveSoft"
  | "chart1"
  | "chart2"
  | "chart3"
  | "chart4"
  | "chart5"
  | "drop";
/** The name of a colour, `transparent`, a colour seen through (`muted/45`), or a colour itself (`#1e143c1a`). */
export type Ink = string;
/** Where a shadow lies, and its colour. */
export type Shadow = readonly (readonly [at: string, ink: Ink])[];
type Lines = Pick<
  ViewStyle,
  "borderWidth" | "borderTopWidth" | "borderEndWidth" | "borderBottomWidth" | "borderStartWidth"
> & { borderWidth?: number; borderStartWidth?: number };
type Corners = Pick<
  ViewStyle,
  | "borderRadius"
  | "borderTopStartRadius"
  | "borderTopEndRadius"
  | "borderBottomEndRadius"
  | "borderBottomStartRadius"
>;
type Weight = NonNullable<TextStyle["fontWeight"]>;
export type ShadowId =
  | "control"
  | "press"
  | "field"
  | "pick"
  | "well"
  | "knob"
  | "key"
  | "box"
  | "pop"
  | "tabMark";
export type PaintId =
  | "fillLine"
  | "raise"
  | "pick"
  | "knob"
  | "knobOn"
  | "boxHead"
  | "tabList"
  | "tabMark"
  | "tabOn"
  | "thBg"
  | "thInk"
  | "rowAlt";
type Mode = "light" | "dark";
export type Shape = {
  radius: Record<"control" | "field" | "item" | "box" | "pop" | "tag" | "check" | "bar", number>;
  line: {
    control: number;
    field: Lines;
    box: Lines;
    pop: number;
    row: number;
    cell: number;
    side: number;
    boxHead: number;
  };
  /** How high a control stands on its own darker side, the width of its edge, and how far a press pushes it in. */
  depth: { wall: number; rim: number; drop: number };
  /** Weight of a label and a title, and the room between the letters of a title in parts of their size. */
  letters: { label: Weight; title: Weight; track: number };
  /** What a button does under a finger: how small it gets, how far it moves. */
  press: { scale: number; shift: number };
  /** Where something that opens comes from. */
  pop: { scale: number; shift: number };
  /** Milliseconds. */
  time: { fast: number; pop: number };
  ease: readonly number[];
  tab: {
    pad: number;
    gap: number;
    line: Lines;
    round: number;
    mark: Corners;
    markLine: number;
    /** null is as high as the tab. */
    markHeight: number | null;
  };
  /** Room at the sides of a card. null takes that of the density. */
  boxPad: number | null;
  density: DensityId;
};
export type Size = Record<
  | "hSm"
  | "hMd"
  | "hLg"
  | "padControl"
  | "padField"
  | "padBox"
  | "gapBox"
  | "hRow"
  | "hItem"
  | "padCell"
  | "fsControl"
  | "fsSmall",
  number
>;
export type FontId = "heading" | "sans" | "mono";
export type Role =
  | "display"
  | "title"
  | "heading"
  | "subheading"
  | "lead"
  | "body"
  | "small"
  | "label"
  | "caption"
  | "micro"
  | "code";
/** `title` and `label` take the weight of the style, and `title` its spacing. */
export type Type = {
  font: FontId;
  size: number;
  lead: number;
  weight: Weight | "title" | "label";
  track: number | "title";
};

/** The names the fonts are loaded under. */
export const FONTS: Record<FontId, string> = {
  heading: "Archivo",
  sans: "Plus Jakarta Sans",
  mono: "Geist Mono",
};

/** The least a finger needs. What looks smaller is still this large to touch. */
export const TOUCH = 44;
export const TYPE: Record<Role, Type> = {
  display: {
    font: "heading",
    size: 36,
    lead: 1.1111,
    weight: "title",
    track: "title",
  },
  title: {
    font: "heading",
    size: 24,
    lead: 1.3333,
    weight: "title",
    track: "title",
  },
  heading: {
    font: "heading",
    size: 20,
    lead: 1.4,
    weight: "title",
    track: "title",
  },
  subheading: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "700",
    track: 0,
  },
  lead: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "400",
    track: 0,
  },
  body: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "400",
    track: 0,
  },
  small: {
    font: "sans",
    size: 14,
    lead: 1.4286,
    weight: "400",
    track: 0,
  },
  label: {
    font: "sans",
    size: 14,
    lead: 1.4286,
    weight: "label",
    track: 0,
  },
  caption: {
    font: "sans",
    size: 12,
    lead: 1.3333,
    weight: "500",
    track: 0,
  },
  micro: {
    font: "sans",
    size: 11,
    lead: 1.4545,
    weight: "600",
    track: 0,
  },
  code: {
    font: "mono",
    size: 14,
    lead: 1.4286,
    weight: "400",
    track: 0,
  },
};

export const STYLE_NAMES: Record<StyleId, { name: string; about: string }> = {
  lobby: {
    name: "Lobby",
    about: "Soft and rounded on warm cream. The usual choice.",
  },
  steel: {
    name: "Steel",
    about: "Square, tight and dense, for screens full of data.",
  },
  outline: {
    name: "Outline",
    about: "Thin lines on plain ground. Fields are a line, cards a rule.",
  },
  pop: {
    name: "Pop",
    about: "Thick lines and hard shadows that a press pushes flat.",
  },
  console: {
    name: "Console",
    about:
      "A matte control desk: keys that stand up and go down, fields that are sunk in, everything else flat.",
  },
  linen: {
    name: "Linen",
    about: "Warm tinted neutrals, crisp 6px controls and tight rows.",
  },
  foundry: {
    name: "Foundry",
    about: "Square and dark as mill scale, with a cap orange lead.",
  },
  brand: {
    name: "Brand",
    about: "Paper ground, tight display weight and pill actions.",
  },
};

export const SHAPES: Record<StyleId, Shape> = {
  lobby: {
    radius: {
      control: 12,
      field: 12,
      item: 8,
      box: 20,
      pop: 16,
      tag: 999,
      check: 6,
      bar: 999,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 0,
      },
      pop: 0,
      row: 1,
      cell: 0,
      side: 0,
      boxHead: 0,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.02,
    },
    press: {
      scale: 0.97,
      shift: 0,
    },
    pop: {
      scale: 0.95,
      shift: 6,
    },
    time: {
      fast: 150,
      pop: 180,
    },
    ease: [0.23, 1, 0.32, 1],
    tab: {
      pad: 4,
      gap: 2,
      line: {
        borderWidth: 0,
      },
      round: 999,
      mark: {
        borderRadius: 999,
      },
      markLine: 0,
      markHeight: null,
    },
    boxPad: null,
    density: "regular",
  },
  steel: {
    radius: {
      control: 3,
      field: 3,
      item: 2,
      box: 3,
      pop: 3,
      tag: 2,
      check: 2,
      bar: 2,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 1,
      },
      pop: 1,
      row: 1,
      cell: 1,
      side: 3,
      boxHead: 1,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "600",
      title: "700",
      track: 0,
    },
    press: {
      scale: 1,
      shift: 0,
    },
    pop: {
      scale: 0.985,
      shift: 3,
    },
    time: {
      fast: 80,
      pop: 90,
    },
    ease: [0.23, 1, 0.32, 1],
    tab: {
      pad: 0,
      gap: 0,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0,
      },
      round: 0,
      mark: {
        borderTopStartRadius: 2,
        borderTopEndRadius: 2,
        borderBottomEndRadius: 0,
        borderBottomStartRadius: 0,
      },
      markLine: 1,
      markHeight: null,
    },
    boxPad: null,
    density: "compact",
  },
  outline: {
    radius: {
      control: 999,
      field: 0,
      item: 0,
      box: 0,
      pop: 0,
      tag: 999,
      check: 0,
      bar: 999,
    },
    line: {
      control: 1,
      field: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0,
      },
      box: {
        borderTopWidth: 1,
        borderEndWidth: 0,
        borderBottomWidth: 0,
        borderStartWidth: 0,
      },
      pop: 1,
      row: 1,
      cell: 0,
      side: 3,
      boxHead: 0,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "500",
      title: "500",
      track: -0.03,
    },
    press: {
      scale: 1,
      shift: 0,
    },
    pop: {
      scale: 1,
      shift: 8,
    },
    time: {
      fast: 160,
      pop: 180,
    },
    ease: [0.23, 1, 0.32, 1],
    tab: {
      pad: 0,
      gap: 4,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0,
      },
      round: 0,
      mark: {
        borderRadius: 0,
      },
      markLine: 0,
      markHeight: 2,
    },
    boxPad: 0,
    density: "regular",
  },
  pop: {
    radius: {
      control: 10,
      field: 10,
      item: 7,
      box: 14,
      pop: 12,
      tag: 7,
      check: 5,
      bar: 999,
    },
    line: {
      control: 2,
      field: {
        borderWidth: 2,
      },
      box: {
        borderWidth: 2,
      },
      pop: 2,
      row: 2,
      cell: 0,
      side: 0,
      boxHead: 2,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 3,
    },
    letters: {
      label: "800",
      title: "800",
      track: -0.02,
    },
    press: {
      scale: 1,
      shift: 3,
    },
    pop: {
      scale: 0.95,
      shift: 6,
    },
    time: {
      fast: 110,
      pop: 190,
    },
    ease: [0.22, 1, 0.36, 1],
    tab: {
      pad: 3,
      gap: 2,
      line: {
        borderWidth: 2,
      },
      round: 10,
      mark: {
        borderRadius: 7,
      },
      markLine: 2,
      markHeight: null,
    },
    boxPad: null,
    density: "regular",
  },
  console: {
    radius: {
      control: 8,
      field: 7,
      item: 6,
      box: 14,
      pop: 12,
      tag: 5,
      check: 5,
      bar: 999,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 1,
      },
      pop: 1,
      row: 1,
      cell: 0,
      side: 0,
      boxHead: 0,
    },
    depth: {
      wall: 3,
      rim: 1,
      drop: 2,
    },
    letters: {
      label: "600",
      title: "700",
      track: -0.015,
    },
    press: {
      scale: 1,
      shift: 0,
    },
    pop: {
      scale: 0.97,
      shift: 5,
    },
    time: {
      fast: 90,
      pop: 190,
    },
    ease: [0.25, 1, 0.4, 1],
    tab: {
      pad: 4,
      gap: 2,
      line: {
        borderWidth: 0,
      },
      round: 10,
      mark: {
        borderRadius: 6,
      },
      markLine: 0,
      markHeight: null,
    },
    boxPad: null,
    density: "regular",
  },
  linen: {
    radius: {
      control: 6,
      field: 6,
      item: 8,
      box: 12,
      pop: 12,
      tag: 6,
      check: 4,
      bar: 999,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 1,
      },
      pop: 1,
      row: 1,
      cell: 0,
      side: 0,
      boxHead: 0,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "600",
      title: "700",
      track: -0.015,
    },
    press: {
      scale: 0.99,
      shift: 0,
    },
    pop: {
      scale: 0.98,
      shift: 4,
    },
    time: {
      fast: 160,
      pop: 170,
    },
    ease: [0.22, 1, 0.36, 1],
    tab: {
      pad: 3,
      gap: 2,
      line: {
        borderWidth: 0,
      },
      round: 8,
      mark: {
        borderRadius: 6,
      },
      markLine: 0,
      markHeight: null,
    },
    boxPad: null,
    density: "compact",
  },
  foundry: {
    radius: {
      control: 0,
      field: 0,
      item: 0,
      box: 0,
      pop: 0,
      tag: 0,
      check: 0,
      bar: 0,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 1,
      },
      pop: 1,
      row: 1,
      cell: 1,
      side: 3,
      boxHead: 1,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.035,
    },
    press: {
      scale: 1,
      shift: 0,
    },
    pop: {
      scale: 1,
      shift: 4,
    },
    time: {
      fast: 120,
      pop: 150,
    },
    ease: [0.16, 1, 0.3, 1],
    tab: {
      pad: 0,
      gap: 0,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0,
      },
      round: 0,
      mark: {
        borderRadius: 0,
      },
      markLine: 0,
      markHeight: 3,
    },
    boxPad: null,
    density: "regular",
  },
  brand: {
    radius: {
      control: 999,
      field: 12,
      item: 10,
      box: 20,
      pop: 16,
      tag: 999,
      check: 5,
      bar: 999,
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1,
      },
      box: {
        borderWidth: 1,
      },
      pop: 1,
      row: 1,
      cell: 0,
      side: 0,
      boxHead: 0,
    },
    depth: {
      wall: 0,
      rim: 0,
      drop: 0,
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.03,
    },
    press: {
      scale: 0.97,
      shift: 0,
    },
    pop: {
      scale: 0.96,
      shift: 6,
    },
    time: {
      fast: 160,
      pop: 180,
    },
    ease: [0.23, 1, 0.32, 1],
    tab: {
      pad: 4,
      gap: 2,
      line: {
        borderWidth: 0,
      },
      round: 999,
      mark: {
        borderRadius: 999,
      },
      markLine: 0,
      markHeight: null,
    },
    boxPad: null,
    density: "regular",
  },
};

export const SHADOWS: Record<StyleId, Record<Mode, Record<ShadowId, Shadow>>> = {
  lobby: {
    light: {
      control: [["0px 1px 2px 0px", "#1e143c1a"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [
        ["0px 1px 2px 0px", "#1e143c0d"],
        ["0px 6px 18px 0px", "#1e143c12"],
      ],
      pop: [
        ["0px 2px 6px 0px", "#1e143c14"],
        ["0px 12px 36px 0px", "#1e143c33"],
      ],
      tabMark: [["0px 1px 4px 0px", "#1e143c2e"]],
    },
    dark: {
      control: [["0px 1px 2px 0px", "#1e143c1a"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [
        ["0px 1px 2px 0px", "#1e143c0d"],
        ["0px 6px 18px 0px", "#1e143c12"],
      ],
      pop: [
        ["0px 2px 6px 0px", "#1e143c14"],
        ["0px 12px 36px 0px", "#1e143c33"],
      ],
      tabMark: [["0px 1px 4px 0px", "#1e143c2e"]],
    },
  },
  steel: {
    light: {
      control: [],
      press: [],
      field: [["inset 0px 1px 1px 0px", "#141e2d0f"]],
      pick: [["inset 0px 1px 1px 0px", "#141e2d0f"]],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [["0px 6px 16px 0px", "#141e2d38"]],
      tabMark: [["inset 0px 3px 0px 0px", "primary"]],
    },
    dark: {
      control: [],
      press: [],
      field: [["inset 0px 1px 1px 0px", "#141e2d0f"]],
      pick: [["inset 0px 1px 1px 0px", "#141e2d0f"]],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [["0px 6px 16px 0px", "#141e2d38"]],
      tabMark: [["inset 0px 3px 0px 0px", "primary"]],
    },
  },
  outline: {
    light: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [],
      tabMark: [],
    },
    dark: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [],
      tabMark: [],
    },
  },
  pop: {
    light: {
      control: [["3px 3px 0px 0px", "drop"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["5px 5px 0px 0px", "drop"]],
      pop: [["6px 6px 0px 0px", "drop"]],
      tabMark: [],
    },
    dark: {
      control: [["3px 3px 0px 0px", "drop"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["5px 5px 0px 0px", "drop"]],
      pop: [["6px 6px 0px 0px", "drop"]],
      tabMark: [],
    },
  },
  console: {
    light: {
      control: [["0px 5px 5px 0px", "#261b0f2b"]],
      press: [["0px 1px 2px 0px", "#261b0f33"]],
      field: [["inset 0px 1.5px 2.5px 0px", "#261b0f33"]],
      pick: [
        ["0px 2px 0px 0px", "#bbb5ae"],
        ["0px 4px 5px 0px", "#261b0f21"],
      ],
      well: [["inset 0px 1.5px 2.5px 0px", "#140e0852"]],
      knob: [
        ["0px 2px 0px 0px", "#a89d8b"],
        ["0px 3px 4px 0px", "#261b0f66"],
      ],
      key: [
        ["0px 2px 0px 0px", "#bbb5ae"],
        ["0px 3px 4px 0px", "#261b0f33"],
      ],
      box: [["0px 1px 2px 0px", "#261b0f0f"]],
      pop: [["0px 18px 40px 0px", "#261b0f47"]],
      tabMark: [
        ["0px 2px 0px 0px", "#bbb5ae"],
        ["0px 3px 4px 0px", "#261b0f33"],
      ],
    },
    dark: {
      control: [["0px 5px 5px 0px", "#261b0f2b"]],
      press: [["0px 1px 2px 0px", "#261b0f33"]],
      field: [["inset 0px 1.5px 2.5px 0px", "#261b0f33"]],
      pick: [
        ["0px 2px 0px 0px", "#312922"],
        ["0px 4px 5px 0px", "#261b0f21"],
      ],
      well: [["inset 0px 1.5px 2.5px 0px", "#140e0852"]],
      knob: [
        ["0px 2px 0px 0px", "#a89d8b"],
        ["0px 3px 4px 0px", "#261b0f66"],
      ],
      key: [
        ["0px 2px 0px 0px", "#312922"],
        ["0px 3px 4px 0px", "#261b0f33"],
      ],
      box: [["0px 1px 2px 0px", "#261b0f0f"]],
      pop: [["0px 18px 40px 0px", "#261b0f47"]],
      tabMark: [
        ["0px 2px 0px 0px", "#312922"],
        ["0px 3px 4px 0px", "#261b0f33"],
      ],
    },
  },
  linen: {
    light: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["0px 1px 2px 0px", "#211a170a"]],
      pop: [["0px 10px 28px 0px", "#211a1724"]],
      tabMark: [["0px 1px 2px 0px", "#0000001f"]],
    },
    dark: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["0px 1px 2px 0px", "#211a170a"]],
      pop: [["0px 10px 28px 0px", "#211a1724"]],
      tabMark: [["0px 1px 2px 0px", "#0000001f"]],
    },
  },
  foundry: {
    light: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [["0px 12px 32px 0px", "#00000047"]],
      tabMark: [],
    },
    dark: {
      control: [],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [],
      pop: [["0px 12px 32px 0px", "#00000047"]],
      tabMark: [],
    },
  },
  brand: {
    light: {
      control: [["0px 1px 3px 0px", "#1e143c14"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["0px 2px 10px 0px", "#1e143c0d"]],
      pop: [["0px 8px 28px 0px", "#1e143c29"]],
      tabMark: [["0px 1px 2px 0px", "#0000001f"]],
    },
    dark: {
      control: [["0px 1px 3px 0px", "#1e143c14"]],
      press: [],
      field: [],
      pick: [],
      well: [],
      knob: [["0px 1px 3px 0px", "#00000040"]],
      key: [["0px 1px 2px 0px", "#1e143c24"]],
      box: [["0px 2px 10px 0px", "#1e143c0d"]],
      pop: [["0px 8px 28px 0px", "#1e143c29"]],
      tabMark: [["0px 1px 2px 0px", "#0000001f"]],
    },
  },
};

/** What a raised cap, a knob, the ground of the tabs and the head of a card are made of. */
export const PAINTS: Record<StyleId, Record<Mode, Record<PaintId, Ink>>> = {
  lobby: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
  },
  steel: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "foreground",
      rowAlt: "muted/45",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "foreground",
      rowAlt: "muted/45",
    },
  },
  outline: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "transparent",
      tabMark: "foreground",
      tabOn: "foreground",
      thBg: "transparent",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "transparent",
      tabMark: "foreground",
      tabOn: "foreground",
      thBg: "transparent",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
  },
  pop: {
    light: {
      fillLine: "edge",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "card",
      tabMark: "secondary",
      tabOn: "secondaryForeground",
      thBg: "foreground",
      thInk: "background",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "edge",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "card",
      tabMark: "secondary",
      tabOn: "secondaryForeground",
      thBg: "foreground",
      thInk: "background",
      rowAlt: "transparent",
    },
  },
  console: {
    light: {
      fillLine: "transparent",
      raise: "popover",
      pick: "popover",
      knob: "#efe8db",
      knobOn: "#efe8db",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "#fbf9f5",
      tabOn: "foreground",
      thBg: "transparent",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "transparent",
      raise: "popover",
      pick: "popover",
      knob: "#efe8db",
      knobOn: "#efe8db",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "#332e29",
      tabOn: "foreground",
      thBg: "transparent",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
  },
  linen: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "muted/55",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "muted/55",
    },
  },
  foundry: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "primary",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "foreground",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "primary",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "foreground",
      rowAlt: "transparent",
    },
  },
  brand: {
    light: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
    dark: {
      fillLine: "transparent",
      raise: "card",
      pick: "card",
      knob: "card",
      knobOn: "primaryForeground",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground",
      thBg: "muted",
      thInk: "mutedForeground",
      rowAlt: "transparent",
    },
  },
};

export const COLOURS: Record<
  StyleId,
  Record<Mode, Record<Exclude<Colour, AccentColour>, string>>
> = {
  lobby: {
    light: {
      edge: "#d9cdb5",
      background: "#fbf6ec",
      foreground: "#15181e",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f5ecdc",
      mutedForeground: "#5b616b",
      accent: "#f7eedd",
      tag: "#e7ddcc",
      secondary: "#22426f",
      secondaryForeground: "#ffffff",
      border: "#e6dcc9",
      input: "#94896f",
      sidebar: "#22426f",
      sidebarForeground: "#e6ecf5",
      sidebarPrimary: "#fbf6ec",
      sidebarPrimaryForeground: "#22426f",
      sidebarAccent: "#2e5285",
      sidebarBorder: "#3a5e91",
      secondaryHover: "#213e66",
      destructiveSoftHover: "#f8d1cd",
      switchOff: "#a69d88",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      sidebarAccentForeground: "#e6ecf5",
      sidebarRing: "#e6ecf5",
      success: "#1f6f6c",
      successSoft: "#d6ebe6",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#dbe4f1",
      destructive: "#b3141c",
      destructiveSoft: "#fcdfdd",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#454d5a",
      background: "#15181e",
      foreground: "#f7f3ea",
      card: "#1f242d",
      popover: "#262c36",
      muted: "#2a303b",
      mutedForeground: "#b4bac3",
      accent: "#343b47",
      tag: "#414957",
      secondary: "#33527f",
      secondaryForeground: "#ffffff",
      border: "#343b47",
      input: "#7c8594",
      sidebar: "#1a2638",
      sidebarForeground: "#d5deeb",
      sidebarPrimary: "#f3e9d6",
      sidebarPrimaryForeground: "#1a2638",
      sidebarAccent: "#27374f",
      sidebarBorder: "#2f405b",
      secondaryHover: "#45618a",
      destructiveSoftHover: "#572729",
      switchOff: "#6a7280",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      sidebarAccentForeground: "#d5deeb",
      sidebarRing: "#d5deeb",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  steel: {
    light: {
      edge: "#a9b0ba",
      background: "#eef0f3",
      foreground: "#15181e",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#e6e9ed",
      mutedForeground: "#525963",
      accent: "#e3e9f2",
      tag: "#d4d8dc",
      secondary: "#dde1e7",
      secondaryForeground: "#1b2530",
      border: "#cbd0d7",
      input: "#7b838e",
      sidebar: "#1c222b",
      sidebarForeground: "#c9d0d9",
      sidebarPrimary: "#343d4a",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#2a323d",
      sidebarBorder: "#343d4a",
      secondaryHover: "#c6cad0",
      destructiveSoftHover: "#f8d1cd",
      switchOff: "#9198a1",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      sidebarAccentForeground: "#c9d0d9",
      sidebarRing: "#c9d0d9",
      success: "#1f6f6c",
      successSoft: "#d2e8e3",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#d7dfeb",
      destructive: "#b3141c",
      destructiveSoft: "#fcdfdd",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#48515e",
      background: "#0f1216",
      foreground: "#e8ebef",
      card: "#171b21",
      popover: "#1d2229",
      muted: "#222830",
      mutedForeground: "#a6aeb9",
      accent: "#29313c",
      tag: "#363e48",
      secondary: "#2d343f",
      secondaryForeground: "#e8ebef",
      border: "#2e353f",
      input: "#717a87",
      sidebar: "#0a0d10",
      sidebarForeground: "#b8c0ca",
      sidebarPrimary: "#29313c",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#1b2128",
      sidebarBorder: "#262d36",
      secondaryHover: "#3d444f",
      destructiveSoftHover: "#572729",
      switchOff: "#5f6773",
      cardForeground: "#e8ebef",
      popoverForeground: "#e8ebef",
      accentForeground: "#e8ebef",
      sidebarAccentForeground: "#b8c0ca",
      sidebarRing: "#b8c0ca",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  outline: {
    light: {
      edge: "#15181e",
      background: "#ffffff",
      foreground: "#15181e",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f6f4ef",
      mutedForeground: "#5b616b",
      accent: "#f3f1eb",
      tag: "#dedcd6",
      secondary: "#e3e0d8",
      secondaryForeground: "#15181e",
      border: "#dedcd6",
      input: "#767c86",
      sidebar: "#ffffff",
      sidebarForeground: "#3e444d",
      sidebarPrimary: "#ffffff",
      sidebarPrimaryForeground: "#15181e",
      sidebarAccent: "#f3f1eb",
      sidebarBorder: "#dedcd6",
      secondaryHover: "#ccc9c3",
      destructiveSoftHover: "#f8d1cd",
      switchOff: "#8d929b",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      sidebarAccentForeground: "#3e444d",
      sidebarRing: "#3e444d",
      success: "#1f6f6c",
      successSoft: "#d6ebe6",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#dbe4f1",
      destructive: "#b3141c",
      destructiveSoft: "#fcdfdd",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#c9ccd1",
      background: "#111317",
      foreground: "#f7f3ea",
      card: "#111317",
      popover: "#181b21",
      muted: "#1c2027",
      mutedForeground: "#aeb4bd",
      accent: "#22272f",
      tag: "#2f343d",
      secondary: "#2c323c",
      secondaryForeground: "#f7f3ea",
      border: "#30353e",
      input: "#7f8794",
      sidebar: "#111317",
      sidebarForeground: "#c4c9d0",
      sidebarPrimary: "#111317",
      sidebarPrimaryForeground: "#f7f3ea",
      sidebarAccent: "#22272f",
      sidebarBorder: "#30353e",
      secondaryHover: "#3d434c",
      destructiveSoftHover: "#572729",
      switchOff: "#69707b",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      sidebarAccentForeground: "#c4c9d0",
      sidebarRing: "#c4c9d0",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  pop: {
    light: {
      edge: "#15181e",
      background: "#f7ebd0",
      foreground: "#15181e",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f9f1df",
      mutedForeground: "#50565f",
      accent: "#ffe88a",
      tag: "#e8e0cc",
      secondary: "#f5c400",
      secondaryForeground: "#15181e",
      border: "#15181e",
      input: "#15181e",
      sidebar: "#f5c400",
      sidebarForeground: "#15181e",
      sidebarPrimary: "#15181e",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#ffdc4a",
      sidebarBorder: "#15181e",
      secondaryHover: "#dbb11c",
      destructiveSoftHover: "#f8d1cd",
      switchOff: "#383b40",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      sidebarAccentForeground: "#15181e",
      sidebarRing: "#15181e",
      success: "#1f6f6c",
      successSoft: "#d6ebe6",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#dbe4f1",
      destructive: "#b3141c",
      destructiveSoft: "#fcdfdd",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#cfc9bb",
      background: "#1b2130",
      foreground: "#f7f3ea",
      card: "#262e40",
      popover: "#262e40",
      muted: "#313a4f",
      mutedForeground: "#c2c8d3",
      accent: "#36405a",
      tag: "#434e68",
      secondary: "#f5c400",
      secondaryForeground: "#15181e",
      border: "#cfc9bb",
      input: "#cfc9bb",
      sidebar: "#121723",
      sidebarForeground: "#f7f3ea",
      sidebarPrimary: "#f5c400",
      sidebarPrimaryForeground: "#15181e",
      sidebarAccent: "#2b344a",
      sidebarBorder: "#cfc9bb",
      secondaryHover: "#f5c93e",
      destructiveSoftHover: "#572729",
      switchOff: "#aeaba4",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      sidebarAccentForeground: "#f7f3ea",
      sidebarRing: "#f7f3ea",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1e3251",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  console: {
    light: {
      edge: "#c3b9a8",
      background: "#e9e4da",
      foreground: "#1e1a16",
      card: "#f8f5ef",
      popover: "#fbf9f5",
      muted: "#e1dacd",
      mutedForeground: "#575048",
      accent: "#e6dfd2",
      tag: "#d5cec0",
      secondary: "#3d3832",
      secondaryForeground: "#f8f5ef",
      border: "#d8d0c2",
      input: "#857b6c",
      sidebar: "#2b2723",
      sidebarForeground: "#ddd6ca",
      sidebarPrimary: "#f1eadd",
      sidebarPrimaryForeground: "#2b2723",
      sidebarAccent: "#3d3832",
      sidebarBorder: "#443e38",
      secondaryHover: "#3a352f",
      destructiveSoftHover: "#f2c8c5",
      switchOff: "#999082",
      cardForeground: "#1e1a16",
      popoverForeground: "#1e1a16",
      accentForeground: "#1e1a16",
      sidebarAccentForeground: "#ddd6ca",
      sidebarRing: "#ddd6ca",
      success: "#1f6f6c",
      successSoft: "#cce8e1",
      warning: "#9a3f06",
      warningSoft: "#f9dcc2",
      info: "#22426f",
      infoSoft: "#d3deec",
      destructive: "#b3141c",
      destructiveSoft: "#f6d6d4",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#4e473f",
      background: "#171513",
      foreground: "#f1ebe2",
      card: "#24201d",
      popover: "#332e29",
      muted: "#100e0c",
      mutedForeground: "#b8aea2",
      accent: "#3d3731",
      tag: "#100e0c",
      secondary: "#544c43",
      secondaryForeground: "#f8f5ef",
      border: "#38332d",
      input: "#857b6e",
      sidebar: "#100e0d",
      sidebarForeground: "#d3cbc0",
      sidebarPrimary: "#e9e1d3",
      sidebarPrimaryForeground: "#171513",
      sidebarAccent: "#2b2723",
      sidebarBorder: "#2f2a26",
      secondaryHover: "#625a51",
      destructiveSoftHover: "#572729",
      switchOff: "#72695e",
      cardForeground: "#f1ebe2",
      popoverForeground: "#f1ebe2",
      accentForeground: "#f1ebe2",
      sidebarAccentForeground: "#d3cbc0",
      sidebarRing: "#d3cbc0",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  linen: {
    light: {
      edge: "#d2c4ba",
      background: "#faf6f4",
      foreground: "#211a17",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f3ece7",
      mutedForeground: "#5b514b",
      accent: "#efe5df",
      tag: "#ddd5cf",
      secondary: "#ebe0d9",
      secondaryForeground: "#211a17",
      border: "#e2d6ce",
      input: "#897b73",
      sidebar: "#f4ece7",
      sidebarForeground: "#211a17",
      sidebarPrimary: "#211a17",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#e7dbd3",
      sidebarBorder: "#ddd0c7",
      secondaryHover: "#d4cac3",
      destructiveSoftHover: "#f6cbc8",
      switchOff: "#9d918b",
      cardForeground: "#211a17",
      popoverForeground: "#211a17",
      accentForeground: "#211a17",
      sidebarAccentForeground: "#211a17",
      sidebarRing: "#211a17",
      success: "#1f6f6c",
      successSoft: "#d6ebe6",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#dbe4f1",
      destructive: "#b3141c",
      destructiveSoft: "#fad9d7",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#4b413d",
      background: "#151211",
      foreground: "#f6f1ee",
      card: "#1d1917",
      popover: "#231e1c",
      muted: "#282220",
      mutedForeground: "#b8ada7",
      accent: "#302926",
      tag: "#3e3634",
      secondary: "#332b28",
      secondaryForeground: "#f6f1ee",
      border: "#362e2b",
      input: "#827670",
      sidebar: "#191514",
      sidebarForeground: "#dfd6d1",
      sidebarPrimary: "#f6f1ee",
      sidebarPrimaryForeground: "#191514",
      sidebarAccent: "#282220",
      sidebarBorder: "#322b28",
      secondaryHover: "#443c39",
      destructiveSoftHover: "#572729",
      switchOff: "#6e645f",
      cardForeground: "#f6f1ee",
      popoverForeground: "#f6f1ee",
      accentForeground: "#f6f1ee",
      sidebarAccentForeground: "#dfd6d1",
      sidebarRing: "#dfd6d1",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  foundry: {
    light: {
      edge: "#98a3ac",
      background: "#e8edf0",
      foreground: "#11161b",
      card: "#f5f7f8",
      popover: "#ffffff",
      muted: "#dde3e7",
      mutedForeground: "#475159",
      accent: "#dae0e4",
      tag: "#c8cfd3",
      secondary: "#cfd7dc",
      secondaryForeground: "#11161b",
      border: "#bfc8ce",
      input: "#6b767f",
      sidebar: "#0b0d10",
      sidebarForeground: "#d1d7dc",
      sidebarPrimary: "#f26a14",
      sidebarPrimaryForeground: "#16120f",
      sidebarAccent: "#1c2127",
      sidebarBorder: "#272d35",
      secondaryHover: "#b9c1c6",
      destructiveSoftHover: "#f4cac6",
      switchOff: "#828c94",
      cardForeground: "#11161b",
      popoverForeground: "#11161b",
      accentForeground: "#11161b",
      sidebarAccentForeground: "#d1d7dc",
      sidebarRing: "#d1d7dc",
      success: "#1f6f6c",
      successSoft: "#cbeae3",
      warning: "#9a3f06",
      warningSoft: "#ffe3ca",
      info: "#22426f",
      infoSoft: "#cdd7e5",
      destructive: "#b3141c",
      destructiveSoft: "#f8d8d5",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#47505a",
      background: "#0b0d10",
      foreground: "#eef1f2",
      card: "#161a1f",
      popover: "#1c2127",
      muted: "#20262c",
      mutedForeground: "#a9b1b7",
      accent: "#262c33",
      tag: "#323a41",
      secondary: "#262c33",
      secondaryForeground: "#eef1f2",
      border: "#2e353d",
      input: "#79838d",
      sidebar: "#07090b",
      sidebarForeground: "#c8cfd5",
      sidebarPrimary: "#f26a14",
      sidebarPrimaryForeground: "#16120f",
      sidebarAccent: "#181d23",
      sidebarBorder: "#252b33",
      secondaryHover: "#373d44",
      destructiveSoftHover: "#572729",
      switchOff: "#656e77",
      cardForeground: "#eef1f2",
      popoverForeground: "#eef1f2",
      accentForeground: "#eef1f2",
      sidebarAccentForeground: "#c8cfd5",
      sidebarRing: "#c8cfd5",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
  brand: {
    light: {
      edge: "#d3c5ac",
      background: "#fbf6ec",
      foreground: "#15181e",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f3e9d6",
      mutedForeground: "#5b616b",
      accent: "#ede0c8",
      tag: "#dbcfb9",
      secondary: "#22426f",
      secondaryForeground: "#ffffff",
      border: "#e0d5c0",
      input: "#8a8171",
      sidebar: "#f3e9d6",
      sidebarForeground: "#15181e",
      sidebarPrimary: "#d8141c",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#e7d9be",
      sidebarBorder: "#dcd0b8",
      secondaryHover: "#213e66",
      destructiveSoftHover: "#f8d1cd",
      switchOff: "#9e9789",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      sidebarAccentForeground: "#15181e",
      sidebarRing: "#15181e",
      success: "#1f6f6c",
      successSoft: "#d6ebe6",
      warning: "#9a3f06",
      warningSoft: "#fee6d0",
      info: "#22426f",
      infoSoft: "#dbe4f1",
      destructive: "#b3141c",
      destructiveSoft: "#fcdfdd",
      chart1: "#22426f",
      chart2: "#d9590a",
      chart3: "#2f8f8a",
      chart4: "#a67a00",
      chart5: "#d8141c",
      drop: "#15181e",
    },
    dark: {
      edge: "#4b5260",
      background: "#15181e",
      foreground: "#f7f3ea",
      card: "#1e222a",
      popover: "#242934",
      muted: "#2a2f39",
      mutedForeground: "#aeb4bd",
      accent: "#323845",
      tag: "#3f4653",
      secondary: "#2d4d7b",
      secondaryForeground: "#ffffff",
      border: "#3a404c",
      input: "#7e8591",
      sidebar: "#101318",
      sidebarForeground: "#e5e0d6",
      sidebarPrimary: "#ff5a55",
      sidebarPrimaryForeground: "#15181e",
      sidebarAccent: "#222731",
      sidebarBorder: "#2e3440",
      secondaryHover: "#405d86",
      destructiveSoftHover: "#572729",
      switchOff: "#6b727d",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      sidebarAccentForeground: "#e5e0d6",
      sidebarRing: "#e5e0d6",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      chart1: "#8db4e8",
      chart2: "#ff9a4d",
      chart3: "#4fb3ab",
      chart4: "#f5c400",
      chart5: "#ff5a55",
      drop: "#0a0d14",
    },
  },
};

export const ACCENTS: Record<AccentId, Record<Mode, Record<AccentColour, string>>> = {
  red: {
    light: {
      primary: "#d8141c",
      primaryHover: "#bc1018",
      primaryForeground: "#ffffff",
      link: "#b3141c",
      ring: "#b3141c",
    },
    dark: {
      primary: "#ff5a55",
      primaryHover: "#ff7772",
      primaryForeground: "#15181e",
      link: "#ff8a85",
      ring: "#ff8a85",
    },
  },
  navy: {
    light: {
      primary: "#22426f",
      primaryHover: "#183254",
      primaryForeground: "#ffffff",
      link: "#22426f",
      ring: "#22426f",
    },
    dark: {
      primary: "#8db4e8",
      primaryHover: "#a6c5ef",
      primaryForeground: "#15181e",
      link: "#9bbeec",
      ring: "#9bbeec",
    },
  },
  teal: {
    light: {
      primary: "#1f6f6c",
      primaryHover: "#175653",
      primaryForeground: "#ffffff",
      link: "#1b625f",
      ring: "#1b625f",
    },
    dark: {
      primary: "#6ccbc2",
      primaryHover: "#88d8d0",
      primaryForeground: "#15181e",
      link: "#6ccbc2",
      ring: "#6ccbc2",
    },
  },
  orange: {
    light: {
      primary: "#f26a14",
      primaryHover: "#ff8231",
      primaryForeground: "#15181e",
      link: "#9a3f06",
      ring: "#9a3f06",
    },
    dark: {
      primary: "#ff9a4d",
      primaryHover: "#ffaf70",
      primaryForeground: "#15181e",
      link: "#ff9a4d",
      ring: "#ff9a4d",
    },
  },
};

export const SIZES: Record<DensityId, Size> = {
  compact: {
    hSm: 26,
    hMd: 32,
    hLg: 38,
    padControl: 11,
    padField: 9,
    padBox: 14,
    gapBox: 14,
    hRow: 34,
    hItem: 28,
    padCell: 10,
    fsControl: 13,
    fsSmall: 12,
  },
  regular: {
    hSm: 32,
    hMd: 40,
    hLg: 48,
    padControl: 16,
    padField: 12,
    padBox: 20,
    gapBox: 20,
    hRow: 48,
    hItem: 36,
    padCell: 14,
    fsControl: 14,
    fsSmall: 12.5,
  },
  roomy: {
    hSm: 38,
    hMd: 48,
    hLg: 56,
    padControl: 20,
    padField: 14,
    padBox: 28,
    gapBox: 28,
    hRow: 60,
    hItem: 44,
    padCell: 18,
    fsControl: 15,
    fsSmall: 13,
  },
};
