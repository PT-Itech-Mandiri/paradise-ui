import * as React from "react";
import { FieldLabel } from "@/registry/paradise/ui/field";
import { Form, FormField, FormSubmit } from "@/registry/paradise/ui/form";
import { Input } from "@/registry/paradise/ui/input";
import { toast } from "@/registry/paradise/ui/toast";

const TAKEN = ["SO-1042"];
export default function Demo() {
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  return (
    <Form
      errors={errors}
      onFormSubmit={(values) => {
        const number = String(values.number);
        // Your server answers here. Its errors go to the field with that name.
        const taken = TAKEN.includes(number);
        setErrors(taken ? { number: `${number} is already an order` } : {});
        if (!taken) toast.add({ title: `${number} is made`, type: "success" });
      }}
    >
      <FormField
        name="number"
        defaultValue="SO-1042"
        required
        pattern={/SO-\d{4}/}
        messages={{ valueMissing: "Give it a number", patternMismatch: "Like SO-1042" }}
        reserve
      >
        {({ input }) => (
          <>
            <FieldLabel>Order number</FieldLabel>
            <Input autoCapitalize="characters" {...input} />
          </>
        )}
      </FormField>
      <FormSubmit>Make order</FormSubmit>
    </Form>
  );
}
