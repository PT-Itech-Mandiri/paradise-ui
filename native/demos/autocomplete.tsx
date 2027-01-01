import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/registry/paradise/ui/autocomplete";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";

const SUBJECTS = ["Pipe for the yearly stop", "Flanges for line 2", "Valves for the pump house"];
export default function Demo() {
  return (
    <Field style={{ width: "100%", maxWidth: 384 }}>
      <FieldLabel>Subject</FieldLabel>
      <Autocomplete items={SUBJECTS} openOnInputClick>
        <AutocompleteInput placeholder="Your own words, or one of these" />
        <AutocompleteContent<string>>
          {(s) => (
            <AutocompleteItem key={s} value={s}>
              {s}
            </AutocompleteItem>
          )}
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  );
}
