import { RangeFaders } from "@/registry/paradise/ui/range-faders";

const counts = [2, 5, 9, 14, 22, 31, 27, 24, 18, 15, 11, 8, 6, 4, 3, 2, 2, 1, 1, 1];

export default function Demo() {
  return (
    <RangeFaders
      label="Pipe length"
      min={0}
      max={2000}
      step={100}
      defaultValue={[300, 1200]}
      counts={counts}
      names={["Shortest", "Longest"]}
      format={(n) => `${n.toLocaleString("en")} mm`}
    />
  );
}
