import * as React from "react";
import { View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconDownload,
  IconFileInvoice,
  IconPackage,
  IconPlus,
  IconTruck,
  IconUserPlus,
} from "@/registry/paradise/lib/icons";
import { Beside, Tiles, useWidth } from "@/registry/paradise/lib/layout";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Alert } from "@/registry/paradise/ui/alert";
import { Badge, type BadgeVariant } from "@/registry/paradise/ui/badge";
import { Bento, type BentoItem } from "@/registry/paradise/ui/bento";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardAction, CardBody, CardHeader, CardTitle } from "@/registry/paradise/ui/card";
import {
  AreaChartView,
  BarChartView,
  DonutChart,
  LineChartView,
  RankBars,
  Sparkline,
} from "@/registry/paradise/ui/chart";
import { type DateRange, DateRangePicker } from "@/registry/paradise/ui/date-picker";
import { EditableTable } from "@/registry/paradise/ui/editable-table";
import { Kanban } from "@/registry/paradise/ui/kanban";
import { Link } from "@/registry/paradise/ui/link";
import { Meter } from "@/registry/paradise/ui/meter";
import { Progress } from "@/registry/paradise/ui/progress";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Stat } from "@/registry/paradise/ui/stat";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Text } from "@/registry/paradise/ui/text";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { DUE, GROUPS, MONTHS, RACKS, type State, TONS, WEEKS } from "./data";
import { BOARD, COUNTS, COUNT_COLUMNS, TILES } from "./work";

const STATE: Record<State, BadgeVariant> = {
  Late: "destructive",
  Packing: "warning",
  "On the road": "info",
  Delivered: "success",
};
const tons = (n: number) => `${n.toLocaleString("en")} t`;

const NUMBERS = [
  {
    label: "Sold in December",
    value: "1,084",
    unit: "t",
    change: 8,
    note: "on November",
    line: "Rising since September",
    values: [771, 831, 789, 899, 938, 1084],
  },
  {
    label: "Open quotations",
    value: "49",
    change: -6,
    good: false,
    note: "on last week",
    line: "52, now 49",
    values: [34, 41, 38, 47, 44, 52, 49],
  },
  {
    label: "Delivered on time",
    value: "94",
    unit: "%",
    change: 3,
    note: "on November",
    line: "Rising to 94 percent",
    values: [88, 90, 87, 91, 91, 94],
  },
  {
    label: "Days to pay",
    value: "37",
    change: -4,
    note: "on November",
    line: "Falling to 37 days",
    values: [44, 43, 45, 41, 41, 37],
  },
];

/** The orders that are due. A narrow card leaves the goods out. */
function Due() {
  const [width, onLayout] = useWidth();
  const goods = width >= 640;
  return (
    <View onLayout={onLayout}>
      <Table label="Orders that are due soon">
        <TableHead>
          <TableRow>
            <TableHeader>Order</TableHeader>
            <TableHeader>Customer</TableHeader>
            {goods && <TableHeader>Goods</TableHeader>}
            <TableHeader align="end">Tons</TableHeader>
            <TableHeader>Due</TableHeader>
            <TableHeader>State</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {DUE.map((o) => (
            <TableRow key={o.id}>
              <TableCell>{o.id}</TableCell>
              <TableCell>{o.customer}</TableCell>
              {goods && <TableCell>{o.goods}</TableCell>}
              <TableCell align="end">{o.tons.toFixed(1)}</TableCell>
              <TableCell>{o.due}</TableCell>
              <TableCell>
                <Badge dot variant={STATE[o.state]}>
                  {o.state}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );
}

export function Dashboard({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const [view, setView] = React.useState<"months" | "groups">("months");
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 6, 1),
    to: new Date(2026, 11, 31),
  });
  const [warned, setWarned] = React.useState(true);
  const [tiles, setTiles] = React.useState<BentoItem[]>(TILES);
  const [board, setBoard] = React.useState(BOARD);
  const [counts, setCounts] = React.useState(COUNTS);
  const [counting, setCounting] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const count = () => {
    setCounting(true);
    timer.current = setTimeout(() => setCounting(false), 1200);
  };
  const tile = { gap: 12 } as const;
  return (
    <AppShell page="dashboard" crumbs={[{ label: "Home" }]} onNavigate={onNavigate}>
      <PageHeader title="Good morning" note="Five orders are due before the holidays.">
        <DateRangePicker
          accessibilityLabel="Dates of the numbers"
          value={range}
          onValueChange={setRange}
        />
        <Button
          variant="outline"
          onPress={() =>
            toast.add({
              title: "The report is ready",
              description: "December, 4 pages",
              type: "success",
            })
          }
        >
          <IconDownload />
          Report
        </Button>
        <Button onPress={() => onNavigate?.("quotation")}>
          <IconPlus />
          New quotation
        </Button>
      </PageHeader>
      {warned && (
        <Alert tone="warning" title="Rack B is nearly full" onClose={() => setWarned(false)}>
          41 tons of 6 inch pipe arrive on Friday.{" "}
          <Link onPress={() => onNavigate?.("product")}>Find room for them</Link>
        </Alert>
      )}
      <Tiles min={148}>
        {NUMBERS.map(({ line, values, ...n }, i) => (
          <Stat key={n.label} {...n} style={{ flex: 1 }}>
            <Sparkline
              label={line}
              values={values}
              color={i ? t.colors[`chart${i + 1}` as "chart2"] : undefined}
              style={{ marginTop: 8 }}
            />
          </Stat>
        ))}
      </Tiles>
      <Beside from={820} share={[1.7, 1]}>
        <Card>
          <CardHeader>
            <CardTitle>Tons sold</CardTitle>
            <CardAction>
              <SegmentedControl
                size="sm"
                label="Show tons sold by"
                value={view}
                onValueChange={setView}
                options={[
                  { value: "months", label: "Months" },
                  { value: "groups", label: "Groups" },
                ]}
              />
            </CardAction>
          </CardHeader>
          <CardBody style={{ minHeight: 280 }}>
            {view === "months" ? (
              <BarChartView
                label="Tons sold in each month by group"
                stacked
                data={MONTHS}
                x="month"
                format={tons}
                series={[
                  { key: "pipe", label: "Pipe" },
                  { key: "fittings", label: "Fittings" },
                  { key: "valves", label: "Valves" },
                ]}
              />
            ) : (
              <DonutChart
                label="Tons sold in December by group"
                parts={GROUPS}
                format={tons}
                totalLabel="in December"
              />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Room in the warehouse</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" loading={counting} onPress={count}>
                Count again
              </Button>
            </CardAction>
          </CardHeader>
          <CardBody style={{ gap: 16 }}>
            {RACKS.map((r) =>
              counting ? (
                <Skeleton key={r.label} style={{ height: 36 }} />
              ) : (
                <Meter key={r.label} label={r.label} value={r.value} tone={r.tone} />
              ),
            )}
            <Progress label="Year count, 312 of 480 shelves" value={65} />
          </CardBody>
        </Card>
      </Beside>
      <Beside from={820} share={[1.7, 1]}>
        <Card style={{ overflow: "hidden" }}>
          <CardHeader>
            <CardTitle>Due soon</CardTitle>
            <CardAction>
              <Link onPress={() => onNavigate?.("orders")}>All orders</Link>
            </CardAction>
          </CardHeader>
          <Due />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Today</CardTitle>
          </CardHeader>
          <CardBody>
            <Timeline>
              <TimelineItem
                icon={<IconTruck />}
                tone="success"
                title="SO-1051 left for the waterworks"
                time="09:40"
              >
                <Text role="small" ink="mutedForeground">
                  2 pallets, truck 7
                </Text>
              </TimelineItem>
              <TimelineItem
                icon={<IconFileInvoice />}
                tone="primary"
                title="Quotation QT-338 accepted"
                time="09:12"
              />
              <TimelineItem
                icon={<IconPackage />}
                tone="warning"
                title="8 gaskets missing in SO-1047"
                time="08:55"
              />
              <TimelineItem icon={<IconUserPlus />} title="Someone joined the team" time="08:30" />
            </Timeline>
          </CardBody>
        </Card>
      </Beside>
      <Beside from={820}>
        <Card>
          <CardHeader>
            <CardTitle>Quotations asked and won</CardTitle>
          </CardHeader>
          <CardBody>
            <LineChartView
              label="Quotations asked and won in each week"
              data={WEEKS}
              x="week"
              height={200}
              series={[
                { key: "asked", label: "Asked" },
                { key: "won", label: "Won" },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>In and out of the yard</CardTitle>
          </CardHeader>
          <CardBody>
            <AreaChartView
              label="Tons in and out of the yard in each day of this week"
              data={TONS}
              x="day"
              height={200}
              format={tons}
              series={[
                { key: "in", label: "In", color: t.colors.chart3 },
                { key: "out", label: "Out", color: t.colors.chart2 },
              ]}
            />
          </CardBody>
        </Card>
      </Beside>
      <Bento label="Goods and counts" items={tiles} onItemsChange={setTiles}>
        {(item) =>
          item.id === "goods" ? (
            <View style={tile}>
              <Text role="subheading">Tons by goods</Text>
              <RankBars label="Tons by goods in December" items={GROUPS} format={tons} />
            </View>
          ) : (
            <View style={tile}>
              <Text role="subheading">Counts to check</Text>
              <EditableTable
                label="Counts to check"
                rows={counts}
                onRowsChange={setCounts}
                columns={COUNT_COLUMNS}
                rowId={(c) => c.id}
                rowName={(c) => c.item}
              />
            </View>
          )
        }
      </Bento>
      <Card>
        <CardHeader>
          <CardTitle>Work of this week</CardTitle>
        </CardHeader>
        <CardBody>
          <Kanban
            label="Orders of this week"
            columns={board}
            onColumnsChange={setBoard}
            cardName={(c) => c.id}
          >
            {(c) => (
              <View>
                <Text role="label">{c.id}</Text>
                <Text role="small" ink="mutedForeground">
                  {c.customer}
                </Text>
              </View>
            )}
          </Kanban>
        </CardBody>
      </Card>
    </AppShell>
  );
}
