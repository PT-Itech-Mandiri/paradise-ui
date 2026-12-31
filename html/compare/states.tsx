import { IconPlus } from "@tabler/icons-react";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Field, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { SelectField } from "@/registry/paradise/ui/select";

const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const SIZES = ["sm", "default", "lg"] as const;
const ICONS = ["icon-sm", "icon", "icon-lg"] as const;
const TONES = [
  "default",
  "neutral",
  "outline",
  "success",
  "warning",
  "info",
  "destructive",
] as const;
/** Every state of the small parts. states.html has the same with class names; data-c says which belongs to which. */
export function States() {
  return (
    <div className="grid gap-4 p-6">
      {VARIANTS.map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          {SIZES.map((s) => (
            <Button key={s} data-c={`${v}-${s}`} variant={v} size={s}>
              <IconPlus />
              Save
            </Button>
          ))}
          {ICONS.map((s) => (
            <Button key={s} data-c={`${v}-${s}`} variant={v} size={s} aria-label="Add">
              <IconPlus />
            </Button>
          ))}
          <Button data-c={`${v}-disabled`} variant={v} disabled>
            Save
          </Button>
          <Button data-c={`${v}-loading`} variant={v} loading>
            Save
          </Button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {TONES.map((t) => (
          <Badge key={t} data-c={`badge-${t}`} variant={t} dot>
            {t}
          </Badge>
        ))}
      </div>
      <div className="grid w-80 gap-3">
        <Field>
          <FieldLabel data-c="label" optional>
            Remark
          </FieldLabel>
          <Input data-c="input" placeholder="Words" />
          <FieldHelp data-c="help">On the delivery note</FieldHelp>
        </Field>
        <Input data-c="input-readonly" readOnly value="Fixed" />
        <Input data-c="input-disabled" disabled />
        <Field invalid>
          <Input data-c="input-wrong" />
        </Field>
        <SelectField aria-label="A" defaultValue="4" options={[{ value: "4", label: "4 in" }]} />
        <SelectField size="sm" aria-label="B" placeholder="Choose" options={[]} />
      </div>
    </div>
  );
}
