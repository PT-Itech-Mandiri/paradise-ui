import type * as React from "react";
import { Dashboard } from "@/registry/paradise/blocks/dashboard/dashboard";
import { Inbox } from "@/registry/paradise/blocks/inbox/inbox";
import { Orders } from "@/registry/paradise/blocks/orders/orders";
import { Product } from "@/registry/paradise/blocks/product/product";
import { Quotation } from "@/registry/paradise/blocks/quotation/quotation";
import { Settings } from "@/registry/paradise/blocks/settings/settings";
import { SignIn } from "@/registry/paradise/blocks/sign-in/sign-in";

export const SCREENS: Record<string, { label: string; Screen: React.ComponentType }> = {
  dashboard: { label: "Dashboard", Screen: Dashboard },
  orders: { label: "Orders", Screen: Orders },
  product: { label: "Product", Screen: Product },
  quotation: { label: "Quotation", Screen: Quotation },
  settings: { label: "Settings", Screen: Settings },
  inbox: { label: "Inbox", Screen: Inbox },
  "sign-in": { label: "Sign in", Screen: SignIn },
};
