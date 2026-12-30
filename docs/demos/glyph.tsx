import * as glyphs from "@/registry/paradise/lib/glyphs";
import { Glyph } from "@/registry/paradise/ui/glyph";

export default function Demo() {
  return (
    <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-4 p-0">
      {Object.entries(glyphs).map(([id, icon]) => (
        <li
          key={id}
          className="flex flex-col items-center gap-1.5 text-center text-xs text-muted-foreground"
        >
          <span className="flex gap-2 text-foreground">
            <Glyph icon={icon} />
            <Glyph icon={icon} filled />
          </span>
          {id}
        </li>
      ))}
    </ul>
  );
}
