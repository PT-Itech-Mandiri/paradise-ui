import { CopyButton } from "@/registry/paradise/ui/copy-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex min-w-0 items-center gap-1">
        <code className="truncate">ORDER-1042</code>
        <CopyButton size="icon-sm" label="Copy the order number" text="ORDER-1042" />
      </div>
      <CopyButton text="https://example.com/share/1042">Copy link</CopyButton>
    </div>
  );
}
