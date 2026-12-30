import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { Field, FieldError, FieldLabel } from "@/registry/paradise/ui/field";
import { Form } from "@/registry/paradise/ui/form";
import { Input } from "@/registry/paradise/ui/input";
import { toast } from "@/registry/paradise/ui/toast";

const TAKEN = ["SO-1042"];
export default function Demo() {
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  return (
    <Form
      className="w-full max-w-sm"
      errors={errors}
      onFormSubmit={(values) => {
        const number = String(values.number);
        // Your server answers here. Its errors go to the field with that name.
        const taken = TAKEN.includes(number);
        setErrors(taken ? { number: `${number} is already an order` } : {});
        if (!taken) toast.add({ title: `${number} is made`, type: "success" });
      }}
    >
      <Field name="number">
        <FieldLabel>Order number</FieldLabel>
        <Input required pattern="SO-\d{4}" defaultValue="SO-1042" />
        <FieldError match="valueMissing" reserve>
          Give it a number
        </FieldError>
        <FieldError match="patternMismatch">Like SO-1042</FieldError>
        <FieldError match="customError" />
      </Field>
      <Button type="submit">Make order</Button>
    </Form>
  );
}
