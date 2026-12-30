import type * as React from "react";
import { ADDRESS, NAMESPACE } from "@/address";
import { CONFIG, START } from "@/docs/start";
import { Alert } from "@/registry/paradise/ui/alert";
import { Link } from "@/registry/paradise/ui/link";
import { Code, Command, ToolPicker } from "../code";

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
        {title}
      </h2>
      {children}
    </section>
  );
}
const P = (props: React.ComponentProps<"p">) => (
  <p className="max-w-[68ch] leading-relaxed text-muted-foreground" {...props} />
);
const APP = `import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"

export default function App() {
  return (
    <>
      <Button onClick={() => toast.add({ title: "It works", type: "success" })}>
        Try it
      </Button>
      <Toaster />
    </>
  )
}`;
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

export default function Start() {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          How to start
        </h1>
        <P>
          The registry is at <code className="font-mono text-sm text-foreground">{ADDRESS}</code>{" "}
          and answers only inside the tailnet, so your computer has to be on it.
        </P>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-sm font-semibold">Commands for</span>
          <ToolPicker />
        </div>
      </header>
      <Step title="A new project from zero">
        <P>
          This makes a project with Vite, React, Tailwind and shadcn, and puts the style in it:
          colours, letters, the core and the address of the registry.
        </P>
        <Command bare run={START.create} />
        <P>
          For another style write{" "}
          <code className="font-mono text-sm text-foreground">start-steel</code>,{" "}
          <code className="font-mono text-sm text-foreground">start-outline</code> or{" "}
          <code className="font-mono text-sm text-foreground">start-pop</code>.
        </P>
        <P>
          Go into the folder and add what you need. The new project has a button of shadcn, which
          ours takes the place of.
        </P>
        <Command bare run={START.first} />
        <Code title="src/App.tsx" code={APP} />
      </Step>
      <Step title="A project that already has shadcn">
        <P>Give it the address once. This writes the block below into components.json.</P>
        <Command bare run={START.namespace} />
        <Code title="components.json" code={CONFIG} />
        <P>
          Now add what you need. Your own colours and corners stay: without one of our styles a
          component takes yours. When a file of that name is already there, the command asks before
          it writes.
        </P>
        <Command bare run={START.parts} />
      </Step>
      <Step title="A style, an accent, a density">
        <P>
          A style replaces the colours of the project. An accent and a density only change those
          values, so they come after it.
        </P>
        <Command bare run={START.theme} />
        <Command bare run={START.accent} />
        <P>
          Dark mode is the class <code className="font-mono text-sm text-foreground">dark</code> on
          the html element. To let people choose the look themselves, add{" "}
          <Link href="#/themes">the theme switch</Link>:
        </P>
        <Command bare run={`add ${NAMESPACE}/theme-switch`} />
        <Code title="src/App.tsx" code={SWITCH} />
      </Step>
      <Step title="A whole screen">
        <P>
          Each of the screens can be installed. It comes with invented data in a file of its own and
          with every component it needs.
        </P>
        <Command bare run={START.block} />
        <Alert tone="info" title="The screens bring a lot of parts">
          The dashboard installs about forty files. Look first at what would be written with
          --dry-run. In a project with a card or a table of its own, take ours as well: the screens
          use parts that others do not have.
        </Alert>
      </Step>
      <Step title="Keep up with changes">
        <P>
          See what is there, see what is different from yours, and take it over. Overwriting drops
          your own changes to that file, so look at the difference first.
        </P>
        <Command bare run={START.list} />
        <Command bare run={START.diff} />
        <Command bare run={START.update} />
      </Step>
      <Step title="Icons">
        <P>
          The components use{" "}
          <Link external href="https://tabler.io/icons">
            Tabler
          </Link>
          : more than six thousand icons, MIT licence, one import for each, and a line that fits our
          own. What Tabler does not have, such as a weld neck flange, is in our own set:
        </P>
        <Command bare run={`add ${NAMESPACE}/glyph ${NAMESPACE}/pipo`} />
      </Step>
    </article>
  );
}
