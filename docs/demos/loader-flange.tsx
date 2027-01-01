import { LoaderFlange } from "@/registry/paradise/ui/loader-flange";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderFlange size="sm" />
      <LoaderFlange className="text-link" />
      <LoaderFlange size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
