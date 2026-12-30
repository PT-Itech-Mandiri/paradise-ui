import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { NumberField } from "@/registry/paradise/ui/number-field";

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-4">
      <Field className="w-40">
        <FieldLabel>Pieces</FieldLabel>
        <NumberField defaultValue={12} min={1} max={99} />
      </Field>
      <Field className="w-44">
        <FieldLabel>Length</FieldLabel>
        <NumberField defaultValue={6} step={0.5} unit="m" min={0} />
      </Field>
    </div>
  );
}
