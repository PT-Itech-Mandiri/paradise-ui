import { DrumPicker } from "@/registry/paradise/ui/drum-picker";

const two = (n: number) => String(n).padStart(2, "0");
const list = (n: number, by = 1) =>
  Array.from({ length: n }, (_, i) => ({ value: two(i * by), label: two(i * by) }));

export default function Demo() {
  return (
    <DrumPicker
      label="Delivery"
      defaultValue={{ day: "wed", hour: "09", minute: "30" }}
      columns={[
        {
          id: "day",
          label: "Day",
          wide: true,
          options: [
            { value: "mon", label: "Monday" },
            { value: "tue", label: "Tuesday" },
            { value: "wed", label: "Wednesday" },
            { value: "thu", label: "Thursday" },
            { value: "fri", label: "Friday" },
          ],
        },
        { id: "hour", label: "Hour", options: list(24) },
        { id: "minute", label: "Minute", options: list(4, 15) },
      ]}
    />
  );
}
