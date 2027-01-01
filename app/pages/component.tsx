import * as React from "react";
import { ADDRESS, NAMESPACE } from "@/address";
import { promptForPart } from "@/cli/prompts";
import { DEMOS } from "@/docs/demos";
import { ITEMS } from "@/docs/items";
import { Card } from "@/registry/paradise/ui/card";
import { Link } from "@/registry/paradise/ui/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Code, Command, CopyButton, useTool } from "../code";

const SOURCE = import.meta.glob<string>(
  [
    "../../registry/paradise/ui/*.tsx",
    "../../registry/paradise/blocks/*/*.tsx",
    "../../registry/paradise/hooks/*.ts",
  ],
  { query: "?raw", import: "default" },
);
/** Where the file of a part is, and where it comes to stand. */
const fileOf = (id: string) =>
  [
    [`../../registry/paradise/ui/${id}.tsx`, `components/ui/${id}.tsx`],
    [`../../registry/paradise/blocks/${id}/${id}.tsx`, `components/${id}/${id}.tsx`],
    [`../../registry/paradise/hooks/${id}.ts`, `hooks/${id}.ts`],
  ].find(([from]) => from && from in SOURCE);
export function Stage({ id }: { id: string }) {
  const demo = DEMOS[id];
  if (!demo) return null;
  return (
    <React.Suspense fallback={<span data-stage-loading="" className="sr-only" />}>
      <demo.Demo />
    </React.Suspense>
  );
}
function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-4 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
      {children}
    </h2>
  );
}
export default function ComponentPage({ id }: { id: string }) {
  const item = ITEMS[id];
  const [source, setSource] = React.useState("");
  React.useEffect(() => {
    void SOURCE[fileOf(id)?.[0] ?? ""]?.().then(setSource);
  }, [id]);
  const tool = useTool();
  const file = fileOf(id);
  if (!item) return null;
  const example = (DEMOS[id]?.code ?? "")
    .replaceAll("@/registry/paradise/blocks/", "@/components/")
    .replaceAll("@/registry/paradise/", "@/components/")
    .replaceAll("@/components/lib/", "@/lib/")
    .replaceAll("@/components/hooks/", "@/hooks/");
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          {item.title}
        </h1>
        <p className="mt-1 max-w-[64ch] text-lg text-muted-foreground">{item.about}</p>
      </header>
      {DEMOS[id] && (
        <div
          data-stage
          className="flex min-h-64 items-center justify-center rounded-[min(var(--r-box),18px)] border border-border bg-background p-5 sm:p-10"
        >
          <Stage id={id} />
        </div>
      )}
      <Heading>Install</Heading>
      <Command run={`add ${NAMESPACE}/${id}`} />
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton
          size="sm"
          variant="outline"
          text={promptForPart({ address: ADDRESS }, { id, ...item, example }, tool)}
        >
          Copy prompt
        </CopyButton>
        <span className="text-sm text-muted-foreground">
          The same for a coding agent, with the props and the example
        </span>
      </div>
      {example && (
        <>
          <Heading>Use</Heading>
          <Code code={example} />
        </>
      )}
      {item.props && item.props.length > 0 && (
        <>
          <Heading>Props</Heading>
          <Card>
            <Table label={`Props of ${item.title}`}>
              <TableHead>
                <tr>
                  <TableHeader>Name</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Without it</TableHeader>
                  <TableHeader>What it does</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {item.props.map(([name, type, standard, note]) => (
                  <TableRow key={name}>
                    <TableCell className="font-mono text-[13px] font-semibold whitespace-nowrap">
                      {name}
                    </TableCell>
                    <TableCell className="min-w-44 font-mono text-[13px] text-muted-foreground">
                      {type}
                    </TableCell>
                    <TableCell className="font-mono text-[13px]">{standard}</TableCell>
                    <TableCell className="min-w-44">{note}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
      {item.base && (
        <p className="text-muted-foreground">
          Every other prop goes through to{" "}
          <Link external href={`https://base-ui.com/react/components/${item.base}`}>
            Base UI
          </Link>
          .
        </p>
      )}
      {file && (
        <>
          <Heading>The file you get</Heading>
          <Code
            title={file[1]}
            code={source
              .replaceAll("@/registry/paradise/ui/", "@/components/ui/")
              .replaceAll("@/registry/paradise/", "@/")}
          />
        </>
      )}
    </article>
  );
}
