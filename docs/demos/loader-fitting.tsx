import { LoaderFitting } from "@/registry/paradise/ui/loader-fitting";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderFitting size="sm" />
      <LoaderFitting className="text-link" />
      <LoaderFitting size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
