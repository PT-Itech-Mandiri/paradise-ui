import * as React from "react";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";

export default function Demo() {
  const [tab, setTab] = React.useState("pipes");
  return (
    <SpringTabs
      label="Inventory groups"
      value={tab}
      onValueChange={setTab}
      options={[
        { value: "pipes", label: "Pipes", badge: 24 },
        { value: "flanges", label: "Flanges", badge: 12 },
        { value: "valves", label: "Valves", badge: 8 },
      ]}
    />
  );
}
