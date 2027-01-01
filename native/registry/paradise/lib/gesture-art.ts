/** Small drawings for the examples of the things one throws away and of the stories. No files to load. */
const C = { cream: "#F7ECD8", red: "#CF3F2E", gold: "#E8AA32", ink: "#23222B" };
const picture = (ground: string, drawing: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 116"><rect width="100" height="116" fill="${ground}"/>${drawing}</svg>`)}`;
export const DRAWINGS = [
  {
    id: "lighthouse",
    name: "Lighthouse",
    src: picture(
      "#25395F",
      `<path fill="${C.cream}" d="M40 42h20l7 60H33z"/><path fill="${C.red}" d="M38 58h24l2 14H36zM35 86h30l2 16H33zM38 30h24l-12-12z"/><path fill="${C.gold}" d="M43 30h14v12H43z"/>`,
    ),
  },
  {
    id: "whale",
    name: "Whale",
    src: picture(
      "#9CC5C9",
      `<path fill="#25395F" d="M12 68c0-30 56-34 62 0l14-14-2-12 10 8 4-6c2 14-8 16-10 30-6 30-78 30-78-6z"/><circle cx="30" cy="66" r="4" fill="${C.cream}"/>`,
    ),
  },
  {
    id: "boat",
    name: "Sailing boat",
    src: picture(
      "#EBAE9B",
      `<circle cx="50" cy="50" r="32" fill="${C.gold}"/><path fill="${C.cream}" d="M48 18v62H22z"/><path fill="${C.red}" d="M53 34v46h22z"/><path fill="${C.ink}" d="M18 82h64l-10 14H28z"/><path fill="#25395F" d="M0 94h100v22H0z"/>`,
    ),
  },
  {
    id: "moon",
    name: "Moon",
    src: picture(
      "#182643",
      `<circle cx="50" cy="48" r="28" fill="${C.cream}"/><circle cx="64" cy="40" r="24" fill="#182643"/><path fill="#34512F" d="M0 96q50-26 100 0v20H0z"/><circle cx="20" cy="24" r="2" fill="${C.cream}"/><circle cx="82" cy="70" r="2" fill="${C.cream}"/>`,
    ),
  },
  {
    id: "tulip",
    name: "Tulip",
    src: picture(
      C.cream,
      `<path fill="${C.red}" d="M32 30l10 10 8-14 8 14 10-10c6 44-42 44-36 0z"/><path stroke="#34512F" stroke-width="5" fill="none" d="M50 62v40M50 92q-18-2-20-20M50 86q18-2 20-20"/>`,
    ),
  },
  {
    id: "comet",
    name: "Comet",
    src: picture(
      "#25395F",
      `<path fill="#9CC5C9" d="M12 96l50-52 10 10z"/><circle cx="68" cy="44" r="15" fill="${C.gold}"/><circle cx="22" cy="28" r="2.5" fill="${C.cream}"/><circle cx="84" cy="90" r="2.5" fill="${C.cream}"/>`,
    ),
  },
  {
    id: "kite",
    name: "Kite",
    src: picture(
      "#54774A",
      `<path fill="${C.cream}" d="M52 14l24 30-24 38-24-38z"/><path fill="${C.red}" d="M52 14l24 30H52zM52 44v38L28 44z"/><path stroke="${C.ink}" stroke-width="2" fill="none" d="M52 82q-16 10 0 18t-8 14"/>`,
    ),
  },
] as const;
