import type { ComponentType } from "react";
import button from "./button";
import card from "./card";
import drawer from "./drawer";
import field from "./field";
import listRow from "./list-row";
import switchDemo from "./switch";
import tabs from "./tabs";
import toast from "./toast";

/** The example of each part, by the name of its file. */
export const DEMOS: Record<string, { title: string; Demo: ComponentType }> = {
  button: { title: "Button", Demo: button },
  field: { title: "Input and field", Demo: field },
  switch: { title: "Switch", Demo: switchDemo },
  card: { title: "Card", Demo: card },
  drawer: { title: "Bottom sheet", Demo: drawer },
  tabs: { title: "Tabs", Demo: tabs },
  toast: { title: "Toast", Demo: toast },
  "list-row": { title: "List row", Demo: listRow },
};
