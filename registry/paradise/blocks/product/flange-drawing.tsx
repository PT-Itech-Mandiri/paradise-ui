const TAU = Math.PI * 2;
/** The flange from the front, or cut in half, drawn from its measures. */
export function FlangeDrawing({
  size,
  side,
}: {
  size: { nps: string; od: number; thick: number; hub: number; holes: number };
  side: boolean;
}) {
  const R = 118;
  const k = R / (size.od / 2);
  const hub = (size.hub / 2) * k;
  const bore = hub * 0.76;
  const face = hub + (R - hub) * 0.3;
  const circle = hub + (R - hub) * 0.62;
  const hole = Math.min((R - face) * 0.2, 11);
  const line = { fill: "none", stroke: "var(--muted-foreground)", strokeWidth: 1 };
  const t = size.thick * k * 1.5;
  return (
    <svg
      viewBox="-190 -150 380 300"
      className="h-auto w-full"
      role="img"
      aria-label={`Weld neck flange ${size.nps}, ${size.od} millimetres across, ${size.holes} holes`}
    >
      <defs>
        <linearGradient id="steel-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dfe4ea" />
          <stop offset="0.45" stopColor="#aeb6c0" />
          <stop offset="1" stopColor="#808995" />
        </linearGradient>
        <linearGradient id="steel-hub" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e9edf1" />
          <stop offset="1" stopColor="#8a939f" />
        </linearGradient>
        <pattern
          id="cut"
          width="6"
          height="6"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <rect width="6" height="6" fill="#c9ced6" />
          <path d="M0 0V6" stroke="#6f7884" strokeWidth="1.6" />
        </pattern>
      </defs>
      {side ? (
        <g stroke="#4d5661" strokeWidth="1.2" strokeLinejoin="round">
          <rect x={-60} y={-bore} width={130} height={bore * 2} fill="var(--muted)" stroke="none" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(1 ${s})`}>
              <path
                d={`M-60 ${bore}V${face}H-54V${R}H${-54 + t}V${hub * 1.22}L70 ${hub}V${bore}Z`}
                fill="url(#cut)"
              />
              <rect x={-54} y={circle - hole} width={t} height={hole * 2} fill="var(--card)" />
            </g>
          ))}
          <path d="M-100 0H110" stroke="var(--muted-foreground)" strokeDasharray="12 4 2 4" />
        </g>
      ) : (
        <g>
          <circle r={R} fill="url(#steel-face)" stroke="#69727e" />
          <circle r={face} fill="#c6ccd4" stroke="#7b8490" />
          {[0.93, 0.86].map((r) => (
            <circle key={r} r={hub + (face - hub) * r} fill="none" stroke="#a5adb8" />
          ))}
          <circle r={hub} fill="url(#steel-hub)" stroke="#69727e" />
          <circle r={bore} fill="var(--card)" stroke="#69727e" />
          <circle r={circle} {...line} strokeDasharray="9 4 2 4" />
          {Array.from({ length: size.holes }, (_, i) => {
            const a = ((i + 0.5) / size.holes) * TAU;
            return (
              <circle
                key={a}
                cx={Math.cos(a) * circle}
                cy={Math.sin(a) * circle}
                r={hole}
                fill="var(--card)"
                stroke="#69727e"
              />
            );
          })}
        </g>
      )}
      <g {...line}>
        <path
          d={`M${side ? -54 : 0} ${-R}H160M${side ? -54 : 0} ${R}H160M152 ${-R + 3}V${R - 3}`}
          opacity={0.75}
        />
        <path d={`M149 ${-R + 9}l3-8 3 8M149 ${R - 9}l3 8 3-8`} />
      </g>
      <text
        x={164}
        y={4}
        fontSize={13}
        fontWeight={700}
        fill="var(--foreground)"
        textAnchor="middle"
        transform="rotate(90 164 4)"
      >
        {size.od}
      </text>
    </svg>
  );
}
