import {
  AreaChartView,
  BarChartView,
  DonutChart,
  LineChartView,
  RankBars,
} from "@/registry/paradise/ui/chart";

const WEEK = [
  { day: "Mon", in: 42, out: 36 },
  { day: "Tue", in: 35, out: 48 },
  { day: "Wed", in: 58, out: 44 },
  { day: "Thu", in: 47, out: 61 },
  { day: "Fri", in: 39, out: 57 },
];
const SERIES = [
  { key: "in", label: "In" },
  { key: "out", label: "Out" },
];
export default function Demo() {
  return (
    <div className="grid w-full gap-8 sm:grid-cols-2">
      <BarChartView
        label="Tons in and out, as bars"
        data={WEEK}
        x="day"
        series={SERIES}
        height={180}
      />
      <LineChartView
        label="Tons in and out, as lines"
        data={WEEK}
        x="day"
        series={SERIES}
        height={180}
      />
      <AreaChartView
        label="Tons out"
        data={WEEK}
        x="day"
        series={[{ key: "out", label: "Out", color: "var(--chart-3)" }]}
        height={180}
        legend
      />
      <DonutChart
        label="What was sold"
        totalLabel="tons"
        parts={[
          { label: "Pipe", value: 548 },
          { label: "Fittings", value: 301 },
          { label: "Valves", value: 171 },
        ]}
      />
      <RankBars
        label="Tons by customer"
        className="sm:col-span-2"
        top={4}
        items={[
          { label: "Acme Refinery", value: 312 },
          { label: "Contoso Water", value: 248 },
          { label: "Fabrikam Power", value: 190 },
          { label: "Litware Chemical", value: 121 },
          { label: "Proseware Mills", value: 64 },
          { label: "Tailspin Foods", value: 41 },
        ]}
      />
    </div>
  );
}
