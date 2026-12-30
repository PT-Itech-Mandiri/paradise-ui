import { Field, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { Textarea } from "@/registry/paradise/ui/textarea";

export default function Demo() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Remarks for the driver</FieldLabel>
      <Textarea placeholder="Which gate, which crane" />
      <FieldHelp>It grows while you write</FieldHelp>
    </Field>
  );
}
