import { DiffView } from "@/registry/paradise/ui/diff-view";

const BEFORE = `export function total(rows) {
  let sum = 0;
  for (const row of rows) {
    sum += row.count;
  }
  return sum;
}

export const name = "first draft";`;
const AFTER = `export function total(rows) {
  let sum = 0;
  for (const row of rows) {
    sum += row.count ?? 0;
  }
  return sum;
}

export const name = "second draft";
export const done = true;`;

export default function Demo() {
  return <DiffView label="total.js" className="w-full max-w-3xl" before={BEFORE} after={AFTER} />;
}
