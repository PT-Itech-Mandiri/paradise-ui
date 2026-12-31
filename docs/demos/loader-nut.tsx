import { LoaderNut } from "@/registry/paradise/ui/loader-nut";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderNut size="sm" />
      <LoaderNut className="text-link" />
      <LoaderNut size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
