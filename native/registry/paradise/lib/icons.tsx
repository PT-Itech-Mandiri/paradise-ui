/** The Tabler icons the parts and their examples need, version 3.64.0, MIT License. Yours may come from any set that takes `color` and `size`. */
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
export const IconAlertCircle = drawn("M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0M12 8v4M12 16h.01");
export const IconAlertTriangle = drawn(
  "M12 9v4M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0M12 16h.01",
);
export const IconArrowLeft = drawn("M5 12l14 0M5 12l6 6M5 12l6 -6");
export const IconArrowRight = drawn("M5 12l14 0M13 18l6 -6M13 6l6 6");
export const IconBox = drawn(
  "M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5M12 12l8 -4.5M12 12l0 9M12 12l-8 -4.5",
);
export const IconCheck = drawn("M5 12l5 5l10 -10");
export const IconChevronDown = drawn("M6 9l6 6l6 -6");
export const IconChevronRight = drawn("M9 6l6 6l-6 6");
export const IconCircleCheck = drawn("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 12l2 2l4 -4");
export const IconFile = drawn(
  "M14 3v4a1 1 0 0 0 1 1h4M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2",
);
export const IconInfoCircle = drawn("M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0M12 9h.01M11 12h1v4h1");
export const IconInbox = drawn(
  "M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12M4 13h3l3 3h4l3 -3h3",
);
export const IconLoader2 = drawn("M12 3a9 9 0 1 0 9 9");
export const IconMessage = drawn(
  "M8 9h8M8 13h6M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12",
);
export const IconMinus = drawn("M5 12l14 0");
export const IconPlus = drawn("M12 5l0 14M5 12l14 0");
export const IconSearch = drawn("M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M21 21l-6 -6");
export const IconX = drawn("M18 6l-12 12M6 6l12 12");
export const IconXboxX = drawn(
  "M12 21a9 9 0 0 0 9 -9a9 9 0 0 0 -9 -9a9 9 0 0 0 -9 9a9 9 0 0 0 9 9M9 8l6 8M15 8l-6 8",
);
