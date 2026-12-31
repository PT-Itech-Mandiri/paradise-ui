import { LoaderDots } from "@/registry/paradise/ui/loader-dots";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderDots size="sm" />
      <LoaderDots className="text-link" />
      <LoaderDots size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
