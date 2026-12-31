import { DEMOS } from "@/docs/demos";
import { GROUPS, type GroupId, ITEMS } from "@/docs/items";
import { Link } from "@/registry/paradise/ui/link";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { Near } from "../near";
import { Stage } from "./component";

const WIDE = new Set([
  "data-table",
  "chart",
  "glyph",
  "pipo",
  "sidebar",
  "top-bar",
  "table",
  "pagination",
  "combobox",
  "field",
  "stepper",
  "pipe-frame",
  "pipe-progress",
  "spring-tabs",
  "mascot-empty",
  "flip-book",
  "pack-opening",
]);
/** Every component on one page, each in its usual state. */
export default function Board() {
  return (
    <div className="mx-auto flex w-full max-w-[100rem] flex-col gap-10">
      <PageHeader
        title="All components"
        note={`${Object.keys(DEMOS).length} of them, in the look at the top`}
      />
      {(Object.keys(GROUPS) as GroupId[]).map((g) => {
        const list = Object.entries(ITEMS).filter(([id, i]) => i.group === g && DEMOS[id]);
        return (
          list.length > 0 && (
            <section key={g} aria-label={GROUPS[g]} className="flex flex-col gap-4">
              <h2 className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
                {GROUPS[g]}
              </h2>
              <div className="grid grid-flow-dense border-t border-l border-border md:grid-cols-2 xl:grid-cols-3">
                {list.map(([id, i]) => (
                  <div
                    key={id}
                    className={`flex min-w-0 flex-col gap-4 border-r border-b border-border p-5 ${WIDE.has(id) ? "md:col-span-2" : ""}`}
                  >
                    <h3 className="text-sm font-semibold">
                      <Link quiet href={`#/components/${id}`}>
                        {i.title}
                      </Link>
                    </h3>
                    <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden px-1 py-3">
                      {g === "play" ? (
                        <Near>
                          <Stage id={id} />
                        </Near>
                      ) : (
                        <Stage id={id} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        );
      })}
    </div>
  );
}
