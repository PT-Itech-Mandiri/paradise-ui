import { SHAPES } from "../icons";
import { TAU } from "../kit";
import { markCorners } from "../mark";
import { type Contour, corners, ellipse, hole, type Point } from "../shape";
import { type Key, type Part, type Spinner, type Track, valueAt } from "./kit";
const [RED, YELLOW, STEEL, BLUE, TEAL] = [
  "#ed1c24",
  "#f5c400",
  "#9aa0a8",
  "#3f74d8",
  "#1fa3a0",
] as const;
const polar = (r: number, turn: number): Point => [
  Math.cos(turn * TAU) * r,
  Math.sin(turn * TAU) * r,
];
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const box = (x: number, y: number, w: number, h: number, r: number): Contour =>
  corners([x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]);
/** An open line along a circle. */
const bend = (r: number, from: number, to: number, x = 0, y = 0): Contour => [
  [x, y, r, r, 0, from * TAU, to * TAU],
];
const SMALL = 0.0001;
/** Goes out at the end of a round and comes back as it began, so nobody sees a drawing go back. */
const AWAY: Track = {
  what: "fade",
  keys: [
    [0, 1, "line"],
    [0.87, 1],
    [0.94, 0, "line"],
    [0.955, 0],
    [1, 1],
  ],
  rest: 1,
};
/** Stays at `v` until the drawing is out of sight, and is back at the start before it can be seen again. */
const home = (v: number, start: number): Key[] => [
  [0.95, v, "line"],
  [0.951, start, "line"],
  [1, start],
];

/** A ring as a closed line that begins at the top. */
const ringLine = (r: number): Contour => bend(r, -0.25, 0.75 - SMALL);

/** How a bolt lights up and goes out. */
const GLOW: Track = {
  what: "fade",
  keys: [
    [0, 0],
    [0.2, 1, "line"],
    [0.34, 1],
    [0.66, 0, "line"],
    [1, 0],
  ],
};
const flange: Spinner = {
  id: "flange",
  name: "Flange",
  about: "A flange turning slowly while its bolts light up one after another",
  seconds: 1.8,
  colours: [STEEL, RED, STEEL],
  parts: [
    {
      moves: [
        {
          what: "turn",
          keys: [
            [0, 0, "line"],
            [1, 60],
          ],
        },
      ],
      parts: [
        {
          shape: [
            ellipse(0, 0, 47),
            hole(0, 0, 13),
            ...times(6, (i) => hole(...polar(30, i / 6), 9)),
          ],
        },
        ...times(6, (i): Part => ({
          shape: [ellipse(...polar(30, i / 6), 9.4)],
          fill: 2,
          moves: [
            {
              what: "fade",
              // The flange turns a sixth, so each bolt ends where the next one began and has to shine alike there.
              keys: times(13, (k): Key => [
                k / 12,
                valueAt(GLOW, ((k / 12) * 5 + 6 - i) / 6),
                "line",
              ]),
              rest: i % 2 ? 0 : 1,
            },
          ],
        })),
      ],
    },
  ],
};
const wheel: Spinner = {
  id: "wheel",
  name: "Handwheel",
  about: "A handwheel given two good turns",
  seconds: 1.8,
  colours: [BLUE, RED, STEEL],
  parts: [
    {
      shape: SHAPES.wheel,
      moves: [
        {
          what: "turn",
          keys: [
            [0, 0],
            [0.46, 144],
            [0.5, 144],
            [0.96, 288],
            [1, 288],
          ],
        },
      ],
    },
  ],
};
const loop: Spinner = {
  id: "loop",
  name: "Pipe loop",
  about: "Flow going round a loop of pipe with four flanged joints",
  seconds: 1.4,
  colours: [STEEL, RED, STEEL],
  parts: [
    { shape: [ringLine(35)], line: 15, ends: true, butt: true, opacity: 0.28 },
    {
      moves: [
        {
          what: "turn",
          keys: [
            [0, 0, "line"],
            [1, 360],
          ],
        },
      ],
      parts: [{ shape: [bend(35, 0, 0.3)], line: 15, ends: true, fill: 2 }],
    },
    ...times(4, (i): Part => ({ shape: [box(21.5, -5, 27, 10, 3)], turned: 45 + i * 90 })),
  ],
};
const dots: Spinner = {
  id: "dots",
  name: "Pipe ends",
  about: "Three pipe ends that hop in turn",
  seconds: 1.2,
  colours: [RED, YELLOW, TEAL],
  parts: times(3, (i): Part => ({
    shape: [ellipse((i - 1) * 33, 8, 15), hole((i - 1) * 33, 8, 6)],
    fill: ([1, 2, 3] as const)[i]!,
    moves: [
      {
        what: "y",
        keys: [
          [0, 0, "out"],
          [0.22, -24, "in"],
          [0.46, 0, "line"],
          [1, 0],
        ],
        ahead: ((3 - i) * 0.14) % 1,
      },
    ],
  })),
};
/** How far apart the turns of the thread are, and the sides of the nut. */
const [PITCH, SIDE] = [10.4, 20] as const;
const nut: Spinner = {
  id: "nut",
  name: "Nut and bolt",
  about: "A nut running along a thread",
  seconds: 0.8,
  colours: [STEEL, RED, STEEL],
  parts: [
    {
      within: [box(-49, -11, 98, 22, 3)],
      parts: [
        {
          // One turn of the thread a round, so the next round takes over where this one ends.
          moves: [
            {
              what: "x",
              keys: [
                [0, 0, "line"],
                [1, -PITCH],
              ],
            },
          ],
          parts: times(11, (i): Part => {
            const x = -52 + i * PITCH;
            return {
              shape: [
                corners([x, -11, 1.6], [x + 6.4, -11, 1.6], [x + 9.4, 11, 1.6], [x + 3, 11, 1.6]),
              ],
            };
          }),
        },
      ],
    },
    {
      within: [box(-15, -25, 30, 50, 5)],
      parts: [
        {
          // Sides of the nut going by: one step of the strip is one side.
          moves: [
            {
              what: "y",
              keys: [
                [0, 0, "line"],
                [1, SIDE],
              ],
            },
          ],
          parts: times(4, (i): Part => ({
            shape: [box(-15, -48.2 + i * SIDE, 30, 16.4, 2)],
            fill: 2,
          })),
        },
      ],
    },
  ],
};
const gauge: Spinner = {
  id: "gauge",
  name: "Gauge",
  about: "A pressure gauge coming up to its mark",
  seconds: 2.4,
  colours: [STEEL, RED, STEEL],
  parts: [
    { shape: [bend(40, -0.625, 0.125, 0, 4)], line: 11, ends: true },
    {
      name: "seen",
      moves: [AWAY],
      parts: [
        {
          shape: [
            corners([-7.4, 5, 5], [-1.8, -29, 1.8], [1.8, -29, 1.8], [7.4, 5, 5], [0, 13, 7]),
          ],
          fill: 2,
          about: [0, 4],
          name: "needle",
          moves: [
            {
              what: "turn",
              keys: [[0, -110], [0.32, 5], [0.42, 5], [0.7, 72, "line"], ...home(72, -110)],
              rest: 45,
            },
          ],
        },
      ],
    },
    { shape: [ellipse(0, 4, 8.6)], fill: 2 },
  ],
  value: `& .needle{animation:none;transform:rotate(calc(-135deg + 270deg*var(--pm-value)));transition:transform .5s cubic-bezier(.22,1,.36,1)}& .seen{animation:none;opacity:1}`,
};
const MARK: readonly Contour[] = markCorners(80).map((p) => corners(...p));
const mark: Spinner = {
  id: "mark",
  name: "Paradise mark",
  about: "The mark drawing itself, filling and clearing again",
  seconds: 2.6,
  colours: [RED, RED, RED],
  parts: [
    {
      moves: [
        {
          what: "fade",
          keys: [
            [0, 0, "line"],
            [0.03, 1, "line"],
            [0.86, 1],
            [0.98, 0, "line"],
            [1, 0],
          ],
          rest: 1,
        },
      ],
      parts: [
        ...MARK.map((o): Part => ({
          // Closed by hand, so it is one line from its first corner back to it.
          shape: [[...o, o[0]!]],
          ends: true,
          line: 3,
          moves: [
            {
              what: "draw",
              keys: [
                [0, 0],
                [0.42, 1, "line"],
                [0.92, 1, "line"],
                [1, 1],
              ],
              rest: 1,
            },
          ],
        })),
        {
          shape: MARK,
          moves: [
            {
              what: "fade",
              keys: [
                [0, 0, "line"],
                [0.36, 0],
                [0.55, 1, "line"],
                [1, 1],
              ],
              rest: 1,
            },
          ],
        },
      ],
    },
  ],
};
/** One arm of a fitting, from the middle to a lip on the right. */
const ARM = [box(-10, -10, 50, 20, 9.9), box(35, -19, 12, 38, 4)];
const LEFT: Part[] = ARM.map((o) => ({ shape: [o], turned: 180 }));
const fitting: Spinner = {
  id: "fitting",
  box: [-53, -53, 106, 106],
  name: "Fittings",
  about: "A straight pipe that becomes an elbow, a tee and a valve",
  seconds: 3,
  colours: [RED, RED, RED],
  parts: [
    {
      moves: [
        AWAY,
        // Down a little, so the elbow and the tee stand in the middle.
        { what: "y", keys: [[0, 0, "line"], [0.08, 0], [0.22, 17, "line"], ...home(17, 0)] },
      ],
      parts: [
        ...LEFT,
        // The arm that swings up, and is the branch from then on.
        {
          moves: [
            {
              what: "turn",
              keys: [[0, 0, "line"], [0.08, 0], [0.22, -90, "line"], ...home(-90, 0)],
            },
          ],
          parts: ARM.map((o): Part => ({ shape: [o] })),
        },
        // The one that comes out where it stood, its lip opening as it does.
        {
          within: [box(-10, -30, 70, 60, 0)],
          parts: [
            {
              moves: [
                {
                  what: "x",
                  keys: [
                    [0, -48, "line"],
                    [0.36, -48],
                    [0.48, 0, "line"],
                    [1, 0],
                  ],
                  rest: 0,
                },
              ],
              parts: [
                { shape: [ARM[0]!] },
                {
                  about: [41, 0],
                  moves: [
                    {
                      what: "tall",
                      keys: [
                        [0, 0.5, "line"],
                        [0.41, 0.5],
                        [0.5, 1, "line"],
                        [1, 1],
                      ],
                      rest: 1,
                    },
                  ],
                  parts: [{ shape: [ARM[1]!] }],
                },
              ],
            },
          ],
        },
        // A stem and a wheel out of the branch make it a valve.
        {
          moves: [
            {
              what: "fade",
              keys: [[0, 0, "line"], [0.5, 0, "line"], [0.52, 1, "line"], ...home(1, 0)],
              rest: 1,
            },
            {
              what: "y",
              keys: [[0, 18, "line"], [0.58, 18, "out"], [0.7, 0, "line"], ...home(0, 18)],
              rest: 0,
            },
          ],
          parts: [
            { shape: [box(-4.4, -56, 8.8, 22, 1)] },
            {
              about: [0, -60],
              moves: [
                {
                  what: "wide",
                  keys: [[0, 0.4, "line"], [0.58, 0.4, "out"], [0.72, 1, "line"], ...home(1, 0.4)],
                  rest: 1,
                },
              ],
              parts: [{ shape: [box(-28, -65, 56, 11, 5.4)] }],
            },
          ],
        },
      ],
    },
  ],
};
const kawung: Spinner = {
  id: "kawung",
  name: "Kawung",
  about: "Four petals of the kawung batik opening and closing by twos",
  seconds: 2.4,
  colours: [RED, YELLOW, STEEL],
  parts: [
    {
      moves: [
        {
          what: "turn",
          keys: [
            [0, 0],
            [0.5, 90],
            [1, 180],
          ],
        },
      ],
      parts: times(4, (i): Part => ({
        turned: 45 + i * 90,
        moves: [],
        parts: [
          {
            moves: [
              {
                what: "size",
                keys: [
                  [0, 1],
                  [0.5, 0.56],
                  [1, 1],
                ],
                ahead: (i % 2) / 2,
                rest: 1,
              },
            ],
            about: [5, 0],
            parts: [
              { shape: [ellipse(27, 0, 22, 14.5), hole(27, 0, 9.5, 3.8)], fill: i % 2 ? 2 : 1 },
            ],
          },
        ],
      })),
    },
  ],
};
const ring: Spinner = {
  id: "ring",
  name: "Progress ring",
  about: "A round pipe filling up, to a value or for as long as it takes",
  seconds: 2.2,
  colours: [STEEL, RED, STEEL],
  parts: [
    { shape: [ringLine(39)], line: 15, ends: true, butt: true, opacity: 0.28 },
    {
      name: "spin",
      moves: [
        {
          what: "turn",
          // Fills from the top, then empties from the top: both ends only ever go forward.
          keys: [
            [0, 0],
            [0.5, 0],
            [0.58, 0],
            [1, 360],
          ],
        },
      ],
      parts: [
        {
          shape: [ringLine(39)],
          line: 15,
          ends: true,
          fill: 2,
          name: "fill",
          moves: [
            {
              what: "draw",
              keys: [
                [0, 0.02],
                [0.5, 1],
                [0.58, 1],
                [1, 0.02],
              ],
              rest: 0.6,
            },
          ],
        },
      ],
    },
  ],
  value: `& .m{animation:none;transform:none}& .fill{stroke-dashoffset:calc(1 - var(--pm-value));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}`,
};
const bar: Spinner = {
  id: "bar",
  name: "Progress bar",
  about: "A length of pipe filling up, to a value or for as long as it takes",
  seconds: 1.6,
  box: [-50, -11, 100, 22],
  colours: [STEEL, RED, STEEL],
  parts: [
    ...[-1, 1].map((s): Part => ({ shape: [box(s < 0 ? -50 : 44, -11, 6, 22, 2)] })),
    {
      within: [box(-41, -7, 82, 14, 2)],
      parts: [
        { shape: [box(-41, -7, 82, 14, 0)], opacity: 0.28 },
        {
          name: "flow",
          moves: [
            {
              what: "x",
              keys: [
                [0, -82],
                [1, 82],
              ],
              rest: -30,
            },
          ],
          parts: [{ shape: [box(-41, -7, 82, 14, 0)], fill: 2 }],
        },
      ],
    },
  ],
  value: `& .flow{animation:none;transform:translateX(calc(-82px + 82px*var(--pm-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}`,
};
export const SPINNERS: readonly Spinner[] = [
  flange,
  wheel,
  loop,
  dots,
  nut,
  gauge,
  mark,
  fitting,
  kawung,
  ring,
  bar,
];
export type { Key };
