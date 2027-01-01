import * as DocumentPicker from "expo-document-picker";
import * as React from "react";
import { Platform, type StyleProp, Text, type View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { IconCloudUpload } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { fileSize } from "@/registry/paradise/ui/file-item";

/** A chosen file. In a browser `file` is the `File` itself. */
export type PickedFile = { name: string; size: number; type: string; uri: string; file?: Blob };
export type Refused<F = PickedFile> = { file: F; why: string };
/** Which of the files fit `accept` and `maxSize`, and why the others do not. */
export function sortFiles<F extends { name: string; size?: number; type?: string }>(
  files: readonly F[],
  accept?: string,
  maxSize?: number,
): { good: F[]; refused: Refused<F>[] } {
  const kinds = accept?.split(",").map((a) => a.trim().toLowerCase());
  const good: F[] = [];
  const refused: Refused<F>[] = [];
  for (const file of files) {
    const name = file.name.toLowerCase();
    const type = file.type ?? "";
    const fits =
      !kinds ||
      kinds.some((k) =>
        k.startsWith(".")
          ? name.endsWith(k)
          : k.endsWith("/*")
            ? type.startsWith(k.slice(0, -1))
            : type === k,
      );
    if (!fits) refused.push({ file, why: `Only ${accept}` });
    else if (maxSize && (file.size ?? 0) > maxSize)
      refused.push({ file, why: `Larger than ${fileSize(maxSize)}` });
    else good.push(file);
  }
  return { good, refused };
}
/** The picker of a phone asks for media types, not endings. */
const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".csv": "text/comma-separated-values",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".zip": "application/zip",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
function asked(accept: string | undefined): string | string[] {
  if (!accept) return "*/*";
  // A browser takes the list as it is.
  if (Platform.OS === "web") return accept;
  const types = accept.split(",").map((a) => {
    const k = a.trim().toLowerCase();
    return k.startsWith(".") ? TYPES[k] : k;
  });
  // One ending nobody knows: show everything and say afterwards what does not fit.
  return types.every(Boolean) ? (types as string[]) : "*/*";
}
/** Press it to choose files, or in a browser drop them on it. It hands them over; show each with `FileItem`. */
export function FileUpload({
  onFiles,
  onRefused,
  accept,
  maxSize,
  multiple = true,
  disabled,
  title = Platform.OS === "web" ? "Drop files here, or choose them" : "Choose files",
  note,
  style,
}: {
  onFiles: (files: PickedFile[]) => void;
  onRefused?: (refused: Refused[]) => void;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  title?: string;
  note?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [over, setOver] = React.useState(false);
  const box = React.useRef<View>(null);
  const take = React.useRef((_: PickedFile[]) => {});
  take.current = (list) => {
    if (disabled) return;
    const { good, refused } = sortFiles(multiple ? list : list.slice(0, 1), accept, maxSize);
    if (good.length) onFiles(good);
    if (refused.length) onRefused?.(refused);
  };
  const busy = React.useRef(false);
  const choose = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const got = await DocumentPicker.getDocumentAsync({
        type: asked(accept),
        multiple,
        copyToCacheDirectory: true,
        base64: false,
      });
      if (!got.canceled)
        take.current(
          got.assets.map((a) => ({
            name: a.name,
            size: a.size ?? 0,
            type: a.mimeType ?? "",
            uri: a.uri,
            file: a.file,
          })),
        );
    } catch {
      // The picker could not be opened. The area can be pressed again.
    } finally {
      busy.current = false;
    }
  };
  // Dragging from the desktop is something only a browser has.
  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const on = (e: DragEvent) => {
      e.preventDefault();
      setOver(!disabled);
    };
    const leave = (e: DragEvent) => {
      // Going over a word in it is not leaving it.
      if (!el.contains(e.relatedTarget as Node | null)) setOver(false);
    };
    const drop = (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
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
    el.addEventListener("dragover", on);
    el.addEventListener("dragleave", leave);
    el.addEventListener("drop", drop);
    return () => {
      el.removeEventListener("dragover", on);
      el.removeEventListener("dragleave", leave);
      el.removeEventListener("drop", drop);
    };
  }, [disabled]);
  return (
    <Press
      {...({ ref: box } as object)}
      accessibilityRole="button"
      accessibilityLabel={note ? `${title}. ${note}` : title}
      disabled={disabled}
      shifts={false}
      haptic="press"
      onPress={() => void choose()}
      look={{ backgroundColor: t.colors.accent, borderColor: t.colors.link }}
      style={[
        {
          alignItems: "center",
          gap: 4,
          borderRadius: Math.min(t.radius.box, 16),
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: over ? t.colors.link : t.colors.input,
          backgroundColor: over ? t.colors.accent : t.colors.card,
          paddingHorizontal: 20,
          paddingVertical: 24,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          moves(t, ["transform"], t.time.pop),
          { transform: [{ translateY: over && !t.still ? -t.pop.shift : 0 }] },
        ]}
      >
        <IconCloudUpload color={t.colors.mutedForeground} size={32} strokeWidth={1.6} />
      </Animated.View>
      <Text
        style={[
          letters(t, { size: t.size.fsControl, weight: "600", ink: "cardForeground" }),
          { textAlign: "center" },
        ]}
      >
        {over ? "Let go to add them" : title}
      </Text>
      {note && (
        <Text
          style={[
            letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
            { textAlign: "center" },
          ]}
        >
          {note}
        </Text>
      )}
    </Press>
  );
}
