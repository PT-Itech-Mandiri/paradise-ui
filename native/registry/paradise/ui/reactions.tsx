import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { IconPlus } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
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

/** What people think of something, in short: a key for each reaction with its count, and one to add another. */
export function Reactions({
  reactions,
  onReactionsChange,
  choices = REACTIONS,
  label = "Reactions",
  disabled = false,
  style,
}: {
  reactions: readonly Reaction[];
  onReactionsChange: (reactions: Reaction[], emoji: string) => void;
  choices?: readonly ReactionChoice[];
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [open, setOpen] = React.useState(false);
  const nameOf = (emoji: string) => choices.find((c) => c.emoji === emoji)?.label ?? emoji;
  const toggle = (emoji: string) => onReactionsChange(toggleReaction(reactions, emoji), emoji);
  const chosen = { borderColor: t.colors.link, backgroundColor: t.colors.accent };
  return (
    <View
      role="group"
      accessibilityLabel={label}
      style={[
        { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, minWidth: 0 },
        style,
      ]}
    >
      {reactions.map((r) => (
        <Animated.View key={r.emoji} entering={t.still ? undefined : FadeIn.duration(t.time.fast)}>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            accessibilityLabel={`${nameOf(r.emoji)}, ${r.count}`}
            accessibilityState={{ selected: Boolean(r.mine), disabled }}
            {...web({ "aria-pressed": Boolean(r.mine) })}
            onPress={() => toggle(r.emoji)}
            style={[{ paddingHorizontal: 10 }, r.mine && chosen]}
          >
            <Text style={letters(t, { size: t.size.fsSmall })}>{r.emoji}</Text>
            <Text
              style={[
                letters(t, {
                  size: t.size.fsSmall,
                  weight: t.letters.label,
                  ink: r.mine ? "link" : "cardForeground",
                }),
                { fontVariant: ["tabular-nums"] },
              ]}
            >
              {r.count}
            </Text>
          </Button>
        </Animated.View>
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<IconButton label="Add reaction" size="icon-sm" disabled={disabled} />}
        >
          <IconPlus color={t.colors.mutedForeground} />
        </PopoverTrigger>
        <PopoverContent align="start" style={{ width: 5 * 44 + 4 * 4 + 16 + t.line.pop * 2 }}>
          <View
            role="group"
            accessibilityLabel="Add reaction"
            // The box of a popover has more room round it than a row of keys needs.
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 4,
              margin: -8,
              width: 5 * 44 + 16,
            }}
          >
            {choices.map((c) => {
              const mine = Boolean(reactions.find((r) => r.emoji === c.emoji)?.mine);
              return (
                <IconButton
                  key={c.emoji}
                  label={c.label}
                  accessibilityState={{ selected: mine }}
                  {...web({ "aria-pressed": mine })}
                  onPress={() => {
                    toggle(c.emoji);
                    setOpen(false);
                  }}
                  style={[{ width: 44, height: 44 }, mine && chosen]}
                >
                  <Text style={{ fontSize: 18 }}>{c.emoji}</Text>
                </IconButton>
              );
            })}
          </View>
        </PopoverContent>
      </Popover>
    </View>
  );
}
