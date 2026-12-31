/** The Tabler icons the parts themselves need, version 3.64.0, MIT License. Yours may come from any set that takes `color` and `size`. */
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
export const IconAlertTriangle = drawn("M12 9v4M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0M12 16h.01");
export const IconArrowLeft = drawn("M5 12l14 0M5 12l6 6M5 12l6 -6");
export const IconCheck = drawn("M5 12l5 5l10 -10");
export const IconChevronDown = drawn("M6 9l6 6l6 -6");
export const IconChevronRight = drawn("M9 6l6 6l-6 6");
export const IconCircleCheck = drawn("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 12l2 2l4 -4");
export const IconInfoCircle = drawn("M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0M12 9h.01M11 12h1v4h1");
export const IconInbox = drawn("M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12M4 13h3l3 3h4l3 -3h3");
export const IconLoader2 = drawn("M12 3a9 9 0 1 0 9 9");
export const IconMinus = drawn("M5 12l14 0");
export const IconSearch = drawn("M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M21 21l-6 -6");
export const IconX = drawn("M18 6l-12 12M6 6l12 12");
export const IconXboxX = drawn("M12 21a9 9 0 0 0 9 -9a9 9 0 0 0 -9 -9a9 9 0 0 0 -9 9a9 9 0 0 0 9 9M9 8l6 8M15 8l-6 8");
