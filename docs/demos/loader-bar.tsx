import { LoaderBar } from "@/registry/paradise/ui/loader-bar";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderBar tone="theme" />
      <LoaderBar size="lg" tone="theme" value={65} label="Counting the yard" />
    </div>
  );
}
