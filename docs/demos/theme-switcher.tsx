import * as React from "react";
import { type Theme, ThemeSwitcher, useResolvedTheme } from "@/registry/paradise/ui/theme-switcher";

export default function Demo() {
  const [theme, setTheme] = React.useState<Theme>("system");
  const mode = useResolvedTheme(theme);
  return (
    <div className="flex flex-col items-start gap-3">
      <ThemeSwitcher value={theme} onValueChange={setTheme} />
      <ThemeSwitcher
        iconOnly
        size="sm"
        label="Theme, small"
        value={theme}
        onValueChange={setTheme}
      />
      <p className="m-0 text-muted-foreground">The page would be {mode}.</p>
    </div>
  );
}
