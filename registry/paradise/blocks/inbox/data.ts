/** Invented conversations with invented companies. */
export type Message = {
  id: number;
  mine: boolean;
  time: string;
  text: string;
  state?: "sent" | "read";
  file?: string;
};
export const TALKS = [
  {
    id: "acme",
    name: "Acme Refinery",
    about: "SO-1042, seamless pipe",
    last: "Can it be here before noon?",
    time: "10:24",
    unread: 2,
    here: true,
  },
  {
    id: "rudi",
    name: "Rudi Elbow",
    about: "Warehouse",
    last: "Rack B is counted",
    time: "09:51",
    unread: 1,
    here: true,
  },
  {
    id: "contoso",
    name: "Contoso Water",
    about: "QT-331, butterfly valves",
    last: "You: The offer is on its way",
    time: "Mon",
    unread: 0,
    here: false,
  },
  {
    id: "ada",
    name: "Ada Flange",
    about: "Purchasing",
    last: "The 10 inch lands on 11 January",
    time: "Mon",
    unread: 0,
    here: true,
  },
  {
    id: "north",
    name: "Northwind Shipyard",
    about: "SO-1047, flanges",
    last: "Thank you",
    time: "22 Dec",
    unread: 0,
    here: false,
  },
  {
    id: "tail",
    name: "Tailspin Foods",
    about: "New customer",
    last: "",
    time: "21 Dec",
    unread: 0,
    here: false,
  },
];
export const FIRST: Record<string, Message[]> = {
  acme: [
    {
      id: 1,
      mine: false,
      time: "10:02",
      text: "Good morning. Where is our pipe for the yearly stop?",
    },
    {
      id: 2,
      mine: true,
      time: "10:05",
      text: "Good morning! It is on truck 7 now. I send you the packing list.",
      state: "read",
    },
    {
      id: 3,
      mine: true,
      time: "10:06",
      text: "36 pipes, 12.4 tons.",
      state: "read",
      file: "SO-1042-packing-list.pdf",
    },
    {
      id: 4,
      mine: false,
      time: "10:21",
      text: "Thanks, that is what we need. The crane is free until 13:00.",
    },
    { id: 5, mine: false, time: "10:24", text: "Can it be here before noon?" },
  ],
  rudi: [
    {
      id: 1,
      mine: false,
      time: "09:51",
      text: "Rack B is counted. 4 pipes more than the list says.",
    },
  ],
  contoso: [{ id: 1, mine: true, time: "Mon", text: "The offer is on its way", state: "read" }],
  ada: [{ id: 1, mine: false, time: "Mon", text: "The 10 inch lands on 11 January" }],
  north: [{ id: 1, mine: false, time: "22 Dec", text: "Thank you" }],
};
