/** Invented conversations with invented places. */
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
    id: "refinery",
    name: "Refinery A",
    about: "SO-1042, seamless pipe",
    last: "Can it be here before noon?",
    time: "10:24",
    unread: 2,
    here: true,
  },
  {
    id: "store",
    name: "Warehouse lead",
    about: "Warehouse",
    last: "Rack B is counted",
    time: "09:51",
    unread: 1,
    here: true,
  },
  {
    id: "water",
    name: "Waterworks",
    about: "QT-331, butterfly valves",
    last: "You: The offer is on its way",
    time: "Mon",
    unread: 0,
    here: false,
  },
  {
    id: "buyer",
    name: "Buyer",
    about: "Purchasing",
    last: "The 10 inch lands on 11 January",
    time: "Mon",
    unread: 0,
    here: true,
  },
  {
    id: "shipyard",
    name: "Shipyard",
    about: "SO-1047, flanges",
    last: "Thank you",
    time: "22 Dec",
    unread: 0,
    here: false,
  },
  {
    id: "food",
    name: "Food plant",
    about: "New customer",
    last: "",
    time: "21 Dec",
    unread: 0,
    here: false,
  },
];
export const FIRST: Record<string, Message[]> = {
  refinery: [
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
  store: [
    {
      id: 1,
      mine: false,
      time: "09:51",
      text: "Rack B is counted. 4 pipes more than the list says.",
    },
  ],
  water: [{ id: 1, mine: true, time: "Mon", text: "The offer is on its way", state: "read" }],
  buyer: [{ id: 1, mine: false, time: "Mon", text: "The 10 inch lands on 11 January" }],
  shipyard: [{ id: 1, mine: false, time: "22 Dec", text: "Thank you" }],
};
