/** Invented work of a workshop team: roles, not people. */
import type { CalendarEvent } from "@/registry/paradise/ui/month-calendar";
import type { Notice } from "@/registry/paradise/ui/notification-list";
import type { Task } from "@/registry/paradise/ui/gantt";
import type { Reaction } from "@/registry/paradise/ui/reactions";

const day = (d: number, hour = 0, minute = 0) => new Date(2027, 0, d, hour, minute);
/** The day the demo stands on. */
export const TODAY = day(12);

export const EVENTS: readonly CalendarEvent[] = [
  { id: "e1", title: "Toolbox talk", date: day(4), tone: "info" },
  { id: "e2", title: "Crane check", date: day(8), tone: "warning" },
  { id: "e3", title: "Pressure test, line 12", date: day(12), tone: "primary" },
  { id: "e4", title: "Welder ticket renewal", date: day(12), tone: "destructive" },
  { id: "e5", title: "Site visit", date: day(12), tone: "success" },
  { id: "e6", title: "Shutdown window", date: day(18), end: day(21), tone: "warning" },
  { id: "e7", title: "Handover", date: day(28), tone: "success" },
];

export const TASKS: readonly Task[] = [
  { id: "t1", name: "Bevels", start: day(6), end: day(9), tone: "success" },
  { id: "t2", name: "Fit-up line 12", start: day(9), end: day(13), tone: "primary" },
  { id: "t3", name: "Weld spools", start: day(11), end: day(17), tone: "primary" },
  { id: "t4", name: "Radiography", start: day(16), end: day(18), tone: "info" },
  { id: "t5", name: "Paint", start: day(19), end: day(22), tone: "warning" },
];

export const NOTICES: readonly Notice[] = [
  { id: "n1", title: "Joint J-14 passed", text: "Inspector signed the sheet", at: day(12, 9, 40) },
  { id: "n2", title: "Rod stock is low", text: "Storekeeper asks to reorder", at: day(12, 8, 5) },
  { id: "n3", title: "Drawing revised", text: "Line 12, revision C", at: day(11, 16, 20) },
  { id: "n4", title: "Permit closed", text: "Hot work in bay 2", at: day(11, 11, 0), read: true },
  { id: "n5", title: "New shift plan", text: "From Monday", at: day(8, 14, 30), read: true },
];

export type Said = {
  id: string;
  from: string;
  time: string;
  text: string;
  mine?: boolean;
  reactions: Reaction[];
};
export const TALK: readonly Said[] = [
  {
    id: "m1",
    from: "Fitter",
    time: "09:12",
    text: "Spool 3 is tacked. Can someone check the gap?",
    reactions: [{ emoji: "👍", count: 2 }],
  },
  {
    id: "m2",
    from: "Welder",
    time: "09:15",
    text: "On my way. Root pass right after.",
    reactions: [{ emoji: "🔧", count: 1 }],
  },
  {
    id: "m3",
    from: "You",
    mine: true,
    time: "09:20",
    text: "Procedure is updated, see the review tab.",
    reactions: [{ emoji: "✅", count: 3, mine: true }],
  },
];

export const LOG = `08:02 INFO  shift started, bay 2
08:14 INFO  preheat on joint J-14
08:31 WARN  preheat below 100 C, waiting
08:40 INFO  preheat reached 112 C
09:05 ERROR gas flow stopped on station 3
09:09 INFO  gas bottle changed, flow restored
09:48 OK    root pass accepted`;

export const BEFORE = `process: stick
preheat_c: 80
interpass_max_c: 250
root: 2.5 mm rod
fill: 3.2 mm rod
check: visual`;
export const AFTER = `process: TIG root, stick fill
preheat_c: 100
interpass_max_c: 250
root: 2.4 mm wire
fill: 3.2 mm rod
check: visual
check: radiography`;
