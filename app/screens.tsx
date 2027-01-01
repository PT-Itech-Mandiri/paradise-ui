import type * as React from "react";
import { Dashboard } from "@/registry/paradise/blocks/dashboard/dashboard";
import { Inbox } from "@/registry/paradise/blocks/inbox/inbox";
import { Library } from "@/registry/paradise/blocks/library/library";
import { Orders } from "@/registry/paradise/blocks/orders/orders";
import { Product } from "@/registry/paradise/blocks/product/product";
import { Quotation } from "@/registry/paradise/blocks/quotation/quotation";
import { Settings } from "@/registry/paradise/blocks/settings/settings";
import { SignIn } from "@/registry/paradise/blocks/sign-in/sign-in";
import { Workspace } from "@/registry/paradise/blocks/workspace/workspace";

export const SCREENS: Record<string, { label: string; Screen: React.ComponentType }> = {
  dashboard: { label: "Dashboard", Screen: Dashboard },
  orders: { label: "Orders", Screen: Orders },
  product: { label: "Product", Screen: Product },
  quotation: { label: "Quotation", Screen: Quotation },
  settings: { label: "Settings", Screen: Settings },
  inbox: { label: "Inbox", Screen: Inbox },
  library: { label: "Library", Screen: Library },
  workspace: { label: "Workspace", Screen: Workspace },
  "sign-in": { label: "Sign in", Screen: SignIn },
};
