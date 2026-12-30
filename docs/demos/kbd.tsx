import { Kbd, KbdGroup } from "@/registry/paradise/ui/kbd";

export default function Demo() {
  return (
    <p className="flex items-center gap-2">
      Search with
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      and leave with <Kbd>Esc</Kbd>
    </p>
  );
}
