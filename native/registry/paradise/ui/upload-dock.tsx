import * as React from "react";
import { ScrollView, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { IconCheck, IconChevronDown, IconRefresh, IconX } from "@/registry/paradise/lib/icons";
import { useShown } from "@/registry/paradise/lib/open";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Progress } from "@/registry/paradise/ui/progress";

export type Job = {
  id: string;
  name: string;
  status: "queued" | "running" | "done" | "error";
  /** 0 to 100. Leave it out when nobody knows. */
  progress?: number | null;
  /** A few words under the name, such as the size. */
  note?: string;
  error?: string;
};
export function summary(jobs: readonly Job[]) {
  const count = (status: Job["status"]) => jobs.filter((j) => j.status === status).length;
  const open = count("running") + count("queued");
  const failed = count("error");
  return [
    open ? `${open} in progress` : "",
    failed ? `${failed} failed` : "",
    count("done") ? `${count("done")} done` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

/** A bar only ever goes forward. When a job starts again from less, it is a new bar and not the old one running back. */
function Forward({ label, value }: { label: string; value: number | null }) {
  const [seen, setSeen] = React.useState({ value, run: 0 });
  if (seen.value !== value)
    setSeen({
      value,
      run: value !== null && seen.value !== null && value < seen.value ? seen.run + 1 : seen.run,
    });
  return <Progress key={seen.run} label={label} value={value} showValue={value !== null} />;
}

/** Uploads and other jobs that run on while someone does something else. It folds down to one line. */
export function UploadDock({
  jobs,
  title = "Uploads",
  onCancel,
  onRetry,
  onRemove,
  open,
  defaultOpen = true,
  onOpenChange,
  style,
}: {
  jobs: readonly Job[];
  title?: string;
  /** Stops a job that waits or runs. */
  onCancel?: (job: Job) => void;
  onRetry?: (job: Job) => void;
  /** Takes a finished or failed job out of the list. */
  onRemove?: (job: Job) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [on, setOn] = useKept(open, defaultOpen, onOpenChange);
  const { shown, here } = useShown(on, t);
  const [high, setHigh] = React.useState<number | null>(null);
  const line = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  return (
    <View
      accessibilityLabel={title}
      {...web({ role: "region" })}
      style={[
        {
          width: "100%",
          maxWidth: 384,
          minWidth: 0,
          overflow: "hidden",
          borderRadius: t.radius.pop,
          borderWidth: t.line.pop,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingVertical: 6,
          paddingStart: 12,
          paddingEnd: 6,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            numberOfLines={1}
            accessibilityRole="header"
            style={letters(t, { size: t.size.fsControl, weight: "600", ink: "popoverForeground" })}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            {...web({ role: "status" })}
            style={line}
          >
            {summary(jobs) || "Nothing to do"}
          </Text>
        </View>
        <IconButton
          label={`Show ${title}`}
          size="icon-sm"
          aria-expanded={on}
          onPress={() => setOn(!on)}
        >
          <Animated.View
            style={[
              moves(t, ["transform"], t.time.pop),
              { transform: [{ rotate: on ? "180deg" : "0deg" }] },
            ]}
          >
            <IconChevronDown color={t.colors.popoverForeground} size={18} />
          </Animated.View>
        </IconButton>
      </View>
      {shown && (
        <Animated.View
          style={[
            moves(t, ["height"], t.time.pop),
            { overflow: "hidden" },
            high !== null && { height: here ? Math.min(high, 288) : 0 },
          ]}
        >
          <ScrollView
            bounces={false}
            style={{ maxHeight: 288, flexGrow: 0, flexShrink: 0 }}
            onContentSizeChange={(_, h) => setHigh(h)}
          >
            {jobs.map((job) => (
              <View
                key={job.id}
                accessibilityLabel={job.name}
                {...web({ role: "group" })}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  borderTopWidth: 1,
                  borderColor: t.colors.border,
                  paddingVertical: 8,
                  paddingStart: 12,
                  paddingEnd: 6,
                }}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  {job.status === "running" ? (
                    <Forward label={job.name} value={job.progress ?? null} />
                  ) : (
                    <Text
                      style={letters(t, {
                        size: t.size.fsSmall,
                        weight: "500",
                        ink: "popoverForeground",
                      })}
                    >
                      {job.name}
                    </Text>
                  )}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {job.status === "done" && <IconCheck color={t.colors.success} size={16} />}
                    <Text
                      style={[
                        line,
                        { flexShrink: 1 },
                        job.status === "error" && { color: t.colors.destructive },
                      ]}
                    >
                      {job.status === "error"
                        ? (job.error ?? "Failed")
                        : job.status === "done"
                          ? "Done"
                          : job.status === "queued"
                            ? "Waiting"
                            : job.note}
                    </Text>
                  </View>
                </View>
                {job.status === "error" && onRetry && (
                  <IconButton
                    label={`Retry ${job.name}`}
                    size="icon-sm"
                    onPress={() => onRetry(job)}
                  >
                    <IconRefresh color={t.colors.popoverForeground} />
                  </IconButton>
                )}
                {(job.status === "running" || job.status === "queued") && onCancel && (
                  <IconButton
                    label={`Cancel ${job.name}`}
                    size="icon-sm"
                    onPress={() => onCancel(job)}
                  >
                    <IconX color={t.colors.popoverForeground} />
                  </IconButton>
                )}
                {(job.status === "done" || job.status === "error") && onRemove && (
                  <IconButton
                    label={`Remove ${job.name}`}
                    size="icon-sm"
                    onPress={() => onRemove(job)}
                  >
                    <IconX color={t.colors.mutedForeground} />
                  </IconButton>
                )}
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}
