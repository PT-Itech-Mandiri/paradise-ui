import { LoaderWheel } from "@/registry/paradise/ui/loader-wheel";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderWheel size="sm" />
      <LoaderWheel className="text-link" />
      <LoaderWheel size="lg" tone="theme" label="Opening the catalogue" />
    </div>
  );
}
