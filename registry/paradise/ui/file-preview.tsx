"use client";
import { IconDownload, IconFile } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { buttonVariants } from "@/registry/paradise/ui/button";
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
type File = {
  src: string;
  name: string;
  kind: FileKind;
  size: number | undefined;
  text: string | undefined;
};
const Context = React.createContext<File | null>(null);
function useFile() {
  const file = React.use(Context);
  if (!file) throw new Error("FilePreview parts belong inside <FilePreview>");
  return file;
}

/** Shows a file where it is: picture, video, sound, PDF or text. Anything else can be downloaded. */
export function FilePreview({
  src,
  name,
  type,
  size,
  text,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  src: string;
  name: string;
  /** The media type, such as "application/pdf". Without it the ending of the name decides. */
  type?: string;
  /** In bytes. */
  size?: number;
  /** The words of a text file, when they are at hand. Without them they are fetched from `src`. */
  text?: string;
}) {
  return (
    <Context value={{ src, name, size, text, kind: fileKind(name, type) }}>
      <div
        data-slot="file-preview"
        className={cn(
          "flex w-full min-w-0 flex-col overflow-hidden rounded-(--r-box) border border-edge bg-card text-card-foreground",
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <FilePreviewHeader />
            <FilePreviewBody />
          </>
        )}
      </div>
    </Context>
  );
}

export function FilePreviewDownload({ className, ...props }: React.ComponentProps<"a">) {
  const { src, name } = useFile();
  return (
    <a
      data-slot="button"
      href={src}
      download={name}
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), className)}
      {...props}
    >
      <IconDownload aria-hidden />
      Download
    </a>
  );
}

/** The name, the size and the download. */
export function FilePreviewHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const { name, size } = useFile();
  return (
    <div
      data-slot="file-preview-header"
      className={cn("flex items-center gap-3 border-b border-border py-2 pr-2 pl-3", className)}
      {...props}
    >
      <p className="min-w-0 flex-1 truncate text-(length:--fs-control) font-semibold" title={name}>
        {name}
      </p>
      {size !== undefined && (
        <span className="text-(length:--fs-small) whitespace-nowrap text-muted-foreground tabular-nums">
          {fileSize(size)}
        </span>
      )}
      {children}
      <FilePreviewDownload />
    </div>
  );
}

function Fallback({ why }: { why: string }) {
  return (
    <div
      data-slot="file-preview-fallback"
      className="flex flex-col items-center gap-3 px-4 py-10 text-center text-(length:--fs-control) text-muted-foreground"
    >
      <IconFile aria-hidden stroke={1.4} className="size-10" />
      <p>{why}</p>
      <FilePreviewDownload />
    </div>
  );
}

function Words() {
  const { src, name, text } = useFile();
  const [got, setGot] = React.useState<{ src: string; words?: string; failed?: boolean }>();
  React.useEffect(() => {
    if (text !== undefined) return;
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
      <div role="status" className="flex justify-center py-10 text-muted-foreground">
        <Spinner />
        <span className="sr-only">Reading the file</span>
      </div>
    );
  return (
    <>
      <pre
        // A box that scrolls has to be reachable with the keys.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label={name}
        className={cn(
          "m-0 max-h-96 overflow-auto p-3 font-mono text-(length:--fs-small) leading-relaxed whitespace-pre-wrap wrap-anywhere",
          focus,
        )}
      >
        {words.slice(0, MOST)}
      </pre>
      {words.length > MOST && (
        <p className="border-t border-border px-3 py-2 text-(length:--fs-small) text-muted-foreground">
          Only the beginning is shown.
        </p>
      )}
    </>
  );
}

export function FilePreviewBody({ className, ...props }: React.ComponentProps<"div">) {
  const { src, name, kind } = useFile();
  const [failed, setFailed] = React.useState<string>();
  const fail = () => setFailed(src);
  return (
    <div data-slot="file-preview-body" className={cn("min-w-0", className)} {...props}>
      {failed === src ? (
        <Fallback why="This file could not be shown." />
      ) : kind === "image" ? (
        <img
          src={src}
          alt={name}
          onError={fail}
          className="mx-auto block max-h-96 max-w-full bg-muted object-contain"
        />
      ) : kind === "video" ? (
        // Captions belong to the file; none can be made up here.
        // oxlint-disable-next-line jsx-a11y/media-has-caption
        <video
          key={src}
          src={src}
          aria-label={name}
          controls
          playsInline
          preload="metadata"
          onError={fail}
          className="block max-h-96 w-full bg-muted"
        />
      ) : kind === "audio" ? (
        <div className="p-3">
          {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
          <audio
            key={src}
            src={src}
            aria-label={name}
            controls
            preload="metadata"
            onError={fail}
            className="block w-full"
          />
        </div>
      ) : kind === "pdf" ? (
        <iframe src={src} title={name} className="block h-96 w-full border-0 bg-muted" />
      ) : kind === "text" ? (
        <Words />
      ) : (
        <Fallback why="There is no preview for this kind of file." />
      )}
    </div>
  );
}
