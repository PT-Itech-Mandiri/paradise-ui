/** Invented orders of invented customers. The same number always gives the same order. */
export const STATES = ["New", "Packing", "On the road", "Delivered", "Late"] as const;
export type State = (typeof STATES)[number];
export type Order = {
  id: string;
  customer: string;
  goods: string;
  day: number;
  tons: number;
  value: number;
  state: State;
  by: string;
};
const CUSTOMERS = [
  "Acme Refinery",
  "Northwind Shipyard",
  "Contoso Water",
  "Fabrikam Power",
  "Tailspin Foods",
  "Litware Chemical",
  "Proseware Mills",
];
const GOODS = [
  "Seamless pipe 6 in, SCH 40",
  "Weld neck flange 4 in, 150#",
  "Butterfly valve 8 in",
  "Elbow 90, long radius",
  "Stainless pipe 2 in, 304L",
  "Spiral gasket 6 in",
  "Stud bolt M20",
  "Equal tee 3 in",
];
export const PEOPLE = ["Mira Gasket", "Rudi Elbow", "Tom Valve", "Ada Flange"];
const at = <T>(list: readonly T[], n: number) => list[n % list.length] as T;
export const ORDERS: Order[] = Array.from({ length: 87 }, (_, i) => {
  const n = (i * 7919 + 104_729) % 9973;
  return {
    id: `SO-${1060 - i}`,
    customer: at(CUSTOMERS, n),
    goods: at(GOODS, Math.floor(n / 7)),
    day: Date.UTC(2026, 11, 30) - Math.floor(i * 0.9) * 864e5,
    tons: ((n % 190) + 4) / 10,
    value: (n % 870) * 100 + 4200,
    state:
      i < 4
        ? "New"
        : i < 14
          ? at(["Packing", "On the road", "Late", "New", "Packing"] as const, n)
          : at(["Delivered", "Delivered", "On the road", "Delivered", "Late"] as const, n),
    by: at(PEOPLE, n + i),
  };
});
export const day = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
export const money = (n: number) => `$${n.toLocaleString("en")}`;
