/** Invented numbers of an invented company. */
export const MONTHS = [
  { month: "Jul", pipe: 412, fittings: 238, valves: 121 },
  { month: "Aug", pipe: 446, fittings: 251, valves: 134 },
  { month: "Sep", pipe: 398, fittings: 262, valves: 129 },
  { month: "Oct", pipe: 473, fittings: 274, valves: 152 },
  { month: "Nov", pipe: 521, fittings: 268, valves: 149 },
  { month: "Dec", pipe: 548, fittings: 301, valves: 171 },
];
export const WEEKS = [
  { week: "W45", asked: 34, won: 12 },
  { week: "W46", asked: 41, won: 15 },
  { week: "W47", asked: 38, won: 17 },
  { week: "W48", asked: 47, won: 16 },
  { week: "W49", asked: 44, won: 21 },
  { week: "W50", asked: 52, won: 23 },
  { week: "W51", asked: 49, won: 26 },
];
export const TONS = [
  { day: "Mon", in: 42, out: 36 },
  { day: "Tue", in: 35, out: 48 },
  { day: "Wed", in: 58, out: 44 },
  { day: "Thu", in: 47, out: 61 },
  { day: "Fri", in: 39, out: 57 },
  { day: "Sat", in: 18, out: 22 },
];
export const GROUPS = [
  { label: "Pipe", value: 548 },
  { label: "Fittings", value: 301 },
  { label: "Valves", value: 171 },
  { label: "Gaskets and bolts", value: 64 },
];
export type State = "Late" | "Packing" | "On the road" | "Delivered";
export const DUE: {
  id: string;
  customer: string;
  goods: string;
  due: string;
  tons: number;
  state: State;
}[] = [
  {
    id: "SO-1042",
    customer: "Acme Refinery",
    goods: "Seamless pipe 6 in, SCH 40",
    due: "28 Dec",
    tons: 12.4,
    state: "Late",
  },
  {
    id: "SO-1047",
    customer: "Northwind Shipyard",
    goods: "Weld neck flange, 150#",
    due: "30 Dec",
    tons: 3.1,
    state: "Packing",
  },
  {
    id: "SO-1051",
    customer: "Contoso Water",
    goods: "Butterfly valve 8 in",
    due: "30 Dec",
    tons: 1.8,
    state: "On the road",
  },
  {
    id: "SO-1053",
    customer: "Fabrikam Power",
    goods: "Elbow 90, long radius",
    due: "2 Jan",
    tons: 4.6,
    state: "Packing",
  },
  {
    id: "SO-1038",
    customer: "Tailspin Foods",
    goods: "Stainless pipe 2 in, 304L",
    due: "27 Dec",
    tons: 0.9,
    state: "Delivered",
  },
];
export const RACKS = [
  { label: "Rack A, pipe to 4 in", value: 64, tone: "success" as const },
  { label: "Rack B, pipe over 4 in", value: 91, tone: "destructive" as const },
  { label: "Rack C, fittings", value: 78, tone: "warning" as const },
  { label: "Yard, plate and beam", value: 43, tone: "success" as const },
];
