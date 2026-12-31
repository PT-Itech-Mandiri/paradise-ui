import { LoaderGauge } from "@/registry/paradise/ui/loader-gauge";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LoaderGauge size="sm" />
      <LoaderGauge size="lg" tone="theme" />
      <LoaderGauge size="lg" tone="theme" value={65} label="Testing the line" />
    </div>
  );
}
