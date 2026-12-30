import { Field, FieldError, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";

export default function Demo() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <Field>
        <FieldLabel>Order number</FieldLabel>
        <Input placeholder="SO-1042" />
        <FieldHelp>It is on the delivery note</FieldHelp>
      </Field>
      <Field invalid>
        <FieldLabel>Weight</FieldLabel>
        <Input defaultValue="twelve" />
        <FieldError match>Write it in numbers</FieldError>
      </Field>
      <Field>
        <FieldLabel optional>Remark</FieldLabel>
        <Input readOnly value="Only the warehouse can write here" />
      </Field>
      <Field disabled>
        <FieldLabel>Price</FieldLabel>
        <Input placeholder="After the count" />
      </Field>
    </div>
  );
}
