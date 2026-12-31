import { LoaderRing } from "@/registry/paradise/ui/loader-ring";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderRing size="sm" />
      <LoaderRing size="lg" tone="theme" />
      <LoaderRing size="lg" tone="theme" value={65} label="Counting the yard" />
    </div>
  );
}
