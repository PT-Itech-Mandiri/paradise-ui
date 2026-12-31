"use client";
import { IconCalendar } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { field, fieldText, focus } from "@/registry/paradise/lib/look";
import { Button } from "@/registry/paradise/ui/button";
import { Calendar } from "@/registry/paradise/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/paradise/ui/popover";

export type { DateRange };
const show = (d: Date, locale?: string) =>
  d.toLocaleDateString(locale ?? "en-GB", { day: "numeric", month: "short", year: "numeric" });
type Common = {
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  locale?: string;
  "aria-label"?: string;
};
function Trigger({
  text,
  placeholder,
  disabled,
  invalid,
  className,
  id,
  "aria-label": label,
}: Common & { text: string }) {
  return (
    <PopoverTrigger
      id={id}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      aria-label={label && `${label}: ${text || placeholder}`}
      className={cn(
        field,
        fieldText,
        focus,
        "flex h-(--h-md) w-full min-w-0 cursor-pointer items-center gap-2 px-(--pad-field) text-left [--field:var(--pick)] shadow-(--sh-pick) whitespace-nowrap tabular-nums data-popup-open:border-foreground/70",
        className,
      )}
    >
      <IconCalendar aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
      <span className={cn("truncate", !text && "text-muted-foreground")}>
        {text || placeholder}
      </span>
    </PopoverTrigger>
  );
}
export function DatePicker({
  value,
  onValueChange,
  disabledDays,
  placeholder = "Choose a date",
  ...props
}: Common & {
  value: Date | undefined;
  onValueChange: (date: Date | undefined) => void;
  disabledDays?: React.ComponentProps<typeof Calendar>["disabled"];
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger text={value ? show(value, props.locale) : ""} placeholder={placeholder} {...props} />
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-auto p-3"
        data-slot="date-picker"
        aria-label={props["aria-label"] ?? "Calendar"}
      >
        <Calendar
          mode="single"
          autoFocus
          selected={value}
          defaultMonth={value}
          disabled={disabledDays}
          onSelect={(d) => {
            onValueChange(d);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
const back = (days: number): DateRange => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days + 1);
  return { from, to };
};
/** From and to, with the ranges people ask for most beside the days. */
export function DateRangePicker({
  value,
  onValueChange,
  placeholder = "Choose dates",
  presets = [
    { label: "Last 7 days", range: () => back(7) },
    { label: "Last 30 days", range: () => back(30) },
    { label: "Last 90 days", range: () => back(90) },
  ],
  ...props
}: Common & {
  value: DateRange | undefined;
  onValueChange: (range: DateRange | undefined) => void;
  presets?: readonly { label: string; range: () => DateRange }[];
}) {
  const text = value?.from
    ? `${show(value.from, props.locale)} – ${value.to ? show(value.to, props.locale) : "…"}`
    : "";
  return (
    <Popover>
      <Trigger text={text} placeholder={placeholder} {...props} />
      <PopoverContent
        align="start"
        sideOffset={6}
        className="flex w-auto flex-col gap-3 p-3 sm:flex-row"
        data-slot="date-range-picker"
        aria-label={props["aria-label"] ?? "Calendar"}
      >
        <div className="flex flex-wrap gap-1 border-border sm:flex-col sm:border-r sm:pr-3">
          {presets.map((p) => (
            <Button
              key={p.label}
              variant="ghost"
              size="sm"
              className="justify-start"
              onClick={() => onValueChange(p.range())}
            >
              {p.label}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="justify-start text-muted-foreground sm:mt-auto"
            disabled={!value}
            onClick={() => onValueChange(undefined)}
          >
            Clear
          </Button>
        </div>
        <Calendar
          mode="range"
          autoFocus
          selected={value}
          defaultMonth={value?.from}
          onSelect={onValueChange}
        />
      </PopoverContent>
    </Popover>
  );
}
