import { IconMoon, IconSun } from "@tabler/icons-react";
import * as React from "react";
import { LookProvider, useLook } from "@/registry/paradise/lib/theme-switch";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { SelectField } from "@/registry/paradise/ui/select";
import { ACCENT_IDS, STYLE_IDS } from "@/themes/colours";
import { DENSITY_IDS, STYLES } from "@/themes/shape";

export const KEY = "paradise-ui";
const FONTS = [
  { value: "jakarta", label: "Jakarta" },
  { value: "geist", label: "Geist" },
  { value: "bricolage", label: "Bricolage" },
] as const;
type FontId = (typeof FONTS)[number]["value"];
const Font = React.createContext<[FontId, (f: FontId) => void]>(["jakarta", () => undefined]);
/** The look of the showcase, and its letters. Pages in a frame follow through the storage of the browser. */
export function Look({ children }: { children: React.ReactNode }) {
  const [font, set] = React.useState<FontId>(
    () => (localStorage.getItem(`${KEY}-font`) as FontId | null) ?? "jakarta",
  );
  React.useLayoutEffect(() => {
    document.documentElement.dataset.font = font;
    localStorage.setItem(`${KEY}-font`, font);
  }, [font]);
  React.useEffect(() => {
    const other = (e: StorageEvent) =>
      e.key === `${KEY}-font` && e.newValue && set(e.newValue as FontId);
    addEventListener("storage", other);
    return () => removeEventListener("storage", other);
  }, []);
  return (
    <LookProvider remember={KEY}>
      <Font value={React.useMemo(() => [font, set], [font])}>
        <Follow />
        {children}
      </Font>
    </LookProvider>
  );
}
function Follow() {
  const { setLook } = useLook();
  React.useEffect(() => {
    const other = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue)
        setLook(JSON.parse(e.newValue) as Parameters<typeof setLook>[0]);
    };
    addEventListener("storage", other);
    return () => removeEventListener("storage", other);
  }, [setLook]);
  return null;
}
const DOT = { red: "#d8141c", navy: "#22426f", teal: "#1f6f6c", orange: "#f26a14" };
const cap = (s: string) => s.slice(0, 1).toUpperCase() + s.slice(1);
export function LookBar() {
  const { look, setLook } = useLook();
  const [font, setFont] = React.use(Font);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SelectField
        size="sm"
        className="w-28"
        aria-label="Style"
        value={look.style}
        onValueChange={(style) => style && setLook({ style })}
        options={STYLE_IDS.map((value) => ({ value, label: STYLES[value].name }))}
      />
      <div role="radiogroup" aria-label="Accent" className="flex items-center gap-1">
        {ACCENT_IDS.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={look.accent === a}
            aria-label={cap(a)}
            onClick={() => setLook({ accent: a })}
            className="flex size-7 cursor-pointer items-center justify-center rounded-full outline-ring focus-visible:outline-2 aria-checked:shadow-[inset_0_0_0_2px_var(--foreground)]"
          >
            <span className="size-4 rounded-full" style={{ background: DOT[a] }} />
          </button>
        ))}
      </div>
      <SelectField
        size="sm"
        className="w-30 max-lg:hidden"
        aria-label="Density"
        value={look.density ?? "own"}
        onValueChange={(d) => setLook({ density: d === "own" || !d ? null : d })}
        options={[
          { value: "own" as const, label: "Its density" },
          ...DENSITY_IDS.map((value) => ({ value, label: cap(value) })),
        ]}
      />
      <SelectField
        size="sm"
        className="w-28 max-lg:hidden"
        aria-label="Letters"
        value={font}
        onValueChange={(f) => f && setFont(f)}
        options={FONTS}
      />
      <IconButton
        size="icon-sm"
        label={look.mode === "dark" ? "Light" : "Dark"}
        onClick={() => setLook({ mode: look.mode === "dark" ? "light" : "dark" })}
      >
        {look.mode === "dark" ? <IconSun /> : <IconMoon />}
      </IconButton>
    </div>
  );
}
