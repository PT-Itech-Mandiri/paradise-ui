import { render } from "@testing-library/react-native";
import type * as React from "react";
import { type Look, LookProvider } from "@/registry/paradise/lib/theme";

export const show = (children: React.ReactNode, look: Partial<Look> = {}, rtl = false) =>
  render(
    <LookProvider first={{ mode: "light", ...look }} remember={null} rtl={rtl}>
      {children}
    </LookProvider>,
  );
