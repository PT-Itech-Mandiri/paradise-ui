import { LoaderLoop } from "@/registry/paradise/ui/loader-loop";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderLoop size="sm" />
      <LoaderLoop className="text-link" />
      <LoaderLoop size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
