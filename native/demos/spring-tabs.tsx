import * as React from "react";
import { SpringTabs } from "@/registry/paradise/ui/spring-tabs";

export default function Demo() {
  const [tab, setTab] = React.useState("trails");
  return (
    <SpringTabs
      label="Places"
      value={tab}
      onValueChange={setTab}
      options={[
        { value: "trails", label: "Trails", badge: 24 },
        { value: "lakes", label: "Lakes", badge: 12 },
        { value: "huts", label: "Huts", badge: 8 },
      ]}
    />
  );
}
