/**
 * The styles, accents, densities and text sizes of Paradise UI, as React Native wants them. Written from the design tokens that
 * every version of Paradise UI shares. In your app this copy is yours to change.
 */
import type { TextStyle, ViewStyle } from "react-native";

export type StyleId = "lobby" | "steel" | "outline" | "pop" | "space" | "foundry" | "brand";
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
  | "secondary"
  | "secondaryForeground"
  | "border"
  | "input"
  | "cardForeground"
  | "popoverForeground"
  | "accentForeground"
  | "success"
  | "successSoft"
  | "warning"
  | "warningSoft"
  | "info"
  | "infoSoft"
  | "destructive"
  | "destructiveSoft"
  | "drop"
  | "secondaryPress"
  | "destructivePress"
  | "switchOff";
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
export type Shape = {
  radius: Record<"control" | "field" | "item" | "box" | "pop" | "tag" | "check" | "bar", number>;
  line: { control: number; field: Lines; box: Lines; pop: number; row: number; side: number; boxHead: number };
  shadow: Record<"control" | "field" | "box" | "pop" | "tabMark", Shadow>;
  ink: Record<"fillLine" | "boxHead" | "tabList" | "tabMark" | "tabOn", Ink>;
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
export type Size = Record<"hSm" | "hMd" | "hLg" | "padControl" | "padField" | "padBox" | "gapBox" | "hRow" | "hItem" | "padCell" | "fsControl" | "fsSmall", number>;
export type FontId = "heading" | "sans" | "mono";
export type Role = "display" | "title" | "heading" | "subheading" | "lead" | "body" | "small" | "label" | "caption" | "micro" | "code";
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
  mono: "Geist Mono"
};

/** The least a finger needs. What looks smaller is still this large to touch. */
export const TOUCH = 44;
export const TYPE: Record<Role, Type> = {
  display: {
    font: "heading",
    size: 36,
    lead: 1.1111,
    weight: "title",
    track: "title"
  },
  title: {
    font: "heading",
    size: 24,
    lead: 1.3333,
    weight: "title",
    track: "title"
  },
  heading: {
    font: "heading",
    size: 20,
    lead: 1.4,
    weight: "title",
    track: "title"
  },
  subheading: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "700",
    track: 0
  },
  lead: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "400",
    track: 0
  },
  body: {
    font: "sans",
    size: 16,
    lead: 1.5,
    weight: "400",
    track: 0
  },
  small: {
    font: "sans",
    size: 14,
    lead: 1.4286,
    weight: "400",
    track: 0
  },
  label: {
    font: "sans",
    size: 14,
    lead: 1.4286,
    weight: "label",
    track: 0
  },
  caption: {
    font: "sans",
    size: 12,
    lead: 1.3333,
    weight: "500",
    track: 0
  },
  micro: {
    font: "sans",
    size: 11,
    lead: 1.4545,
    weight: "600",
    track: 0
  },
  code: {
    font: "mono",
    size: 14,
    lead: 1.4286,
    weight: "400",
    track: 0
  }
};

export const STYLE_NAMES: Record<StyleId, { name: string; about: string }> = {
  lobby: {
    name: "Lobby",
    about: "Soft and rounded on warm cream. The usual choice."
  },
  steel: {
    name: "Steel",
    about: "Square, tight and dense, for screens full of data."
  },
  outline: {
    name: "Outline",
    about: "Thin lines on plain ground. Fields are a line, cards a rule."
  },
  pop: {
    name: "Pop",
    about: "Thick lines and hard shadows that a press pushes flat."
  },
  space: {
    name: "Linen",
    about: "Warm tinted neutrals, crisp 6px controls and tight rows."
  },
  foundry: {
    name: "Foundry",
    about: "Square and dark as mill scale, with a cap orange lead."
  },
  brand: {
    name: "Brand",
    about: "Paper ground, tight display weight and pill actions."
  }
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
      bar: 999
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1
      },
      box: {
        borderWidth: 0
      },
      pop: 0,
      row: 1,
      side: 0,
      boxHead: 0
    },
    shadow: {
      control: [
        [
          "0px 1px 2px 0px",
          "#1e143c1a"
        ]
      ],
      field: [],
      box: [
        [
          "0px 1px 2px 0px",
          "#1e143c0d"
        ],
        [
          "0px 6px 18px 0px",
          "#1e143c12"
        ]
      ],
      pop: [
        [
          "0px 2px 6px 0px",
          "#1e143c14"
        ],
        [
          "0px 12px 36px 0px",
          "#1e143c33"
        ]
      ],
      tabMark: [
        [
          "0px 1px 4px 0px",
          "#1e143c2e"
        ]
      ]
    },
    ink: {
      fillLine: "transparent",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground"
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.02
    },
    press: {
      scale: 0.97,
      shift: 0
    },
    pop: {
      scale: 0.95,
      shift: 6
    },
    time: {
      fast: 150,
      pop: 200
    },
    ease: [
      0.23,
      1,
      0.32,
      1
    ],
    tab: {
      pad: 4,
      gap: 2,
      line: {
        borderWidth: 0
      },
      round: 999,
      mark: {
        borderRadius: 999
      },
      markLine: 0,
      markHeight: null
    },
    boxPad: null,
    density: "regular"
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
      bar: 2
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1
      },
      box: {
        borderWidth: 1
      },
      pop: 1,
      row: 1,
      side: 3,
      boxHead: 1
    },
    shadow: {
      control: [],
      field: [
        [
          "inset 0px 1px 1px 0px",
          "#141e2d0f"
        ]
      ],
      box: [],
      pop: [
        [
          "0px 6px 16px 0px",
          "#141e2d38"
        ]
      ],
      tabMark: [
        [
          "inset 0px 3px 0px 0px",
          "primary"
        ]
      ]
    },
    ink: {
      fillLine: "transparent",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "card",
      tabOn: "foreground"
    },
    letters: {
      label: "600",
      title: "700",
      track: 0
    },
    press: {
      scale: 1,
      shift: 0
    },
    pop: {
      scale: 1,
      shift: 0
    },
    time: {
      fast: 80,
      pop: 90
    },
    ease: [
      0.23,
      1,
      0.32,
      1
    ],
    tab: {
      pad: 0,
      gap: 0,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0
      },
      round: 0,
      mark: {
        borderTopStartRadius: 2,
        borderTopEndRadius: 2,
        borderBottomEndRadius: 0,
        borderBottomStartRadius: 0
      },
      markLine: 1,
      markHeight: null
    },
    boxPad: null,
    density: "compact"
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
      bar: 999
    },
    line: {
      control: 1,
      field: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0
      },
      box: {
        borderTopWidth: 1,
        borderEndWidth: 0,
        borderBottomWidth: 0,
        borderStartWidth: 0
      },
      pop: 1,
      row: 1,
      side: 3,
      boxHead: 0
    },
    shadow: {
      control: [],
      field: [],
      box: [],
      pop: [],
      tabMark: []
    },
    ink: {
      fillLine: "transparent",
      boxHead: "transparent",
      tabList: "transparent",
      tabMark: "foreground",
      tabOn: "foreground"
    },
    letters: {
      label: "500",
      title: "500",
      track: -0.03
    },
    press: {
      scale: 1,
      shift: 0
    },
    pop: {
      scale: 1,
      shift: 8
    },
    time: {
      fast: 200,
      pop: 220
    },
    ease: [
      0.23,
      1,
      0.32,
      1
    ],
    tab: {
      pad: 0,
      gap: 4,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0
      },
      round: 0,
      mark: {
        borderRadius: 0
      },
      markLine: 0,
      markHeight: 2
    },
    boxPad: 0,
    density: "regular"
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
      bar: 999
    },
    line: {
      control: 2,
      field: {
        borderWidth: 2
      },
      box: {
        borderWidth: 2
      },
      pop: 2,
      row: 2,
      side: 0,
      boxHead: 2
    },
    shadow: {
      control: [
        [
          "3px 3px 0px 0px",
          "drop"
        ]
      ],
      field: [],
      box: [
        [
          "5px 5px 0px 0px",
          "drop"
        ]
      ],
      pop: [
        [
          "6px 6px 0px 0px",
          "drop"
        ]
      ],
      tabMark: []
    },
    ink: {
      fillLine: "edge",
      boxHead: "transparent",
      tabList: "card",
      tabMark: "secondary",
      tabOn: "secondaryForeground"
    },
    letters: {
      label: "800",
      title: "800",
      track: -0.02
    },
    press: {
      scale: 1,
      shift: 3
    },
    pop: {
      scale: 0.9,
      shift: 10
    },
    time: {
      fast: 110,
      pop: 190
    },
    ease: [
      0.3,
      1.4,
      0.5,
      1
    ],
    tab: {
      pad: 3,
      gap: 2,
      line: {
        borderWidth: 2
      },
      round: 10,
      mark: {
        borderRadius: 7
      },
      markLine: 2,
      markHeight: null
    },
    boxPad: null,
    density: "regular"
  },
  space: {
    radius: {
      control: 6,
      field: 6,
      item: 8,
      box: 12,
      pop: 12,
      tag: 6,
      check: 4,
      bar: 999
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1
      },
      box: {
        borderWidth: 1
      },
      pop: 1,
      row: 1,
      side: 0,
      boxHead: 0
    },
    shadow: {
      control: [],
      field: [],
      box: [
        [
          "0px 1px 2px 0px",
          "#211a170a"
        ]
      ],
      pop: [
        [
          "0px 10px 28px 0px",
          "#211a1724"
        ]
      ],
      tabMark: [
        [
          "0px 1px 2px 0px",
          "#0000001f"
        ]
      ]
    },
    ink: {
      fillLine: "transparent",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground"
    },
    letters: {
      label: "600",
      title: "700",
      track: -0.015
    },
    press: {
      scale: 0.99,
      shift: 0
    },
    pop: {
      scale: 0.98,
      shift: 4
    },
    time: {
      fast: 160,
      pop: 240
    },
    ease: [
      0.22,
      1,
      0.36,
      1
    ],
    tab: {
      pad: 3,
      gap: 2,
      line: {
        borderWidth: 0
      },
      round: 8,
      mark: {
        borderRadius: 6
      },
      markLine: 0,
      markHeight: null
    },
    boxPad: null,
    density: "compact"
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
      bar: 0
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1
      },
      box: {
        borderWidth: 1
      },
      pop: 1,
      row: 1,
      side: 3,
      boxHead: 1
    },
    shadow: {
      control: [],
      field: [],
      box: [],
      pop: [
        [
          "0px 12px 32px 0px",
          "#00000047"
        ]
      ],
      tabMark: []
    },
    ink: {
      fillLine: "transparent",
      boxHead: "muted",
      tabList: "transparent",
      tabMark: "primary",
      tabOn: "foreground"
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.035
    },
    press: {
      scale: 1,
      shift: 0
    },
    pop: {
      scale: 1,
      shift: 4
    },
    time: {
      fast: 120,
      pop: 180
    },
    ease: [
      0.16,
      1,
      0.3,
      1
    ],
    tab: {
      pad: 0,
      gap: 0,
      line: {
        borderTopWidth: 0,
        borderEndWidth: 0,
        borderBottomWidth: 1,
        borderStartWidth: 0
      },
      round: 0,
      mark: {
        borderRadius: 0
      },
      markLine: 0,
      markHeight: 3
    },
    boxPad: null,
    density: "regular"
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
      bar: 999
    },
    line: {
      control: 1,
      field: {
        borderWidth: 1
      },
      box: {
        borderWidth: 1
      },
      pop: 1,
      row: 1,
      side: 0,
      boxHead: 0
    },
    shadow: {
      control: [
        [
          "0px 1px 3px 0px",
          "#1e143c14"
        ]
      ],
      field: [],
      box: [
        [
          "0px 2px 10px 0px",
          "#1e143c0d"
        ]
      ],
      pop: [
        [
          "0px 8px 28px 0px",
          "#1e143c29"
        ]
      ],
      tabMark: [
        [
          "0px 1px 2px 0px",
          "#0000001f"
        ]
      ]
    },
    ink: {
      fillLine: "transparent",
      boxHead: "transparent",
      tabList: "muted",
      tabMark: "card",
      tabOn: "foreground"
    },
    letters: {
      label: "700",
      title: "800",
      track: -0.03
    },
    press: {
      scale: 0.97,
      shift: 0
    },
    pop: {
      scale: 0.96,
      shift: 6
    },
    time: {
      fast: 160,
      pop: 200
    },
    ease: [
      0.23,
      1,
      0.32,
      1
    ],
    tab: {
      pad: 4,
      gap: 2,
      line: {
        borderWidth: 0
      },
      round: 999,
      mark: {
        borderRadius: 999
      },
      markLine: 0,
      markHeight: null
    },
    boxPad: null,
    density: "regular"
  }
};

export const COLOURS: Record<StyleId, Record<"light" | "dark", Record<Exclude<Colour, AccentColour>, string>>> = {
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
      secondary: "#22426f",
      secondaryForeground: "#ffffff",
      border: "#e6dcc9",
      input: "#94896f",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#213e66",
      destructivePress: "#f5ccc8",
      switchOff: "#a69d88"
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
      secondary: "#33527f",
      secondaryForeground: "#ffffff",
      border: "#343b47",
      input: "#7c8594",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#45618a",
      destructivePress: "#5d2a2d",
      switchOff: "#6a7280"
    }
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
      secondary: "#dde1e7",
      secondaryForeground: "#1b2530",
      border: "#cbd0d7",
      input: "#7b838e",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#c6cad0",
      destructivePress: "#f5ccc8",
      switchOff: "#9198a1"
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
      secondary: "#2d343f",
      secondaryForeground: "#e8ebef",
      border: "#2e353f",
      input: "#717a87",
      cardForeground: "#e8ebef",
      popoverForeground: "#e8ebef",
      accentForeground: "#e8ebef",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#3d444f",
      destructivePress: "#5d2a2d",
      switchOff: "#5f6773"
    }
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
      secondary: "#ffffff",
      secondaryForeground: "#15181e",
      border: "#dedcd6",
      input: "#767c86",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#e4e5e6",
      destructivePress: "#f5ccc8",
      switchOff: "#8d929b"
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
      secondary: "#111317",
      secondaryForeground: "#f7f3ea",
      border: "#30353e",
      input: "#7f8794",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#232528",
      destructivePress: "#5d2a2d",
      switchOff: "#69707b"
    }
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
      secondary: "#f5c400",
      secondaryForeground: "#15181e",
      border: "#15181e",
      input: "#15181e",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#dbb11c",
      destructivePress: "#f5ccc8",
      switchOff: "#383b40"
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
      secondary: "#f5c400",
      secondaryForeground: "#15181e",
      border: "#cfc9bb",
      input: "#cfc9bb",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#f5c93e",
      destructivePress: "#5d2a2d",
      switchOff: "#aeaba4"
    }
  },
  space: {
    light: {
      edge: "#d2c4ba",
      background: "#faf6f4",
      foreground: "#211a17",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#f3ece7",
      mutedForeground: "#5b514b",
      accent: "#efe5df",
      secondary: "#ebe0d9",
      secondaryForeground: "#211a17",
      border: "#e2d6ce",
      input: "#897b73",
      cardForeground: "#211a17",
      popoverForeground: "#211a17",
      accentForeground: "#211a17",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#d4cac3",
      destructivePress: "#f5ccc8",
      switchOff: "#9d918b"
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
      secondary: "#332b28",
      secondaryForeground: "#f6f1ee",
      border: "#362e2b",
      input: "#827670",
      cardForeground: "#f6f1ee",
      popoverForeground: "#f6f1ee",
      accentForeground: "#f6f1ee",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#443c39",
      destructivePress: "#5d2a2d",
      switchOff: "#6e645f"
    }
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
      secondary: "#cfd7dc",
      secondaryForeground: "#11161b",
      border: "#bfc8ce",
      input: "#6b767f",
      cardForeground: "#11161b",
      popoverForeground: "#11161b",
      accentForeground: "#11161b",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#b9c1c6",
      destructivePress: "#f5ccc8",
      switchOff: "#828c94"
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
      secondary: "#262c33",
      secondaryForeground: "#eef1f2",
      border: "#2e353d",
      input: "#79838d",
      cardForeground: "#eef1f2",
      popoverForeground: "#eef1f2",
      accentForeground: "#eef1f2",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#373d44",
      destructivePress: "#5d2a2d",
      switchOff: "#656e77"
    }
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
      secondary: "#22426f",
      secondaryForeground: "#ffffff",
      border: "#e0d5c0",
      input: "#8a8171",
      cardForeground: "#15181e",
      popoverForeground: "#15181e",
      accentForeground: "#15181e",
      success: "#1f6f6c",
      successSoft: "#ddeeea",
      warning: "#9a3f06",
      warningSoft: "#fce6d2",
      info: "#22426f",
      infoSoft: "#e1e9f4",
      destructive: "#b3141c",
      destructiveSoft: "#fbe2e0",
      drop: "#15181e",
      secondaryPress: "#213e66",
      destructivePress: "#f5ccc8",
      switchOff: "#9e9789"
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
      secondary: "#2d4d7b",
      secondaryForeground: "#ffffff",
      border: "#3a404c",
      input: "#7e8591",
      cardForeground: "#f7f3ea",
      popoverForeground: "#f7f3ea",
      accentForeground: "#f7f3ea",
      success: "#6ccbc2",
      successSoft: "#1b3a39",
      warning: "#ff9a4d",
      warningSoft: "#45290f",
      info: "#8db4e8",
      infoSoft: "#1f3250",
      destructive: "#ff8a85",
      destructiveSoft: "#4a1f22",
      drop: "#0a0d14",
      secondaryPress: "#405d86",
      destructivePress: "#5d2a2d",
      switchOff: "#6b727d"
    }
  }
};

export const ACCENTS: Record<AccentId, Record<"light" | "dark", Record<AccentColour, string>>> = {
  red: {
    light: {
      primary: "#d8141c",
      primaryHover: "#bc1018",
      primaryForeground: "#ffffff",
      link: "#b3141c",
      ring: "#b3141c"
    },
    dark: {
      primary: "#ff5a55",
      primaryHover: "#ff7772",
      primaryForeground: "#15181e",
      link: "#ff8a85",
      ring: "#ff8a85"
    }
  },
  navy: {
    light: {
      primary: "#22426f",
      primaryHover: "#183254",
      primaryForeground: "#ffffff",
      link: "#22426f",
      ring: "#22426f"
    },
    dark: {
      primary: "#8db4e8",
      primaryHover: "#a6c5ef",
      primaryForeground: "#15181e",
      link: "#9bbeec",
      ring: "#9bbeec"
    }
  },
  teal: {
    light: {
      primary: "#1f6f6c",
      primaryHover: "#175653",
      primaryForeground: "#ffffff",
      link: "#1b625f",
      ring: "#1b625f"
    },
    dark: {
      primary: "#6ccbc2",
      primaryHover: "#88d8d0",
      primaryForeground: "#15181e",
      link: "#6ccbc2",
      ring: "#6ccbc2"
    }
  },
  orange: {
    light: {
      primary: "#f26a14",
      primaryHover: "#ff8231",
      primaryForeground: "#15181e",
      link: "#9a3f06",
      ring: "#9a3f06"
    },
    dark: {
      primary: "#ff9a4d",
      primaryHover: "#ffaf70",
      primaryForeground: "#15181e",
      link: "#ff9a4d",
      ring: "#ff9a4d"
    }
  }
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
    fsSmall: 12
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
    fsSmall: 12.5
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
    fsSmall: 13
  }
};
