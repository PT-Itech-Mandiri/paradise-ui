"use client";
import { IconFileText, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useValue } from "@/registry/paradise/lib/drag";
import { Turn, useOrder } from "@/registry/paradise/lib/motion";
import { housing, plate, ring, slot } from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

const size = (n: number) =>
  n < 1e6 ? `${Math.max(1, Math.round(n / 1000))} KB` : `${(n / 1e6).toFixed(1)} MB`;
/** Every sheet lies a little askew, always the same way for the same place. */
const askew = (i: number) => [((i * 37) % 11) - 5, (((i * 53) % 9) - 4) * 0.45] as const;
/** A number for each file, so two with one name are two, and a sheet stays the same one when another goes. */
const numbers = new WeakMap<File, number>();
let count = 0;
const numberOf = (f: File) => {
  const n = numbers.get(f) ?? count++;
  numbers.set(f, n);
  return n;
};
/** Those that lie in a tray already do not fall into it a second time. */
const landed = new WeakSet<File>();

/** A sheet that falls into the tray, and is lifted out of it again. Paper stays light in the dark, or nobody would see it. */
function Sheet({
  file,
  at,
  top,
  out,
  onGone,
}: {
  file: File;
  at: number;
  top: boolean;
  out: boolean;
  onGone: () => void;
}) {
  const paper = React.useRef<HTMLSpanElement>(null);
  const [x, turn] = askew(numberOf(file));
  const paint = () => {
    if (!paper.current) return;
    const up = Math.max(0, -fall.at);
    paper.current.style.transform = `translate3d(${x}px, ${(-up * 120 - pile.at * 3).toFixed(2)}px, 0) rotate(${(turn - up * 5).toFixed(2)}deg)`;
    paper.current.style.opacity = Math.min(1, Math.max(0, (1 - up) * 3)).toFixed(3);
    if (out && up > 0.98) onGone();
  };
  const pile = useSpring(at, SPRINGS.follow, () => paint());
  const fall = useSpring(landed.has(file) ? 0 : -1, { stiffness: 260, damping: 19 }, () => paint());
  React.useEffect(() => pile.to(at), [at, pile]);
  React.useEffect(() => {
    landed.add(file);
    fall.to(out ? -1 : 0, { set: out ? SPRINGS.follow : { stiffness: 260, damping: 19 } });
  }, [out, fall, file]);
  return (
    <span
      ref={paper}
      aria-hidden
      data-sheet={out ? "out" : ""}
      className="absolute inset-x-7 bottom-[-22px] flex h-[104px] flex-col gap-2 rounded-t-[3px] bg-card px-3.5 pt-3 text-card-foreground shadow-[0_0_3px_rgb(0_0_0/0.28)] dark:bg-[#d8d2c5] dark:text-[#28241e] dark:shadow-[0_0_4px_rgb(0_0_0/0.7)]"
    >
      {top && (
        <>
          <span className="flex items-center gap-2">
            <IconFileText className="size-4.5 shrink-0" stroke={2} />
            <span className="truncate text-[13px] font-bold">{file.name}</span>
          </span>
          <span className="flex flex-col gap-1.5">
            <span className="w-full h-[3px] rounded-full bg-border dark:bg-[#a79f8e]" />
            <span className="w-4/5 h-[3px] rounded-full bg-border dark:bg-[#a79f8e]" />
          </span>
        </>
      )}
    </span>
  );
}

/**
 * An in-tray for files. Hold them over it and its front leans open, let go and the sheets fall in, one on the other. A
 * click opens the usual window. The names stand under it, each with a way out.
 */
export function PaperTray({
  label,
  hint = "Drop files here, or click",
  value: given,
  defaultValue = [],
  onValueChange,
  accept,
  max = 10,
  disabled = false,
  className,
}: {
  label: string;
  hint?: string;
  value?: readonly File[];
  defaultValue?: readonly File[];
  onValueChange?: (files: readonly File[]) => void;
  /** As on a file field: ".pdf,image/*". */
  accept?: string;
  max?: number;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [files, set] = useValue<readonly File[]>(given, defaultValue, onValueChange);
  const [over, setOver] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const front = React.useRef<HTMLSpanElement>(null);
  const list = useOrder<HTMLUListElement>(files);
  // What lies there when the page opens lies there. What is taken out is seen until it is gone.
  React.useState(() => {
    for (const f of files) landed.add(f);
  });
  const [had, setHad] = React.useState(files);
  const [lifted, setLifted] = React.useState<readonly File[]>([]);
  if (had !== files) {
    setHad(files);
    setLifted((l) => [...new Set([...l, ...had.slice(-5)])].filter((f) => !files.includes(f)));
  }
  const field = React.useRef<HTMLInputElement>(null);
  const inside = React.useRef(0);
  const play = useFeel();
  const lean = useSpring(0, { stiffness: 420, damping: 20 }, (at) => {
    if (front.current)
      front.current.style.transform = `perspective(500px) rotateX(${(-at * 34).toFixed(2)}deg) translate3d(0, ${(at * 4).toFixed(2)}px, 0)`;
  });
  React.useEffect(() => lean.to(over ? 1 : 0), [over, lean]);
  const fits = (f: File) =>
    !accept ||
    accept.split(",").some((raw) => {
      const a = raw.trim().toLowerCase();
      return a.startsWith(".")
        ? f.name.toLowerCase().endsWith(a)
        : a.endsWith("/*")
          ? f.type.startsWith(a.slice(0, -1))
          : f.type === a;
    });
  const add = (list: FileList | null) => {
    const all = [...(list ?? [])];
    const good = all.filter(fits).slice(0, max - files.length);
    const left = all.length - good.length;
    if (good.length) {
      set([...files, ...good]);
      play("paper");
      lean.to(0, { kick: 9 });
    } else if (all.length) play("deny");
    setSaid(`${good.length} added${left ? `, ${left} not taken` : ""}`);
  };
  const drop = (i: number, button: HTMLElement) => {
    // Who takes one out with the keys goes on with the next one.
    if (document.activeElement === button) {
      const all = [...(list.current?.querySelectorAll<HTMLElement>("button") ?? [])];
      (all[i + 1] ?? all[i - 1] ?? field.current)?.focus({ preventScroll: true });
    }
    set(files.filter((_, n) => n !== i));
    setSaid(`${files[i]?.name} taken out`);
    play("paper", { at: 0.8 });
  };
  const shown = files.slice(-5);
  const pile = [...shown, ...lifted].toSorted((a, b) => numberOf(a) - numberOf(b));
  return (
    <div
      data-slot="paper-tray"
      data-feel=""
      className={cn(housing, "w-full max-w-sm", disabled && "opacity-50", className)}
    >
      <div
        className="relative h-[178px]"
        onDragEnter={(e) => {
          e.preventDefault();
          inside.current += 1;
          if (disabled || inside.current > 1) return;
          setOver(true);
          play("up", { at: 0.3 });
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          inside.current = Math.max(0, inside.current - 1);
          if (!inside.current) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          inside.current = 0;
          setOver(false);
          if (!disabled) add(e.dataTransfer.files);
        }}
      >
        {/* The back of the tray, what lies in it, and the front with the cut-out for a hand */}
        <span
          aria-hidden
          className={cn(
            plate,
            "absolute inset-x-0 top-[34px] bottom-0 rounded-[max(4px,min(var(--r-control)*1.2,14px))]",
          )}
        />
        <span
          aria-hidden
          className={cn(slot, "absolute inset-x-3 top-[46px] bottom-3 rounded-[6px]")}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-3 -top-10 bottom-[42px] overflow-hidden"
        >
          {pile.map((f) => {
            const at = shown.indexOf(f);
            return (
              <Sheet
                key={numberOf(f)}
                file={f}
                at={at < 0 ? shown.length : at}
                top={at < 0 || at === shown.length - 1}
                out={at < 0}
                onGone={() => setLifted((l) => l.filter((x) => x !== f))}
              />
            );
          })}
        </span>
        <span
          ref={front}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[74px] origin-bottom rounded-[max(4px,min(var(--r-control)*1.2,14px))] bg-(--body) shadow-[inset_0_1px_0_color-mix(in_oklab,var(--body)_92%,white),inset_0_-3px_0_var(--body-dim),0_-2px_4px_rgb(0_0_0/0.2),0_4px_8px_rgb(0_0_0/0.16)]"
        >
          <span className="absolute -top-px left-1/2 h-[16px] w-24 -translate-x-1/2 rounded-b-[14px] bg-(--slot)" />
          <span className="absolute inset-x-0 bottom-0 flex h-[56px] flex-col items-center justify-center text-center">
            <span className="text-sm font-bold">{label}</span>
            <Turn on={files.length} className="text-xs text-foreground/75">
              {files.length
                ? `${files.length} of ${max}, ${size(files.reduce((n, f) => n + f.size, 0))}`
                : hint}
            </Turn>
          </span>
        </span>
        <input
          ref={field}
          id={id}
          type="file"
          multiple={max > 1}
          accept={accept}
          disabled={disabled || files.length >= max}
          aria-label={`${label}. ${hint}`}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
          className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[34px] bottom-0 rounded-[max(4px,min(var(--r-control)*1.2,14px))] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring"
        />
      </div>
      {/* Always as high, so the page under it stays where it is. */}
      <div className="mt-3 h-[92px] overflow-y-auto">
        {!files.length && (
          <p className="m-0 py-2.5 pl-1 text-sm text-muted-foreground">Nothing in it yet</p>
        )}
        <ul
          ref={list}
          aria-label={`In ${label}`}
          hidden={!files.length}
          className="m-0 flex list-none flex-col gap-1 p-0"
        >
          {files.map((f, i) => (
            <li key={numberOf(f)} className="flex min-h-10 items-center gap-2 pl-1 text-sm">
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{size(f.size)}</span>
              <button
                type="button"
                aria-label={`Take out ${f.name}`}
                disabled={disabled}
                onClick={(e) => drop(i, e.currentTarget)}
                className={cn(
                  ring,
                  "flex size-9 cursor-pointer items-center justify-center rounded-[6px] text-muted-foreground transition-colors duration-(--m-fast) hover:bg-accent hover:text-foreground focus-visible:-outline-offset-2 pointer-coarse:size-11",
                )}
              >
                <IconX aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
