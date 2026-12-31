import { cn } from "cn";

/** A tick that is drawn from left to right. Only a mask moves, so it costs nothing to run. */
export function DrawnTick({ on, className }: { on: boolean; className?: string }) {
  const move = "transition-transform motion-reduce:transition-none";
  const time = on
    ? "duration-(--m-box) ease-[cubic-bezier(0.65,0,0.35,1)]"
    : "duration-(--m-fast) ease-out";
  return (
    <span
      data-slot="drawn-tick"
      aria-hidden
      className={cn("relative block size-5 overflow-hidden", className)}
    >
      <span
        className={cn("absolute inset-0 overflow-hidden", move, time, !on && "-translate-x-full")}
      >
        <svg
          viewBox="0 0 24 24"
          className={cn("absolute inset-0 size-full", move, time, !on && "translate-x-full")}
        >
          <path
            d="M4.5 12.8l4.9 4.9L19.8 6.6"
            fill="none"
            stroke="currentColor"
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}
