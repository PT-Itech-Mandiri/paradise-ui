import { NAMESPACE } from "@/address";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import {
  ACCENT_IDS,
  accentColours,
  contrastReport,
  STYLE_IDS,
  styleColours,
} from "@/themes/colours";
import { DENSITY, DENSITY_IDS, STYLE_DENSITY, STYLES } from "@/themes/shape";
import { Command } from "../code";
import { usePace } from "../look";

const SHOWN = [
  "background",
  "card",
  "muted",
  "accent",
  "primary",
  "secondary",
  "sidebar",
  "border",
  "input",
  "success",
  "warning",
  "info",
  "destructive",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
];
const WORST = contrastReport().reduce((a, b) => (b.ratio / b.least < a.ratio / a.least ? b : a));

export default function Themes() {
  const { look } = useLook();
  const [pace, setPace] = usePace();
  const colours = {
    ...styleColours(look.style, look.mode),
    ...accentColours(look.accent, look.mode),
  };
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header>
        <h1 className="font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          Styles and colours
        </h1>
        <p className="mt-1 max-w-[66ch] text-lg text-muted-foreground">
          A style is a list of values: corners, lines, shadows, weight, movement and colours. The
          components are the same files in all of them.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{`${STYLES[look.style].name}, ${look.accent}, ${look.mode}`}</CardTitle>
          <CardText>Change it at the top of the page</CardText>
        </CardHeader>
        <CardBody>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3 p-0">
            {SHOWN.map((c) => (
              <li key={c} className="text-xs">
                <span
                  className="mb-1.5 block h-14 rounded-(--r-item) border border-input"
                  style={{ background: colours[c] }}
                />
                <span className="block font-semibold">{c}</span>
                <span className="font-mono text-muted-foreground">{colours[c]}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
      <p className="text-muted-foreground">
        {`A test holds ${contrastReport().length.toLocaleString("en")} pairs of colours against WCAG AA. The closest is ${WORST.pair} in ${WORST.style}, ${WORST.mode}: ${WORST.ratio.toFixed(2)} of at least ${WORST.least}.`}
      </p>
      <Card>
        <Table label="How the styles differ">
          <TableHead>
            <tr>
              <TableHeader>Style</TableHeader>
              <TableHeader>For</TableHeader>
              <TableHeader>Density</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {STYLE_IDS.map((id) => (
              <TableRow key={id}>
                <TableCell className="font-semibold">{STYLES[id].name}</TableCell>
                <TableCell>{STYLES[id].about}</TableCell>
                <TableCell>{STYLE_DENSITY[id]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
          Movement
        </h2>
        <p className="max-w-[66ch] text-muted-foreground">
          Each style has its own times and curves. An app turns all of them down with one value,
          --motion on :root. Someone who asks their computer for less movement gets short fades and
          nothing that travels.
        </p>
        <SegmentedControl
          label="How much movement"
          value={pace}
          onValueChange={setPace}
          options={[
            { value: "1", label: "As drawn" },
            { value: "0.5", label: "Twice as quick" },
            { value: "0", label: "None" },
          ]}
        />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
          Install
        </h2>
        {STYLE_IDS.map((id) => (
          <Command key={id} bare run={`add ${NAMESPACE}/${id}`} />
        ))}
        <p className="mt-2 text-muted-foreground">
          Accents: {ACCENT_IDS.join(", ")}. Densities:{" "}
          {DENSITY_IDS.map((d) => `${d} (${DENSITY[d]["h-md"]})`).join(", ")}.
        </p>
        <Command bare run={`add ${NAMESPACE}/accent-navy ${NAMESPACE}/density-roomy`} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
          Letters
        </h2>
        <p className="max-w-[66ch] text-muted-foreground">
          Four tokens decide them: font-sans, font-heading, font-mono and font-serif. All of these
          are free under the SIL Open Font License and come from npm.
        </p>
        <Command bare run={`add ${NAMESPACE}/font-geist`} />
        <Command bare run={`add ${NAMESPACE}/font-bricolage`} />
        <Command bare run={`add ${NAMESPACE}/font-mono`} />
      </section>
    </article>
  );
}
