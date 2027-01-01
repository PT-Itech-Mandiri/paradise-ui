import { Field, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { Textarea } from "@/registry/paradise/ui/textarea";

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Remarks for the driver</FieldLabel>
      <Textarea placeholder="Which gate, which crane" />
      <FieldHelp>It grows while you write</FieldHelp>
    </Field>
  );
}
