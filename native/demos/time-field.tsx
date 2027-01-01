import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { TimeField } from "@/registry/paradise/ui/time-field";

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Unload from</FieldLabel>
      <TimeField defaultValue="08:30" zone="GMT+7" />
    </Field>
  );
}
