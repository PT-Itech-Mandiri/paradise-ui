import * as React from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { SvgUri, SvgXml } from "react-native-svg";
import { IconDownload, IconExternalLink, IconFile } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { fileSize } from "@/registry/paradise/ui/file-item";
import { Spinner } from "@/registry/paradise/ui/spinner";

export type FileKind = "image" | "video" | "audio" | "pdf" | "text" | "other";
const BY_NAME: [RegExp, FileKind][] = [
  [/\.(png|jpe?g|webp|gif|avif|svg|bmp)$/i, "image"],
  [/\.(mp4|webm|mov|m4v|ogv)$/i, "video"],
  [/\.(mp3|wav|ogg|m4a|aac|flac)$/i, "audio"],
  [/\.pdf$/i, "pdf"],
  [/\.(txt|md|csv|tsv|json|log|xml|ya?ml|ini|toml)$/i, "text"],
];
/** The media type wins, as it says what the file is; the name is only asked without one. */
export function fileKind(name: string, type?: string): FileKind {
  if (type) {
    const major = type.split("/")[0];
    if (major === "image" || major === "video" || major === "audio") return major;
    if (type === "application/pdf") return "pdf";
    // A page of markup is read, never run.
    return major === "text" || /[/+](json|xml)$/.test(type) ? "text" : "other";
  }
  return BY_NAME.find(([test]) => test.test(name))?.[1] ?? "other";
}

/** Characters shown. More of a text would only slow the page; the file is there to download. */
const MOST = 100_000;
const browser = Platform.OS === "web";
/** The words inside a `data:` address, without asking the network. */
function inside(src: string) {
  const comma = src.indexOf(",");
  const head = src.slice(0, comma);
  const body = src.slice(comma + 1);
  return head.endsWith(";base64") ? atob(body) : decodeURIComponent(body);
}
type File = {
  src: string;
  name: string;
  kind: FileKind;
  size: number | undefined;
  text: string | undefined;
  onDownload: (() => void) | undefined;
};
const Context = React.createContext<File | null>(null);
function useFile() {
  const file = React.use(Context);
  if (!file) throw new Error("FilePreview parts belong inside <FilePreview>");
  return file;
}

/**
 * Shows a file where it is: picture or text, and in a browser also video, sound and PDF. Anything else can be opened or
 * downloaded.
 */
export function FilePreview({
  src,
  name,
  type,
  size,
  text,
  onDownload,
  children,
  style,
  ...props
}: Omit<ViewProps, "children"> & {
  src: string;
  name: string;
  /** The media type, such as "application/pdf". Without it the ending of the name decides. */
  type?: string;
  /** In bytes. */
  size?: number;
  /** The words of a text file, when they are at hand. Without them they are fetched from `src`. */
  text?: string;
  /** Takes the place of what the download button does by itself. */
  onDownload?: () => void;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <Context value={{ src, name, size, text, onDownload, kind: fileKind(name, type) }}>
      <View
        style={[
          {
            width: "100%",
            minWidth: 0,
            overflow: "hidden",
            borderRadius: t.radius.box,
            borderWidth: 1,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.card,
          },
          style,
        ]}
        {...props}
      >
        {children ?? (
          <>
            <FilePreviewHeader />
            <FilePreviewBody />
          </>
        )}
      </View>
    </Context>
  );
}

/** In a browser it saves the file. A phone hands the address to whatever opens it. */
export function FilePreviewDownload({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const { src, name, onDownload } = useFile();
  const [failed, setFailed] = React.useState(false);
  // A phone has nothing to hand a `data:` address to.
  const stuck = !browser && !onDownload && src.startsWith("data:");
  const Icon = browser ? IconDownload : IconExternalLink;
  const press = () => {
    if (onDownload) return onDownload();
    if (browser) {
      const a = document.createElement("a");
      a.href = src;
      a.download = name;
      a.click();
      return;
    }
    Linking.openURL(src).then(
      () => setFailed(false),
      () => setFailed(true),
    );
  };
  return (
    <View style={[{ alignItems: "center", gap: 4 }, style]}>
      <Button variant="outline" size="sm" disabled={stuck} onPress={press}>
        <Icon color={t.colors.cardForeground} size={16} />
        {browser || onDownload ? "Download" : "Open"}
      </Button>
      {failed && (
        <Text
          accessibilityLiveRegion="polite"
          style={letters(t, { size: t.size.fsSmall, ink: "destructive" })}
        >
          Nothing here can open it.
        </Text>
      )}
    </View>
  );
}

/** The name, the size and the download. */
export function FilePreviewHeader({ children, style, ...props }: ViewProps) {
  const t = useTheme();
  const { name, size } = useFile();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderBottomWidth: 1,
          borderColor: t.colors.border,
          paddingVertical: 8,
          paddingStart: 12,
          paddingEnd: 8,
        },
        style,
      ]}
      {...props}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="middle"
        style={[
          letters(t, { size: t.size.fsControl, weight: "600", ink: "cardForeground" }),
          { flex: 1, minWidth: 0 },
        ]}
      >
        {name}
      </Text>
      {size !== undefined && (
        <Text
          style={[
            letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
            { fontVariant: ["tabular-nums"] },
          ]}
        >
          {fileSize(size)}
        </Text>
      )}
      {children}
      <FilePreviewDownload />
    </View>
  );
}

function Fallback({ why }: { why: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 40 }}>
      <IconFile color={t.colors.mutedForeground} size={40} strokeWidth={1.4} />
      <Text
        style={[
          letters(t, { size: t.size.fsControl, ink: "mutedForeground" }),
          { textAlign: "center" },
        ]}
      >
        {why}
      </Text>
      <FilePreviewDownload />
    </View>
  );
}

function Words() {
  const t = useTheme();
  const { src, name, text } = useFile();
  const [got, setGot] = React.useState<{ src: string; words?: string; failed?: boolean }>();
  React.useEffect(() => {
    if (text !== undefined) return;
    if (src.startsWith("data:")) {
      try {
        setGot({ src, words: inside(src) });
      } catch {
        setGot({ src, failed: true });
      }
      return;
    }
    const stop = new AbortController();
    fetch(src, { signal: stop.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.statusText))))
      .then((words) => setGot({ src, words }))
      .catch(() => {
        if (!stop.signal.aborted) setGot({ src, failed: true });
      });
    return () => stop.abort();
  }, [src, text]);
  const now = got?.src === src ? got : undefined;
  const words = text ?? now?.words;
  if (words === undefined && now?.failed) return <Fallback why="This file could not be read." />;
  if (words === undefined)
    return (
      <View style={{ alignItems: "center", paddingVertical: 40 }}>
        <Spinner label="Reading the file" color={t.colors.mutedForeground} />
      </View>
    );
  return (
    <>
      <ScrollView
        nestedScrollEnabled
        style={{ maxHeight: 384 }}
        contentContainerStyle={{ padding: 12 }}
        // A box that scrolls has to be reachable with the keys.
        {...web({ tabIndex: 0, "aria-label": name })}
      >
        <Text
          selectable
          style={letters(t, {
            size: t.size.fsSmall,
            font: "mono",
            lead: 1.6,
            ink: "cardForeground",
          })}
        >
          {words.slice(0, MOST)}
        </Text>
      </ScrollView>
      {words.length > MOST && (
        <Text
          style={[
            letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
            {
              borderTopWidth: 1,
              borderColor: t.colors.border,
              paddingHorizontal: 12,
              paddingVertical: 8,
            },
          ]}
        >
          Only the beginning is shown.
        </Text>
      )}
    </>
  );
}

function Picture({ onError }: { onError: () => void }) {
  const t = useTheme();
  const { src, name } = useFile();
  const [shape, setShape] = React.useState(16 / 9);
  // A browser draws every picture itself. A phone cannot draw SVG as an image.
  const svg = !browser && /^data:image\/svg|\.svg($|\?)/i.test(src);
  let xml: string | null = null;
  if (svg && src.startsWith("data:")) {
    try {
      xml = inside(src);
    } catch {
      xml = "";
    }
  }
  React.useEffect(() => {
    if (xml === "") onError();
  }, [xml, onError]);
  const box: ViewStyle = { width: "100%", height: 240, backgroundColor: t.colors.muted };
  if (svg)
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={name} style={box}>
        {xml === null ? (
          <SvgUri uri={src} width="100%" height="100%" onError={onError} />
        ) : (
          <SvgXml xml={xml} width="100%" height="100%" />
        )}
      </View>
    );
  return (
    <Image
      source={{ uri: src }}
      accessible
      accessibilityLabel={name}
      alt={name}
      resizeMode="contain"
      onError={onError}
      onLoad={(e) => {
        const s = e.nativeEvent?.source;
        if (s?.width && s.height) setShape(s.width / s.height);
      }}
      style={{ width: "100%", aspectRatio: shape, maxHeight: 384, backgroundColor: t.colors.muted }}
    />
  );
}

/** Players and the PDF view that only a browser brings with it. */
function Element({ tag, onError }: { tag: "video" | "audio" | "iframe"; onError: () => void }) {
  const t = useTheme();
  const { src, name } = useFile();
  return React.createElement(tag, {
    key: src,
    src,
    ...(tag === "iframe"
      ? {
          title: name,
          style: {
            display: "block",
            width: "100%",
            height: 384,
            border: 0,
            background: t.colors.muted,
          },
        }
      : {
          "aria-label": name,
          controls: true,
          preload: "metadata",
          playsInline: true,
          onError,
          style: {
            display: "block",
            width: "100%",
            maxHeight: 384,
            ...(tag === "audio"
              ? { padding: 12, boxSizing: "border-box" }
              : { background: t.colors.muted }),
          },
        }),
  });
}

export function FilePreviewBody({ style, ...props }: ViewProps) {
  const { src, kind } = useFile();
  const [failed, setFailed] = React.useState<string>();
  const fail = React.useCallback(() => setFailed(src), [src]);
  return (
    <View style={[{ minWidth: 0 }, style]} {...props}>
      {failed === src ? (
        <Fallback why="This file could not be shown." />
      ) : kind === "image" ? (
        <Picture key={src} onError={fail} />
      ) : kind === "text" ? (
        <Words />
      ) : kind === "other" ? (
        <Fallback why="There is no preview for this kind of file." />
      ) : browser ? (
        <Element tag={kind === "pdf" ? "iframe" : kind} onError={fail} />
      ) : (
        <Fallback why="This kind of file opens outside the app." />
      )}
    </View>
  );
}
