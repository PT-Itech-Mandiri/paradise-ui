/** What a list to choose from is made of, for a combobox and an autocomplete. */
export type Group<V> = { value?: string; items: readonly V[] };

const isGroup = (item: unknown): item is Group<unknown> =>
  !!item && typeof item === "object" && Array.isArray((item as Group<unknown>).items);
/** The words of a choice: its `label` if it is an object with one. */
export const labelOf = (item: unknown): string =>
  item && typeof item === "object"
    ? String((item as { label?: unknown }).label ?? (item as { value?: unknown }).value ?? "")
    : item === null || item === undefined
      ? ""
      : String(item);
export const same = (a: unknown, b: unknown) =>
  Object.is(a, b) ||
  (!!a &&
    !!b &&
    typeof a === "object" &&
    typeof b === "object" &&
    "value" in a &&
    "value" in b &&
    a.value === b.value);
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
/** Compares without accents and capitals. */
export const FILTER = {
  contains: (item: unknown, text: string) => fold(labelOf(item)).includes(fold(text)),
  startsWith: (item: unknown, text: string) => fold(labelOf(item)).startsWith(fold(text)),
  endsWith: (item: unknown, text: string) => fold(labelOf(item)).endsWith(fold(text)),
};
export type Filter = ((item: unknown, text: string) => boolean) | null | undefined;
/** What fits the text: `shown` as it is drawn, in groups if given so, and `flat` for the arrow keys. */
export function narrow(items: readonly unknown[], text: string, filter: Filter) {
  const test = filter === undefined ? FILTER.contains : filter;
  const keep = (list: readonly unknown[]) =>
    test && text.trim() ? list.filter((i) => test(i, text.trim())) : [...list];
  const shown = items.some(isGroup)
    ? (items as Group<unknown>[])
        .map((g) => ({ ...g, items: keep(g.items) }))
        .filter((g) => g.items.length)
    : keep(items);
  const flat = shown.flatMap((i) => (isGroup(i) ? i.items : [i]));
  return { shown, flat };
}
