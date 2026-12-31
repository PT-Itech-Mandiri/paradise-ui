import { LoaderKawung } from "@/registry/paradise/ui/loader-kawung";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderKawung size="sm" />
      <LoaderKawung className="text-link" />
      <LoaderKawung size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
