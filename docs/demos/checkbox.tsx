import * as React from "react";
import { Checkbox, CheckboxGroup } from "@/registry/paradise/ui/checkbox";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";

const PAPERS = ["Mill certificate", "Packing list", "Inspection report"];
export default function Demo() {
  const [on, setOn] = React.useState(["Mill certificate"]);
  return (
    <div className="flex flex-col gap-2.5">
      <FieldItem>
        <Checkbox
          checked={on.length === PAPERS.length}
          indeterminate={on.length > 0 && on.length < PAPERS.length}
          onCheckedChange={(all) => setOn(all ? PAPERS : [])}
        />
        <FieldLabel>All papers</FieldLabel>
      </FieldItem>
      <CheckboxGroup value={on} onValueChange={setOn} aria-label="Papers" className="pl-7">
        {PAPERS.map((p) => (
          <FieldItem key={p}>
            <Checkbox value={p} />
            <FieldLabel>{p}</FieldLabel>
          </FieldItem>
        ))}
      </CheckboxGroup>
      <FieldItem disabled>
        <Checkbox disabled />
        <FieldLabel>Paint report, not for this steel</FieldLabel>
      </FieldItem>
    </div>
  );
}
