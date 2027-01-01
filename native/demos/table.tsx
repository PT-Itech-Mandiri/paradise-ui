import { ScrollView } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";

const ROWS = [
  ["Seamless pipe 6 in", 36, 12.4],
  ["Weld neck flange 6 in", 12, 0.1],
  ["Elbow 90, 6 in", 24, 0.5],
] as const;
export default function Demo() {
  const t = useTheme();
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Table label="Goods of the order" inset={t.size.padCell}>
        <TableHead>
          <TableRow>
            <TableHeader>Goods</TableHeader>
            <TableHeader align="end">Pieces</TableHeader>
            <TableHeader align="end">Tons</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {ROWS.map(([goods, count, tons]) => (
            <TableRow key={goods}>
              <TableCell>{goods}</TableCell>
              <TableCell align="end">{count}</TableCell>
              <TableCell align="end">{tons.toFixed(1)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Together</TableCell>
            <TableCell align="end">72</TableCell>
            <TableCell align="end">13.0</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </ScrollView>
  );
}
