"use client";
import * as React from "react";

/**
 * Work behind a button, and how it ended: `const save = useWork(() => api.save())`, then
 * `<Button state={save.state} onClick={save.run}>`. A second press while it runs does nothing. `rest` is how long the tick or the
 * cross stays.
 */
export function useWork(work: () => Promise<unknown>, { rest = 1300 } = {}) {
  const [state, setState] = React.useState<"idle" | "loading" | "done" | "error">("idle");
  const busy = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    clearTimeout(timer.current);
    setState("loading");
    const end = await work().then(
      () => "done" as const,
      () => "error" as const,
    );
    busy.current = false;
    setState(end);
    timer.current = setTimeout(() => setState("idle"), rest);
  };
  return { state, run };
}
