import type { GpuiPart } from "./gpui";

export const LOADERS: Record<string, GpuiPart> = {
  "loader-bar": {
    title: "Loader bar",
    about: "A length of pipe with flow in it, or one that fills up to a value.",
    size: [660, 100],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-dots": {
    title: "Loader dots",
    about: "Three pipe ends that hop in turn.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-fitting": {
    title: "Loader fitting",
    about: "A straight pipe that becomes an elbow, a tee and a valve.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
      "The pipe is cut off along straight lines, without the small round corner.",
    ],
  },
  "loader-flange": {
    title: "Loader flange",
    about: "A flange turning slowly while its bolts light up one after another.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-gauge": {
    title: "Loader gauge",
    about: "A needle coming up to its mark, or pointing at a value.",
    size: [390, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-kawung": {
    title: "Loader kawung",
    about: "The four petals of the kawung batik, turning and opening by twos.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-loop": {
    title: "Loader loop",
    about: "Flow going round a loop of pipe with four joints.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-nut": {
    title: "Loader nut",
    about: "A nut running along a thread.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
      "The thread and the nut are cut off along straight lines, without their small round corners.",
    ],
  },
  "loader-ring": {
    title: "Loader ring",
    about: "A round pipe that fills and empties, or fills up to a value.",
    size: [390, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "loader-wheel": {
    title: "Loader wheel",
    about: "A handwheel given two good turns.",
    size: [300, 110],
    differs: [
      "How large it is comes from size(), not from a class: LoaderSize::Of takes a width of your own.",
    ],
  },
  "pipe-progress": {
    title: "Pipe progress",
    about: "A steel pipe with flanges and a sight glass that fills as the work goes on.",
    size: [496, 220],
    differs: [
      "The value goes from 0 to 1. Other words on the plate, such as tons, come from words().",
    ],
  },
  "pipe-frame": {
    title: "Pipe frame",
    about: "A panel in a frame of welded pipe, with an enamel sign on top.",
    size: [576, 400],
    differs: ["In a narrow window the sign and the padding stay as they are."],
  },
  "drawn-tick": {
    title: "Drawn tick",
    about: "A tick that is drawn from left to right.",
    size: [300, 110],
    differs: [],
  },
  glyph: {
    title: "Glyph",
    about: "Our own icons for what we sell and what a yard needs, outlined and filled.",
    size: [640, 220],
    differs: [],
  },
  "count-up": {
    title: "Count up",
    about: "A number on wheels, as on a meter.",
    size: [576, 250],
    differs: [
      "It starts when it is first drawn, not when it is scrolled into sight.",
      "The wheels are not faded at their top and bottom.",
      "The number is set with decimals(), marks(), before(), after() and percent(), not with the formats of a locale.",
    ],
  },
};
