import * as React from "react";
import { View } from "react-native";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/registry/paradise/ui/combobox";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";

const PORTS = ["Bay of Test", "Lake Sample", "Mount Demo", "Port Example", "Port Placeholder"];
const PAPERS = ["Mill certificate", "Packing list", "Inspection report", "Paint report"];
/** Stands for your server. */
const search = (text: string) =>
  new Promise<string[]>((found) =>
    setTimeout(() => found(PORTS.filter((p) => p.toLowerCase().includes(text.toLowerCase()))), 500),
  );
const row = (p: string) => (
  <ComboboxItem key={p} value={p}>
    {p}
  </ComboboxItem>
);

export default function Demo() {
  const [found, setFound] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);
  const last = React.useRef(0);
  return (
    <View style={{ gap: 16 }}>
      <Field>
        <FieldLabel>One</FieldLabel>
        <Combobox items={PORTS} defaultValue="Port Example">
          <ComboboxInput placeholder="Choose a port" />
          <ComboboxContent<string>>{row}</ComboboxContent>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel>From a server</FieldLabel>
        <Combobox
          items={found}
          filter={null}
          onInputValueChange={(text, { reason }) => {
            if (reason === "item-press") return;
            last.current += 1;
            const mine = last.current;
            setBusy(true);
            void search(text).then((list) => {
              if (mine !== last.current) return;
              setFound(list);
              setBusy(false);
            });
          }}
        >
          <ComboboxInput placeholder="Type port" />
          <ComboboxContent<string> loading={busy} status={found.length ? undefined : "Type a name"}>
            {row}
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel>Several</FieldLabel>
        <Combobox multiple items={PAPERS} defaultValue={["Mill certificate", "Packing list"]}>
          <ComboboxChips<string> placeholder="Choose papers" />
          <ComboboxContent<string>>{row}</ComboboxContent>
        </Combobox>
      </Field>
    </View>
  );
}
