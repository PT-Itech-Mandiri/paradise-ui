import { Spinner } from "@/registry/paradise/ui/spinner";

export default function Demo() {
  return (
    <div className="flex items-center gap-5">
      <Spinner />
      <Spinner className="size-6 text-link" />
      <Spinner className="size-9 text-muted-foreground" />
    </div>
  );
}
