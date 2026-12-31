"use client";
import { IconCloudUpload } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { fileSize } from "@/registry/paradise/ui/file-item";

export type Refused = { file: File; why: string };
/** Which of the files fit `accept` and `maxSize`, and why the others do not. */
export function sortFiles(
  files: readonly File[],
  accept?: string,
  maxSize?: number,
): { good: File[]; refused: Refused[] } {
  const kinds = accept?.split(",").map((a) => a.trim().toLowerCase());
  const good: File[] = [];
  const refused: Refused[] = [];
  for (const file of files) {
    const name = file.name.toLowerCase();
    const fits =
      !kinds ||
      kinds.some((k) =>
        k.startsWith(".")
          ? name.endsWith(k)
          : k.endsWith("/*")
            ? file.type.startsWith(k.slice(0, -1))
            : file.type === k,
      );
    if (!fits) refused.push({ file, why: `Only ${accept}` });
    else if (maxSize && file.size > maxSize)
      refused.push({ file, why: `Larger than ${fileSize(maxSize)}` });
    else good.push(file);
  }
  return { good, refused };
}
/** Drop files on it, or press it to choose them. It hands them over; show each with `FileItem`. */
export function FileUpload({
  onFiles,
  onRefused,
  accept,
  maxSize,
  multiple = true,
  disabled,
  title = "Drop files here, or choose them",
  note,
  className,
  id,
}: {
  onFiles: (files: File[]) => void;
  onRefused?: (refused: Refused[]) => void;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  title?: string;
  note?: string;
  className?: string;
  id?: string;
}) {
  const [over, setOver] = React.useState(false);
  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const { good, refused } = sortFiles(
      multiple ? [...list] : [...list].slice(0, 1),
      accept,
      maxSize,
    );
    if (good.length) onFiles(good);
    if (refused.length) onRefused?.(refused);
  };
  return (
    <label
      data-slot="file-upload"
      data-over={over || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(!disabled);
      }}
      onDragLeave={(e) => {
        // Going over a word in it is not leaving it.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      className={cn(
        "group/upload flex cursor-pointer flex-col items-center gap-1 rounded-[min(var(--r-box),16px)] border-2 border-dashed border-input bg-card px-5 py-6 text-center text-(length:--fs-control) transition-colors duration-(--m-fast) hover:border-link hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-50 has-[input:active]:bg-accent data-over:border-link data-over:bg-accent",
        className,
      )}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
      <IconCloudUpload
        aria-hidden
        stroke={1.6}
        className="size-8 text-muted-foreground transition-[translate] duration-(--m-pop) ease-(--ease-mark) group-data-over/upload:-translate-y-(--m-pop-shift)"
      />
      <span className="font-semibold">{over ? "Let go to add them" : title}</span>
      {note && <span className="text-(length:--fs-small) text-muted-foreground">{note}</span>}
    </label>
  );
}
