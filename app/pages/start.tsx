import { IconFolderPlus, IconReplace } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { ADDRESS, NAMESPACE } from "@/address";
import {
  type Framework,
  FRAMEWORK_GROUPS,
  FRAMEWORKS,
  type Group,
  startWords,
} from "@/cli/frameworks";
import { flags, made, type PromptId, promptFor, runner } from "@/cli/prompts";
import { CONFIG, START } from "@/docs/start";
import { WORDS } from "@/docs/words";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/paradise/ui/accordion";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { Field, FieldError, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Link } from "@/registry/paradise/ui/link";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Code, Command, CopyButton, Line, Ours, ToolPicker, useTool } from "../code";
import { LookChoice, LookPreview, Tile } from "../look-choice";

const APPS = [
  { value: "new", label: "New app", icon: <IconFolderPlus /> },
  { value: "old", label: "Existing app", icon: <IconReplace /> },
] as const;
const SWITCH = `import { LookProvider, useLook } from "@/components/theme-switch"

function Dark() {
  const { look, setLook } = useLook()
  return <button onClick={() => setLook({ mode: look.mode === "dark" ? "light" : "dark" })}>{look.mode}</button>
}
export const App = () => (
  <LookProvider first={{ style: "steel", accent: "navy" }}>
    <Dark />
  </LookProvider>
)`;
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="m-0 font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
    {children}
  </h2>
);
const P = (props: React.ComponentProps<"p">) => (
  <p className="m-0 max-w-[68ch] leading-relaxed text-muted-foreground" {...props} />
);
const Step = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <li className="flex flex-col gap-1.5">
    <span className="text-sm font-semibold">{title}</span>
    {children}
  </li>
);
const Steps = (props: React.ComponentProps<"ol">) => (
  <ol className="m-0 flex list-none flex-col gap-4 p-0" {...props} />
);

const GROUPS = Object.entries(FRAMEWORK_GROUPS)
  .map(([value, label]) => ({ value: value as Group, label }))
  .filter((g) => FRAMEWORKS.some((f) => f.group === g.value));
const About = ({ fw, shown }: { fw: Framework; shown: boolean }) => (
  <div
    data-shown={shown || undefined}
    className={cn("col-start-1 row-start-1 flex min-w-0 flex-col gap-3", !shown && "invisible")}
  >
    <p className="m-0 text-base font-semibold">{fw.about}</p>
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
      <dt className="text-muted-foreground">Written in</dt>
      <dd className="m-0">{fw.language}</dd>
      <dt className="text-muted-foreground">You need</dt>
      <dd className="m-0">
        {fw.parts === "css" && (fw.npm === false || fw.made.by === "own")
          ? [...fw.needs, "Node.js for this command only"].join(", ")
          : ["Node.js", ...fw.needs].join(", ")}
      </dd>
      <dt className="text-muted-foreground">Works</dt>
      <dd className="m-0">{fw.works.join(". ")}</dd>
      {fw.not.length > 0 && (
        <>
          <dt className="text-muted-foreground">Does not</dt>
          <dd className="m-0">{fw.not.join(" ")}</dd>
        </>
      )}
    </dl>
    <p className="mt-auto mb-0">
      {fw.parts === "css" && (
        <>
          <Link href="#/html">{fw.id === "html" ? "Without the command" : "All its parts"}</Link>
          {" · "}
        </>
      )}
      <Link href={fw.docs}>About {fw.name}</Link>
    </p>
  </div>
);
/** Everything in here comes from cli/frameworks.ts, so a new one shows up by itself. */
function MadeWith({ fw, onChoose }: { fw: Framework; onChoose: (f: Framework) => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        {GROUPS.length > 1 && (
          <SegmentedControl
            label="Kind of app"
            value={fw.group}
            onValueChange={(g) => {
              const first = FRAMEWORKS.find((f) => f.group === g);
              if (first) onChoose(first);
            }}
            options={GROUPS}
            className="w-fit max-w-full"
          />
        )}
        <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-2 border-0 p-0 sm:grid-cols-3">
          <legend className="sr-only">Made with</legend>
          {FRAMEWORKS.filter((f) => f.group === fw.group).map((f) => (
            <Tile
              key={f.id}
              name="framework"
              checked={f.id === fw.id}
              onChoose={() => onChoose(f)}
              className="min-h-11 px-3"
            >
              {f.name}
            </Tile>
          ))}
        </fieldset>
      </div>
      <section
        aria-label="What you get"
        aria-live="polite"
        className="grid min-h-64 min-w-0 rounded-(--r-box) bg-muted p-(--pad-box) text-sm"
      >
        {/* All of them lie on one another, so the longest sets the height and nothing below moves. */}
        {FRAMEWORKS.filter((f) => f.group === fw.group).map((f) => (
          <About key={f.id} fw={f} shown={f.id === fw.id} />
        ))}
      </section>
    </div>
  );
}
function NewApp({ look, fw }: { look: string; fw: Framework }) {
  const tool = useTool();
  const [name, setName] = React.useState("my-app");
  const ok = /^[a-z0-9][a-z0-9._-]*$/.test(name);
  const folder = ok ? name : "my-app";
  return (
    <>
      <Field invalid={!ok}>
        <FieldLabel>Name of the folder</FieldLabel>
        <Input value={name} spellCheck={false} onChange={(e) => setName(e.target.value)} />
        <FieldError reserve match={!ok}>
          Small letters, numbers and dashes
        </FieldError>
      </Field>
      <Steps>
        <Step title="Make it">
          <Line
            line={`${runner(ADDRESS, tool)} new ${folder} --framework ${fw.id} ${look}${made(tool)} --yes`}
          />
        </Step>
        <Step title="Open it">
          <Line line={`cd ${folder} && ${startWords(fw, tool)}`} />
        </Step>
      </Steps>
      <P>
        It asks nothing. Leave out what stands after the name, and it asks you one thing at a time.
      </P>
    </>
  );
}
const OldApp = ({ look }: { look: string }) => (
  <>
    <Steps>
      <Step title="See how far it is. Changes nothing">
        <Ours run="audit --save before" />
      </Step>
      <Step title="See what would change. Changes nothing">
        <Ours run={`migrate ${look} --dry-run`} />
      </Step>
      <Step title="Do the safe part, on a branch of its own">
        <Ours run={`migrate ${look}`} />
      </Step>
      <Step title="Measure again">
        <Ours run="audit --compare before" />
      </Step>
    </Steps>
    <P>
      It never replaces a part you changed. What it is not sure of comes back as a list, with file,
      line and reason: that is the work for an agent.
    </P>
  </>
);

export default function Start() {
  const { look } = useLook();
  const tool = useTool();
  const [app, setApp] = React.useState<"new" | "old">("new");
  const [job, setJob] = React.useState<"migrate" | "audit">("migrate");
  const [fw, setFw] = React.useState(FRAMEWORKS[0] as Framework);
  const kind: PromptId = app === "new" ? "new" : job;
  const prompt = promptFor(kind, WORDS, look, { tool, fw });
  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header className="flex flex-col gap-4">
        <div>
          <h1 className="m-0 font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
            How to start
          </h1>
          <P className="mt-1 mb-0 text-lg text-muted-foreground">
            With one command, or with a prompt for your coding agent.
          </P>
        </div>
        <SegmentedControl
          label="Which app"
          value={app}
          onValueChange={setApp}
          options={APPS}
          className="w-fit"
        />
      </header>
      {app === "new" && (
        <section className="flex flex-col gap-4">
          <H2>Made with</H2>
          <MadeWith fw={fw} onChoose={setFw} />
        </section>
      )}
      <section className="flex flex-col gap-4">
        <H2>The look</H2>
        <div className="grid gap-6 lg:grid-cols-2">
          <LookChoice />
          <LookPreview />
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <H2>{app === "new" ? "Make it" : "Move it over"}</H2>
        <div className="grid items-stretch gap-5 lg:grid-cols-2">
          <Card data-way="command">
            <CardHeader>
              <CardTitle>Command</CardTitle>
              <CardText>In a terminal{app === "old" && ", in the folder of the app"}</CardText>
            </CardHeader>
            <CardBody className="flex flex-col gap-5">
              <ToolPicker />
              {app === "new" ? (
                <NewApp look={flags(WORDS, look)} fw={fw} />
              ) : (
                <OldApp look={flags(WORDS, look)} />
              )}
            </CardBody>
          </Card>
          <Card data-way="prompt">
            <CardHeader>
              <CardTitle>Prompt for an agent</CardTitle>
              <CardText>For Claude Code, Codex, Cursor and others</CardText>
            </CardHeader>
            <CardBody className="flex flex-1 flex-col gap-5">
              {app === "old" && (
                <SegmentedControl
                  size="sm"
                  label="What it should do"
                  value={job}
                  onValueChange={setJob}
                  options={[
                    { value: "migrate", label: "Move the app" },
                    { value: "audit", label: "Only audit it" },
                  ]}
                  className="w-fit"
                />
              )}
              <P>
                {kind === "new"
                  ? "Paste it in an empty folder and say what the app is for. It asks for the screens before it builds."
                  : kind === "migrate"
                    ? "Paste it in the folder of the app. Only the look and the parts change: what it does, its routes and its texts stay."
                    : "Paste it in the folder of the app. It writes a report and changes nothing."}
              </P>
              <CopyButton text={prompt} className="w-fit">
                Copy prompt
              </CopyButton>
              {/* A box that scrolls has to be reachable with the keys. */}
              {/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */}
              <section
                aria-label="The prompt"
                tabIndex={0}
                className="h-72 overflow-auto rounded-(--r-item) bg-muted p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground outline-ring focus-visible:outline-2 lg:h-auto lg:min-h-60 lg:flex-[1_1_0]"
              >
                {prompt}
              </section>
              {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex */}
            </CardBody>
          </Card>
        </div>
        <P>
          Both take everything from{" "}
          <code className="font-mono text-sm text-foreground">{ADDRESS}</code>. There is nothing to
          sign up for. What you make is yours: <Link href="#/licence">see the licence</Link>.
        </P>
      </section>
      <section className="flex flex-col gap-3">
        <H2>Later</H2>
        <Accordion>
          <AccordionItem value="init">
            <AccordionTrigger>Use it in a project without moving it</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                Puts in the theme and the address of the parts. Your own parts stay as they are. It
                knows{" "}
                {FRAMEWORKS.filter((f) => f.parts === "react")
                  .map((f) => f.name)
                  .join(", ")}
                , with React 19 and Tailwind 4 in place, and{" "}
                {FRAMEWORKS.filter((f) => f.parts === "css")
                  .map((f) => f.name)
                  .join(", ")}
                , which need neither.
              </P>
              <Ours run={`init ${flags(WORDS, look)}`} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="part">
            <AccordionTrigger>Add a part</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                With what it needs. A file of yours that stands in the way is kept, and the command
                says so.
              </P>
              <Ours run="add button dialog data-table" />
              <Ours run="list" />
              <Ours run="show data-table" />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="switch">
            <AccordionTrigger>Let people choose the look</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                A new app has this already. Dark mode is the class{" "}
                <code className="font-mono text-sm text-foreground">dark</code> on the html element.
              </P>
              <Ours run="add theme-switch" />
              <Code title="src/App.tsx" code={SWITCH} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="screen">
            <AccordionTrigger>Begin with a whole screen</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                Each screen comes with invented data in a file of its own and with every part it
                needs. The dashboard is about forty files.
              </P>
              <Ours run="add dashboard" />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="shadcn">
            <AccordionTrigger>Use the shadcn command</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                Paradise UI is a registry of shadcn, so its own command works as well. It makes an
                app, or you give yours the address once.
              </P>
              <Command bare run={START.create} />
              <Command bare run={START.namespace} />
              <Code title="components.json" code={CONFIG} />
              <Command bare run={START.first} />
              <P>A style takes the place of your colours. Accent and density come after it.</P>
              <Command bare run={START.theme} />
              <Command bare run={START.accent} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="update">
            <AccordionTrigger>Take over what is new</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                See what differs from yours first: taking it over drops your own changes to that
                file.
              </P>
              <Command bare run={START.diff} />
              <Command bare run={START.update} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="icons">
            <AccordionTrigger>Icons</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              <P>
                The parts use{" "}
                <Link external href="https://tabler.io/icons">
                  Tabler
                </Link>
                . What it does not have, such as a weld neck flange, is in our own set.
              </P>
              <Command bare run={`add ${NAMESPACE}/glyph`} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </article>
  );
}
