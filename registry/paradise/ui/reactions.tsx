"use client";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { Presence, Turn } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/paradise/ui/popover";

export type Reaction = { emoji: string; count: number; mine?: boolean };
export type ReactionChoice = { emoji: string; label: string };
export const REACTIONS: readonly ReactionChoice[] = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "👎", label: "Thumbs down" },
  { emoji: "✅", label: "Check" },
  { emoji: "⭐", label: "Star" },
  { emoji: "🔧", label: "Wrench" },
  { emoji: "🔥", label: "Fire" },
  { emoji: "🚀", label: "Rocket" },
  { emoji: "📌", label: "Pin" },
  { emoji: "❓", label: "Question" },
  { emoji: "🎉", label: "Party popper" },
];
/** Adds your own reaction, or takes it back. One with nobody left is gone. */
export function toggleReaction(list: readonly Reaction[], emoji: string): Reaction[] {
  if (!list.some((r) => r.emoji === emoji)) return [...list, { emoji, count: 1, mine: true }];
  return list.flatMap((r) => {
    if (r.emoji !== emoji) return [r];
    const count = r.count + (r.mine ? -1 : 1);
    return count > 0 ? [{ ...r, count, mine: !r.mine }] : [];
  });
}

const chosen = "aria-pressed:border-link aria-pressed:bg-accent aria-pressed:text-link";

/** What people think of something, in short: a key for each reaction with its count, and one to add another. */
export function Reactions({
  reactions,
  onReactionsChange,
  choices = REACTIONS,
  label = "Reactions",
  disabled = false,
  className,
}: {
  reactions: readonly Reaction[];
  onReactionsChange: (reactions: Reaction[], emoji: string) => void;
  choices?: readonly ReactionChoice[];
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const nameOf = (emoji: string) => choices.find((c) => c.emoji === emoji)?.label ?? emoji;
  const toggle = (emoji: string) => onReactionsChange(toggleReaction(reactions, emoji), emoji);
  return (
    <div
      data-slot="reactions"
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
    >
      <Presence row>
        {reactions.map((r) => (
          <Button
            key={r.emoji}
            variant="outline"
            size="sm"
            disabled={disabled}
            aria-pressed={Boolean(r.mine)}
            aria-label={`${nameOf(r.emoji)}, ${r.count}`}
            onClick={() => toggle(r.emoji)}
            className={cn("px-2.5 tabular-nums", chosen)}
          >
            <span aria-hidden>{r.emoji}</span>
            <Turn aria-hidden on={r.count} className="inline-block">
              {r.count}
            </Turn>
          </Button>
        ))}
      </Presence>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          disabled={disabled}
          render={
            <IconButton label="Add reaction" size="icon-sm" className="text-muted-foreground" />
          }
        >
          <IconPlus aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-2">
          <div role="group" aria-label="Add reaction" className="grid grid-cols-5 gap-1">
            {choices.map((c) => (
              <IconButton
                key={c.emoji}
                label={c.label}
                aria-pressed={Boolean(reactions.find((r) => r.emoji === c.emoji)?.mine)}
                onClick={() => {
                  toggle(c.emoji);
                  setOpen(false);
                }}
                className={cn("text-lg", chosen)}
              >
                <span aria-hidden>{c.emoji}</span>
              </IconButton>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
