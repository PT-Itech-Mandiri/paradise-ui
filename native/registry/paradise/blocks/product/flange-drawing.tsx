import Svg, { Circle, Defs, G, Path, Pattern, Rect, Text } from "react-native-svg";
import { useTheme } from "@/registry/paradise/lib/theme";

const TAU = Math.PI * 2;
/** The flange from the front, or cut in half, drawn from its measures. */
export function FlangeDrawing({
  size,
  side,
}: {
  size: { nps: string; od: number; thick: number; hub: number; holes: number };
  side: boolean;
}) {
  const { colors } = useTheme();
  const R = 118;
  const k = R / (size.od / 2);
  const hub = (size.hub / 2) * k;
  const bore = hub * 0.76;
  const face = hub + (R - hub) * 0.3;
  const circle = hub + (R - hub) * 0.62;
  const hole = Math.min((R - face) * 0.2, 11);
  const line = { fill: "none", stroke: colors.mutedForeground, strokeWidth: 1 };
  const t = size.thick * k * 1.5;
  return (
    <Svg
      viewBox="-190 -150 380 300"
      width="100%"
      style={{ aspectRatio: 380 / 300, maxHeight: 420 }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Weld neck flange ${size.nps}, ${size.od} millimetres across, ${size.holes} holes`}
    >
      <Defs>
        <Pattern
          id="cut"
          width="6"
          height="6"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <Rect width="6" height="6" fill="#c9ced6" />
          <Path d="M0 0V6" stroke="#6f7884" strokeWidth="1.6" />
        </Pattern>
      </Defs>
      {side ? (
        <G stroke="#4d5661" strokeWidth="1.2" strokeLinejoin="round">
          <Rect x={-60} y={-bore} width={130} height={bore * 2} fill={colors.muted} stroke="none" />
          {[-1, 1].map((s) => (
            <G key={s} transform={`scale(1 ${s})`}>
              <Path
                d={`M-60 ${bore}V${face}H-54V${R}H${-54 + t}V${hub * 1.22}L70 ${hub}V${bore}Z`}
                fill="url(#cut)"
              />
              <Rect x={-54} y={circle - hole} width={t} height={hole * 2} fill={colors.card} />
            </G>
          ))}
          <Path d="M-100 0H110" stroke={colors.mutedForeground} strokeDasharray="12 4 2 4" />
        </G>
      ) : (
        <G>
          <Circle r={R} fill="#a3acb7" stroke="#69727e" />
          <Circle r={face} fill="#c6ccd4" stroke="#7b8490" />
          {[0.93, 0.86].map((r) => (
            <Circle key={r} r={hub + (face - hub) * r} fill="none" stroke="#a5adb8" />
          ))}
          <Circle r={hub} fill="#b1b9c3" stroke="#69727e" />
          <Circle r={bore} fill={colors.card} stroke="#69727e" />
          <Circle r={circle} {...line} strokeDasharray="9 4 2 4" />
          {Array.from({ length: size.holes }, (_, i) => {
            const a = ((i + 0.5) / size.holes) * TAU;
            return (
              <Circle
                key={a}
                cx={Math.cos(a) * circle}
                cy={Math.sin(a) * circle}
                r={hole}
                fill={colors.card}
                stroke="#69727e"
              />
            );
          })}
        </G>
      )}
      <G {...line}>
        <Path
          d={`M${side ? -54 : 0} ${-R}H160M${side ? -54 : 0} ${R}H160M152 ${-R + 3}V${R - 3}`}
          opacity={0.75}
        />
        <Path d={`M149 ${-R + 9}l3-8 3 8M149 ${R - 9}l3 8 3-8`} />
      </G>
      <Text
        x={164}
        y={4}
        fontSize={13}
        fontWeight="700"
        fill={colors.foreground}
        textAnchor="middle"
        transform="rotate(90 164 4)"
      >
        {size.od}
      </Text>
    </Svg>
  );
}
