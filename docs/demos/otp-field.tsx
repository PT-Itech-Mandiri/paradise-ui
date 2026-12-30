import { Field, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { OtpField } from "@/registry/paradise/ui/otp-field";

export default function Demo() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Code</FieldLabel>
      <OtpField split={3} defaultValue="421" />
      <FieldHelp>Six numbers, sent to your phone</FieldHelp>
    </Field>
  );
}
