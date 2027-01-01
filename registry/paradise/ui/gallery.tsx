"use client";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus, press } from "@/registry/paradise/lib/look";
import {
  Lightbox,
  LightboxContent,
  LightboxTrigger,
  type MediaItem,
} from "@/registry/paradise/ui/lightbox";
import { Pagination } from "@/registry/paradise/ui/pagination";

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
  className,
  children,
}: {
  label: string;
  items: readonly MediaItem[];
  size?: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  noun?: string;
  className?: string;
  /** Your own arrangement of `GalleryGrid` and `GalleryPages`. */
  children?: React.ReactNode;
}) {
  const [own, setOwn] = React.useState(defaultPage);
  const pages = size ? Math.max(1, Math.ceil(items.length / size)) : 1;
  const page = Math.min(Math.max(1, given ?? own), pages);
  const setPage = (to: number) => {
    if (to === page) return;
    setOwn(to);
    onPageChange?.(to);
  };
  return (
    <Context value={{ label, items, page, size, noun, setPage }}>
      <Lightbox items={items} onIndexChange={(i) => size && setPage(Math.floor(i / size) + 1)}>
        <div data-slot="gallery" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
          {children ?? (
            <>
              <GalleryGrid />
              <GalleryPages />
            </>
          )}
        </div>
        <LightboxContent label={label} />
      </Lightbox>
    </Context>
  );
}

export function GalleryGrid({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"ul">, "children"> & {
  /** Something to lay over a tile. */
  children?: (item: MediaItem, index: number) => React.ReactNode;
}) {
  const { label, items, page, size } = useGallery();
  const from = size ? (page - 1) * size : 0;
  const shown = size ? items.slice(from, from + size) : items;
  return (
    <ul
      data-slot="gallery-grid"
      aria-label={label}
      className={cn(
        "m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(9rem,45%),1fr))] gap-2 p-0",
        className,
      )}
      {...props}
    >
      {shown.map((item, i) => {
        const at = from + i;
        const video = item.type === "video";
        const still = item.thumb ?? (video ? item.poster : item.src);
        return (
          <li key={`${at} ${item.src}`} className="min-w-0">
            <LightboxTrigger
              index={at}
              aria-label={`${video ? "Play" : "Open"} ${item.alt}`}
              className={cn(
                "relative block aspect-square w-full cursor-pointer overflow-hidden rounded-(--r-control) border-(length:--bw-control) border-edge bg-muted p-0 hover:brightness-95",
                focus,
                press,
              )}
            >
              {still ? (
                <img src={still} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <video
                  src={item.src}
                  muted
                  playsInline
                  preload="metadata"
                  aria-hidden
                  tabIndex={-1}
                  className="pointer-events-none size-full object-cover"
                />
              )}
              {video && (
                <span className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-full border border-edge bg-popover text-popover-foreground">
                  <IconPlayerPlayFilled aria-hidden className="size-4" />
                </span>
              )}
              {children?.(item, at)}
            </LightboxTrigger>
          </li>
        );
      })}
    </ul>
  );
}

export function GalleryPages({ className }: { className?: string }) {
  const { items, page, size, noun, setPage } = useGallery();
  if (size === undefined || items.length <= size) return null;
  return (
    <Pagination
      className={className}
      page={page}
      total={items.length}
      size={size}
      noun={noun}
      onPageChange={setPage}
    />
  );
}
