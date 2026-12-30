import { IconCheck, IconCopy } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

/** Copies on an address without https as well, where the clipboard of the browser is closed. */
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = Object.assign(document.createElement("textarea"), { value: text });
    document.body.append(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}
export function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = React.useState(false);
  return (
    <IconButton
      size="icon-sm"
      label={done ? "Copied" : label}
      onClick={() => {
        void copy(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        });
      }}
    >
      {done ? <IconCheck className="text-success" /> : <IconCopy />}
    </IconButton>
  );
}
const WORDS =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|`[^`]*`)|\b(import|from|export|default|function|const|return|type|as|await|async|new|typeof|void|if)\b|(<\/?[A-Z][\w.]*|<\/?[a-z][\w-]*(?=[\s/>])|\/?>)|(?<=\s)([a-zA-Z-]+)(?==)/g;
/** Just enough colour to find one's way. */
function paint(code: string) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of code.matchAll(WORDS)) {
    if (m.index > at) out.push(code.slice(at, m.index));
    const tone = m[1]
      ? "text-muted-foreground italic"
      : m[2]
        ? "text-success"
        : m[3]
          ? "text-link"
          : m[4]
            ? "text-info"
            : "text-warning";
    out.push(
      <span key={m.index} className={tone}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  out.push(code.slice(at));
  return out;
}
export function Code({
  code,
  plain = false,
  title,
  className,
}: {
  code: string;
  plain?: boolean;
  title?: string;
  className?: string;
}) {
  const text = code.trimEnd();
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[min(var(--r-box),14px)] border border-edge bg-card",
        className,
      )}
    >
      {title && (
        <p className="border-b border-border px-4 py-2 font-mono text-xs text-muted-foreground">
          {title}
        </p>
      )}
      <div className="flex items-start">
        {/* A box that scrolls has to be reachable with the keys. */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
        <pre
          tabIndex={0}
          className="m-0 max-h-112 min-w-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <code>{plain ? text : paint(text)}</code>
        </pre>
        <span className="p-1.5">
          <Copy text={text} label="Copy the code" />
        </span>
      </div>
    </div>
  );
}
const RUN = {
  pnpm: "pnpm dlx shadcn@latest",
  npm: "npx shadcn@latest",
  bun: "bunx --bun shadcn@latest",
} as const;
type Tool = keyof typeof RUN;
const Context = React.createContext<[Tool, (t: Tool) => void]>(["pnpm", () => undefined]);
export function ToolProvider({ children }: { children: React.ReactNode }) {
  const [tool, set] = React.useState<Tool>(
    () => (localStorage.getItem("paradise-ui-tool") as Tool | null) ?? "pnpm",
  );
  const value = React.useMemo<[Tool, (t: Tool) => void]>(
    () => [
      tool,
      (t) => {
        localStorage.setItem("paradise-ui-tool", t);
        set(t);
      },
    ],
    [tool],
  );
  return <Context value={value}>{children}</Context>;
}
export function ToolPicker() {
  const [tool, setTool] = React.use(Context);
  return (
    <SegmentedControl
      size="sm"
      label="Package manager"
      value={tool}
      onValueChange={setTool}
      options={(Object.keys(RUN) as Tool[]).map((value) => ({ value, label: value }))}
    />
  );
}
/** A command of shadcn for the tool someone uses. `run` is what comes after `shadcn@latest`, `bare` leaves the picker out. */
export function Command({ run, bare = false }: { run: string; bare?: boolean }) {
  const [tool] = React.use(Context);
  const line = `${RUN[tool]} ${run}`;
  return (
    <div
      data-command={line}
      className="flex flex-wrap items-center gap-x-2 rounded-[min(var(--r-box),14px)] border border-edge bg-card p-1.5"
    >
      {!bare && <ToolPicker />}
      <code
        className={cn(
          "min-w-0 flex-1 px-2 py-1.5 font-mono text-[13px] leading-snug wrap-anywhere",
          !bare && "max-sm:order-1 max-sm:basis-full",
        )}
      >
        {line}
      </code>
      <Copy text={line} label="Copy the command" />
    </div>
  );
}
