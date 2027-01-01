/** Invented. `search` stands for a server: it takes a moment, and now and then nothing fits. */
/** `label` is what the field shows once one is chosen. */
export type Customer = { id: string; name: string; label: string; city: string; pays: string };
const ALL: Customer[] = [
  {
    id: "refinery",
    name: "Refinery A",
    label: "Refinery A",
    city: "Port Example",
    pays: "30 days",
  },
  { id: "water", name: "Waterworks", label: "Waterworks", city: "Lake Sample", pays: "45 days" },
  { id: "power", name: "Power plant", label: "Power plant", city: "Mount Demo", pays: "30 days" },
  {
    id: "chemical",
    name: "Chemical works",
    label: "Chemical works",
    city: "Port Example",
    pays: "14 days",
  },
  { id: "shipyard", name: "Shipyard", label: "Shipyard", city: "Bay of Test", pays: "60 days" },
  { id: "paper", name: "Paper mill", label: "Paper mill", city: "Mount Demo", pays: "In advance" },
  { id: "food", name: "Food plant", label: "Food plant", city: "Lake Sample", pays: "30 days" },
];
export const FIRST_CUSTOMER = ALL[2] as Customer;
export function searchCustomers(text: string, signal: AbortSignal): Promise<Customer[]> {
  return new Promise((found, stop) => {
    const t = setTimeout(
      () =>
        found(ALL.filter((c) => `${c.name} ${c.city}`.toLowerCase().includes(text.toLowerCase()))),
      450,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      stop(new DOMException("Another letter was typed", "AbortError"));
    });
  });
}
export const SUBJECTS = [
  "Pipe for the yearly stop",
  "Flanges for line 2",
  "Valves for the pump house",
  "Spare gaskets",
  "Steel for the new hall",
];
export const PAPERS = [
  "Mill certificate",
  "Certificate of origin",
  "Packing list",
  "Inspection report",
  "Paint report",
  "Dimension report",
];
export const GOODS = [
  { value: "pipe-6", label: "Seamless pipe 6 in, SCH 40", unit: "m", price: 58 },
  { value: "flange-4", label: "Weld neck flange 4 in, 150#", unit: "pcs", price: 41 },
  { value: "elbow-6", label: "Elbow 90, 6 in, long radius", unit: "pcs", price: 36 },
  { value: "valve-8", label: "Butterfly valve 8 in", unit: "pcs", price: 312 },
  { value: "gasket-6", label: "Spiral gasket 6 in", unit: "pcs", price: 7 },
];
export type Line = { key: number; goods: string; count: number };
export const sum = (lines: readonly Line[], less: number) =>
  Math.round(
    lines.reduce((n, l) => n + l.count * (GOODS.find((g) => g.value === l.goods)?.price ?? 0), 0) *
      (1 - less / 100),
  );
