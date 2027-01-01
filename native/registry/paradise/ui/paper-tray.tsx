import * as DocumentPicker from "expo-document-picker";
import * as React from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconFileText, IconX } from "@/registry/paradise/lib/icons";
import { DEEP, housingOf, roundOf } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { fileSize } from "@/registry/paradise/ui/file-item";
import { type PickedFile, sortFiles } from "@/registry/paradise/ui/file-upload";

/** Every sheet lies a little askew, always the same way for the same place. */
const askew = (i: number) => [((i * 37) % 11) - 5, (((i * 53) % 9) - 4) * 0.45] as const;
/** A number for each file, so two with one name are two, and a sheet stays the same one when another goes. */
const numbers = new WeakMap<PickedFile, number>();
let count = 0;
const numberOf = (f: PickedFile) => {
  const n = numbers.get(f) ?? count++;
  numbers.set(f, n);
  return n;
};
/** Those that lie in a tray already do not fall into it a second time. */
const landed = new WeakSet<PickedFile>();
const FALL = { stiffness: 260, damping: 30 };

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".csv": "text/comma-separated-values",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
/** The picker of a phone asks for media types, not endings. */
function asked(accept: string | undefined): string | string[] {
  if (!accept) return "*/*";
  if (Platform.OS === "web") return accept;
  const types = accept.split(",").map((a) => {
    const k = a.trim().toLowerCase();
    return k.startsWith(".") ? TYPES[k] : k;
  });
  return types.every(Boolean) ? (types as string[]) : "*/*";
}

/** A sheet that falls into the tray, and is lifted out of it again. Paper stays light in the dark, or nobody would see it. */
function Sheet({
  file,
  at,
  top,
  out,
  onGone,
}: {
  file: PickedFile;
  at: number;
  top: boolean;
  out: boolean;
  onGone: () => void;
}) {
  const t = useTheme();
  const { still } = t;
  const [x, turn] = askew(numberOf(file));
  const dark = t.mode === "dark";
  const paper = dark ? "#d8d2c5" : t.colors.card;
  const ink = dark ? "#28241e" : t.colors.cardForeground;
  const line = dark ? "#a79f8e" : t.colors.border;
  const pile = useSharedValue(at);
  const fall = useSharedValue(landed.has(file) || still ? 0 : -1);
  React.useEffect(() => {
    pile.set(bounce(at, SPRINGS.follow, still));
  }, [at, still, pile]);
  React.useEffect(() => {
    landed.add(file);
    fall.set(bounce(out ? -1 : 0, out ? SPRINGS.follow : FALL, still));
    if (!out) return;
    const gone = setTimeout(onGone, still ? 0 : 300);
    return () => clearTimeout(gone);
  }, [out, file, still, fall]);
  const moved = useAnimatedStyle(() => {
    const up = Math.max(0, -fall.get());
    return {
      opacity: Math.min(1, Math.max(0, (1 - up) * 3)),
      transform: [
        { translateX: x },
        { translateY: -up * 120 - pile.get() * 3 },
        { rotate: `${turn - up * 5}deg` },
      ],
    };
  });
  return (
    <Animated.View
      testID="sheet"
      style={[
        {
          position: "absolute",
          start: 16,
          end: 16,
          bottom: -22,
          height: 104,
          gap: 8,
          paddingHorizontal: 14,
          paddingTop: 12,
          borderTopStartRadius: 3,
          borderTopEndRadius: 3,
          backgroundColor: paper,
          boxShadow: "0px 0px 3px 0px rgba(0, 0, 0, 0.28)",
        },
        moved,
      ]}
    >
      {top && (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <IconFileText color={ink} size={18} />
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[letters(t, { size: 13, weight: "700" }), { color: ink, flexShrink: 1 }]}
            >
              {file.name}
            </Text>
          </View>
          <View style={{ gap: 6 }}>
            <View style={{ height: 3, borderRadius: 2, backgroundColor: line }} />
            <View style={{ height: 3, width: "80%", borderRadius: 2, backgroundColor: line }} />
          </View>
        </>
      )}
    </Animated.View>
  );
}

/**
 * An in-tray for files. Press it and choose, and the sheets fall in, one on the other. The names stand under it, each with a
 * way out. In a browser files can be dropped on it too, and its front leans open.
 */
export function PaperTray({
  label,
  hint = Platform.OS === "web" ? "Drop files here, or click" : "Press to choose files",
  value: given,
  defaultValue = [],
  onValueChange,
  accept,
  max = 10,
  disabled = false,
  style,
}: {
  label: string;
  hint?: string;
  value?: readonly PickedFile[];
  defaultValue?: readonly PickedFile[];
  onValueChange?: (files: readonly PickedFile[]) => void;
  /** As on a file field: ".pdf,image/*". */
  accept?: string;
  max?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [files, set] = useKept<readonly PickedFile[]>(given, defaultValue, onValueChange);
  const [said, setSaid] = React.useState("");
  // What lies there when the page opens lies there. What is taken out is seen until it is gone.
  React.useState(() => {
    for (const f of files) landed.add(f);
  });
  const [had, setHad] = React.useState(files);
  const [lifted, setLifted] = React.useState<readonly PickedFile[]>([]);
  if (had !== files) {
    setHad(files);
    setLifted((l) => [...new Set([...l, ...had.slice(-5)])].filter((f) => !files.includes(f)));
  }
  const lean = useSharedValue(0);
  const tip = (to: number) => lean.set(bounce(to, SPRINGS.follow, still));
  const say = (words: string) => {
    setSaid(words);
    AccessibilityInfo.announceForAccessibility(words);
  };
  const now = React.useRef(files);
  now.current = files;
  const add = (list: PickedFile[]) => {
    const { good: fit } = sortFiles(list, accept);
    const good = fit.slice(0, max - now.current.length);
    const left = list.length - good.length;
    if (good.length) {
      set([...now.current, ...good]);
      feel("stamp");
    } else if (list.length) feel("error");
    say(`${good.length} added${left ? `, ${left} not taken` : ""}`);
  };
  const full = files.length >= max;
  const busy = React.useRef(false);
  const choose = async () => {
    if (busy.current) return;
    busy.current = true;
    tip(1);
    try {
      const got = await DocumentPicker.getDocumentAsync({
        type: asked(accept),
        multiple: max > 1,
        copyToCacheDirectory: true,
        base64: false,
      });
      if (!got.canceled)
        add(
          got.assets.map((a) => ({
            name: a.name,
            size: a.size ?? 0,
            type: a.mimeType ?? "",
            uri: a.uri,
            file: a.file,
          })),
        );
    } catch {
      // The picker could not be opened. The tray can be pressed again.
    } finally {
      busy.current = false;
      tip(0);
    }
  };
  const box = React.useRef<View>(null);
  const take = React.useRef(add);
  take.current = add;
  // Dragging from the desktop is something only a browser has.
  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const over = (e: DragEvent) => {
      e.preventDefault();
      if (!disabled) tip(1);
    };
    const leave = (e: DragEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) tip(0);
    };
    const drop = (e: DragEvent) => {
      e.preventDefault();
      tip(0);
      if (!disabled)
        take.current(
          Array.from(e.dataTransfer?.files ?? [], (f) => ({
            name: f.name,
            size: f.size,
            type: f.type,
            uri: URL.createObjectURL(f),
            file: f,
          })),
        );
    };
    el.addEventListener("dragover", over);
    el.addEventListener("dragleave", leave);
    el.addEventListener("drop", drop);
    return () => {
      el.removeEventListener("dragover", over);
      el.removeEventListener("dragleave", leave);
      el.removeEventListener("drop", drop);
    };
  }, [disabled, still]);
  const drop = (i: number) => {
    const file = files[i];
    set(files.filter((_, n) => n !== i));
    feel("up");
    say(`${file?.name} taken out`);
  };
  const shown = files.slice(-5);
  const pile = [...shown, ...lifted].sort((a, b) => numberOf(a) - numberOf(b));
  const front = useAnimatedStyle(() => ({
    transform: [
      { perspective: 500 },
      { rotateX: `${-lean.get() * 34}deg` },
      { translateY: lean.get() * 4 },
    ],
  }));
  const housing = housingOf(t);
  const round = roundOf(t, 1.2, 4, 14);
  const total = files.length
    ? `${files.length} of ${max}, ${fileSize(files.reduce((n, f) => n + f.size, 0))}`
    : hint;
  return (
    <View style={[{ width: "100%", maxWidth: 384, opacity: disabled ? 0.5 : 1 }, style]}>
      <Pressable
        {...({ ref: box } as object)}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${total}`}
        aria-disabled={disabled || full || undefined}
        disabled={disabled || full}
        onPress={() => void choose()}
        style={[{ height: 178 }, web({ outlineColor: t.colors.ring, outlineOffset: 3 })]}
      >
        {/* The back of the tray, what lies in it, and the front with the cut-out for a hand */}
        <View
          style={{
            position: "absolute",
            start: 0,
            end: 0,
            top: 34,
            bottom: 0,
            borderRadius: round,
            ...housing.plate,
          }}
        />
        <View
          style={{
            position: "absolute",
            start: 12,
            end: 12,
            top: 46,
            bottom: 12,
            borderRadius: 6,
            backgroundColor: housing.slot,
            boxShadow: DEEP,
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            start: 12,
            end: 12,
            top: -40,
            bottom: 42,
            overflow: "hidden",
          }}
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
        </View>
        <Animated.View
          style={[
            {
              position: "absolute",
              start: 0,
              end: 0,
              bottom: 0,
              height: 74,
              transformOrigin: "bottom",
              borderRadius: round,
              backgroundColor: housing.body,
              boxShadow: `inset 0px -3px 0px 0px ${housing.dim}, 0px -2px 4px 0px rgba(0, 0, 0, 0.2), 0px 4px 8px 0px rgba(0, 0, 0, 0.16)`,
            },
            front,
          ]}
        >
          <View
            style={{
              alignSelf: "center",
              marginTop: -1,
              width: 96,
              height: 16,
              borderBottomStartRadius: 14,
              borderBottomEndRadius: 14,
              backgroundColor: housing.slot,
            }}
          />
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 8,
            }}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={letters(t, { size: 14, weight: "700" })}
            >
              {label}
            </Text>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[letters(t, { size: 12 }), { opacity: 0.75 }]}
            >
              {total}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
      {/* Always as high, so the page under it stays where it is. */}
      <ScrollView nestedScrollEnabled style={{ marginTop: 12, height: 92, flexGrow: 0 }}>
        {!files.length && (
          <Text
            style={[
              letters(t, { size: 14, ink: "mutedForeground" }),
              { paddingVertical: 10, paddingStart: 4 },
            ]}
          >
            Nothing in it yet
          </Text>
        )}
        {files.map((f, i) => (
          <View
            key={numberOf(f)}
            style={{
              minHeight: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingStart: 4,
            }}
          >
            <Text numberOfLines={1} style={[letters(t, { size: 14 }), { flex: 1 }]}>
              {f.name}
            </Text>
            <Text style={letters(t, { size: 12, ink: "mutedForeground" })}>{fileSize(f.size)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Take out ${f.name}`}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              onPress={() => drop(i)}
              style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
            >
              <IconX color={t.colors.mutedForeground} size={16} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <Text
        accessibilityLiveRegion="polite"
        style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
      >
        {said}
      </Text>
    </View>
  );
}
