import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { IconPlayerPlay } from "@/registry/paradise/lib/icons";
import { Picture } from "@/registry/paradise/lib/picture";
import { Press } from "@/registry/paradise/lib/press";
import { useTheme, web } from "@/registry/paradise/lib/theme";
import {
  Lightbox,
  LightboxContent,
  LightboxTrigger,
  type MediaItem,
} from "@/registry/paradise/ui/lightbox";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type { MediaItem };
type State = {
  label: string;
  items: readonly MediaItem[];
  page: number;
  size: number | undefined;
  noun: string;
  setPage: (page: number) => void;
};
const Context = React.createContext<State | null>(null);
function useGallery() {
  const state = React.use(Context);
  if (!state) throw new Error("Gallery parts belong inside <Gallery>");
  return state;
}

/**
 * Pictures and videos in a grid; a press opens one large. With `size` the grid comes in numbered pages, and going on in the large
 * view turns the page behind it.
 */
export function Gallery({
  label,
  items,
  size,
  page: given,
  defaultPage = 1,
  onPageChange,
  noun = "items",
  style,
  children,
}: {
  label: string;
  items: readonly MediaItem[];
  size?: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  noun?: string;
  style?: StyleProp<ViewStyle>;
  /** Your own arrangement of `GalleryGrid` and `GalleryPages`. */
  children?: React.ReactNode;
}) {
  const [kept, keep] = useKept(given, defaultPage, onPageChange);
  const pages = size ? Math.max(1, Math.ceil(items.length / size)) : 1;
  const page = Math.min(Math.max(1, kept), pages);
  const setPage = (to: number) => {
    if (to !== page) keep(to);
  };
  return (
    <Context value={{ label, items, page, size, noun, setPage }}>
      <Lightbox items={items} onIndexChange={(i) => size && setPage(Math.floor(i / size) + 1)}>
        <View style={[{ alignSelf: "stretch", minWidth: 0, gap: 12 }, style]}>
          {children ?? (
            <>
              <GalleryGrid />
              <GalleryPages />
            </>
          )}
        </View>
        <LightboxContent label={label} />
      </Lightbox>
    </Context>
  );
}

const GAP = 8;
export function GalleryGrid({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  /** Something to lay over a tile. */
  children?: (item: MediaItem, index: number) => React.ReactNode;
}) {
  const t = useTheme();
  const { label, items, page, size } = useGallery();
  const [wide, setWide] = React.useState(0);
  const from = size ? (page - 1) * size : 0;
  const shown = size ? items.slice(from, from + size) : items;
  // As many columns as fit of 144 points, or of less than half on a narrow one.
  const least = Math.min(144, wide * 0.45);
  const columns = wide ? Math.max(1, Math.floor((wide + GAP) / (least + GAP))) : 2;
  const tile = wide ? Math.floor((wide - GAP * (columns - 1)) / columns) : 144;
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="list"
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[{ flexDirection: "row", flexWrap: "wrap", gap: GAP }, style]}
    >
      {shown.map((item, i) => {
        const at = from + i;
        const video = item.type === "video";
        const still = item.thumb ?? (video ? item.poster : item.src);
        return (
          <View key={`${at} ${item.src}`} {...web({ role: "listitem" })}>
            <LightboxTrigger
              index={at}
              render={
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={`${video ? "Play" : "Open"} ${item.alt}`}
                  haptic="press"
                  style={{
                    width: tile,
                    height: tile,
                    overflow: "hidden",
                    borderRadius: t.radius.control,
                    borderWidth: t.line.control,
                    borderColor: t.colors.edge,
                    backgroundColor: t.colors.muted,
                  }}
                />
              }
            >
              {still && <Picture src={still} />}
              {video && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    inset: 0,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 1,
                      borderColor: t.colors.edge,
                      backgroundColor: t.colors.popover,
                    }}
                  >
                    <IconPlayerPlay color={t.colors.popoverForeground} size={16} />
                  </View>
                </View>
              )}
              {children?.(item, at)}
            </LightboxTrigger>
          </View>
        );
      })}
    </View>
  );
}

export function GalleryPages({ style }: { style?: StyleProp<ViewStyle> }) {
  const { items, page, size, noun, setPage } = useGallery();
  if (size === undefined || items.length <= size) return null;
  return (
    <Pagination
      style={style}
      page={page}
      total={items.length}
      size={size}
      noun={noun}
      onPageChange={setPage}
    />
  );
}
