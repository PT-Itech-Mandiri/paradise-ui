import { Skeleton } from "@/registry/paradise/ui/skeleton";

export default function Demo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Skeleton className="size-11 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="w-2/3" />
        <Skeleton className="h-3.5" />
      </div>
    </div>
  );
}
