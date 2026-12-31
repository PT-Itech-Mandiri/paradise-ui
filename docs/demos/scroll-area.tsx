import { ScrollArea } from "@/registry/paradise/ui/scroll-area";

export default function Demo() {
  return (
    <ScrollArea
      label="Sizes"
      className="h-52 w-full max-w-xs rounded-(--r-field) border border-edge bg-card"
    >
      <ul className="m-0 list-none p-0">
        {Array.from({ length: 24 }, (_, i) => `${i + 1} in`).map((s) => (
          <li key={s} className="border-border px-4 py-2.5 not-last:border-b">
            {s}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
