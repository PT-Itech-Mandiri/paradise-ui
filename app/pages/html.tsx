import { IconArrowRight, IconDownload, IconInfoCircle } from "@tabler/icons-react";
import * as React from "react";
import { ADDRESS } from "@/address";
import { FRAMEWORKS } from "@/cli/frameworks";
import { GROUPS, ITEMS } from "@/docs/items";
import { ICONS } from "@/html/icons";
import {
  HTML_GROUPS,
  HTML_PARTS,
  HTML_SCREENS,
  type HtmlPart,
  type HtmlScreen,
} from "@/html/items";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { Empty } from "@/registry/paradise/ui/empty";
import { Link } from "@/registry/paradise/ui/link";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Code, Copy, CopyButton, Ours, ToolPicker } from "../code";
import { PICTURES } from "./html-icons";

const CODE = import.meta.glob<string>("../../html/docs/*.{html,php}", {
  query: "?raw",
  import: "default",
});
const SCREEN_CODE = import.meta.glob<string>("../../html/screens/*.{html,php}", {
  query: "?raw",
  import: "default",
});
const HOME = `${import.meta.env.BASE_URL}html/`;
const WEB = `${ADDRESS}/html/`;
const KINDS = [
  { value: "html", label: "HTML", end: "html" },
  { value: "php", label: "PHP", end: "php" },
  { value: "blade", label: "Blade", end: "blade.php" },
] as const;
type Kind = (typeof KINDS)[number]["value"];
const KEPT = "paradise-ui-html";
/** What somebody writes stays chosen from part to part. */
function useKind() {
  const [kind, set] = React.useState<Kind>(
    () => KINDS.find((k) => k.value === localStorage.getItem(KEPT))?.value ?? "html",
  );
  return [
    kind,
    (k: Kind) => {
      localStorage.setItem(KEPT, k);
      set(k);
    },
  ] as const;
}
/** Two parts need a file of ours that is too long to read here. */
const toCopy = (code: string) =>
  code
    .replace(
      "%DRAWING%",
      "<!-- Paste paradise/drawings/rack.svg here: it takes the colours of the theme. -->",
    )
    .replace(
      "%LOADER%",
      `<!-- Paste what is in paradise/loaders/ring.html into this box. -->
<span class="pd-loader" role="status" aria-label="Loading">
</span>`,
    );

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mt-4 mb-0 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
    {children}
  </h2>
);
const P = (props: React.ComponentProps<"p">) => (
  <p className="m-0 max-w-[68ch] leading-relaxed" {...props} />
);
/** Words between `ticks` are code. */
const Ticks = ({ children }: { children: string }) =>
  children.split("`").map((w, i) =>
    i % 2 ? (
      // oxlint-disable-next-line react/no-array-index-key -- the words of a line have no other name
      <code key={i} className="font-mono text-[0.9em] wrap-anywhere">
        {w}
      </code>
    ) : (
      w
    ),
  );
const Lines = ({ of }: { of: readonly string[] }) => (
  <ul className="m-0 flex max-w-[68ch] list-disc flex-col gap-1.5 ps-5">
    {of.map((line) => (
      <li key={line}>
        <Ticks>{line}</Ticks>
      </li>
    ))}
  </ul>
);

/** Room for what opens: a frame cuts off what is larger than it is. */
const ROOM: Record<string, number> = {
  "card-inspector": 560,
  "drawer-stack": 560,
  "shutter-dialog": 520,
  "pack-opening": 640,
  "medal-reveal": 480,
  "chat-bubble": 300,
  comment: 260,
  reactions: 260,
  "notification-list": 620,
  "upload-dock": 400,
  carousel: 480,
  gallery: 480,
  lightbox: 520,
  "file-preview": 720,
  "image-compare": 300,
  "code-block": 260,
  "diff-view": 380,
  "alert-dialog": 440,
  "context-menu": 340,
  "preview-card": 200,
  menubar: 280,
  command: 480,
  dialog: 440,
  drawer: 440,
  menu: 340,
  popover: 340,
  select: 400,
  sidebar: 440,
  toast: 340,
  nav: 340,
  tooltip: 180,
  combobox: 420,
  autocomplete: 280,
  "date-picker": 480,
  "user-menu": 340,
  "filter-bar": 300,
  "column-chooser": 520,
  "month-calendar": 720,
  gantt: 320,
  "sortable-list": 420,
  kanban: 520,
  bento: 760,
  "editable-table": 460,
  resizable: 280,
  "data-table": 480,
  chart: 760,
  heatmap: 280,
  stat: 360,
  tree: 300,
  timeline: 300,
  meter: 220,
  "description-list": 240,
};
/** The part itself, without React, in a page of its own. It wears the look at the top of this page. */
function Preview({
  id,
  title,
  screen = false,
}: {
  id: string;
  title: string;
  /** A whole screen, as high as a window: it scrolls in itself. */
  screen?: boolean;
}) {
  const { look } = useLook();
  const ref = React.useRef<HTMLIFrameElement>(null);
  const [there, setThere] = React.useState<boolean | null>(null);
  const [ready, setReady] = React.useState(false);
  const [height, setHeight] = React.useState(screen ? 640 : (ROOM[id] ?? 200));
  const page = `${HOME}${screen ? "screens" : "parts"}/${id}.html`;
  React.useEffect(() => {
    let here = true;
    void fetch(page, { method: "HEAD" }).then(
      (r) => here && setThere(r.ok && r.headers.get("content-type")?.includes("html") !== false),
      () => here && setThere(false),
    );
    return () => {
      here = false;
    };
  }, [page]);
  React.useLayoutEffect(() => {
    const root = ref.current?.contentDocument?.documentElement;
    if (!ready || !root) return;
    root.dataset.style = look.style;
    root.dataset.accent = look.accent;
    if (look.density) root.dataset.density = look.density;
    else delete root.dataset.density;
    root.classList.toggle("dark", look.mode === "dark");
  }, [look, ready]);
  React.useEffect(() => {
    const body = ref.current?.contentDocument?.body;
    if (screen || !ready || !body) return;
    const size = new ResizeObserver(() => setHeight(Math.max(ROOM[id] ?? 0, body.offsetHeight)));
    size.observe(body);
    return () => size.disconnect();
  }, [ready, id, screen]);
  return (
    <div className="relative overflow-hidden rounded-[min(var(--r-box),18px)] border border-edge bg-background">
      {there === false ? (
        <Empty title="No preview in this copy">Build it with: vp run build</Empty>
      ) : (
        <>
          {!ready && (
            <div className="absolute inset-0 p-6">
              <Skeleton className="h-10 w-40" />
            </div>
          )}
          {there && (
            <iframe
              ref={ref}
              title={`${title} without React`}
              src={page}
              onLoad={(e) => {
                // As high as the part is before anybody sees it, so nothing under it jumps.
                const body = e.currentTarget.contentDocument?.body;
                if (!screen) setHeight(Math.max(ROOM[id] ?? 0, body?.offsetHeight ?? 200));
                setReady(true);
              }}
              style={{ height }}
              className={`block w-full border-0 ${ready ? "" : "invisible"}`}
            />
          )}
          {!there && <div style={{ height }} />}
        </>
      )}
    </div>
  );
}
const HEAD = (at: string) => `<link rel="stylesheet" href="${at}paradise.css">
<script src="${at}paradise.js"></script>`;

const PLAY_HEAD = (at: string) => `<link rel="stylesheet" href="${at}paradise-play.css">
<script src="${at}paradise-play.js"></script>`;

function Part({ id, part }: { id: string; part: HtmlPart }) {
  const [kind, setKind] = useKind();
  const [code, setCode] = React.useState<Partial<Record<Kind, string>>>({});
  React.useEffect(() => {
    let here = true;
    for (const k of KINDS)
      void CODE[`../../html/docs/${id}.${k.end}`]?.().then(
        (text) => here && setCode((c) => ({ ...c, [k.value]: toCopy(text) })),
      );
    return () => {
      here = false;
    };
  }, [id]);
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="m-0 font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          {part.title}
        </h1>
        <P className="mt-1 mb-0 max-w-[64ch] text-lg text-muted-foreground">{part.about}</P>
        <p className="mt-2 mb-0 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="#/html">All parts without React</Link>
          {ITEMS[part.react] && <Link href={`#/components/${part.react}`}>The same in React</Link>}
          <Link href={`${HOME}parts/${id}.html`}>This one alone on a page</Link>
        </p>
      </header>
      <Preview id={id} title={part.title} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
          Copy it
        </h2>
        <SegmentedControl
          size="sm"
          label="Written in"
          value={kind}
          onValueChange={setKind}
          options={KINDS}
        />
      </div>
      <Code code={code[kind] ?? ""} />
      {kind === "html" && (
        <P className="m-0 text-sm text-muted-foreground">
          The page needs paradise.css and paradise.js once: <Link href="#/html">see the start</Link>
          .{part.play && " This part also needs paradise-play.css and paradise-play.js after them."}
        </P>
      )}
      {kind === "php" && (
        <P className="m-0 text-sm text-muted-foreground">
          <Ticks>
            {part.play
              ? "`require 'paradise-play.php';` stands at the top of the page. Every text is escaped."
              : "`require 'paradise.php';` stands at the top of the page. Every text is escaped."}
          </Ticks>
        </P>
      )}
      {kind === "blade" && (
        <>
          <P className="m-0 text-sm text-muted-foreground">
            This puts the component into your app, where it is yours to change.
          </P>
          <Ours run={`add ${id}`} />
        </>
      )}
      {part.notes.length > 0 && (
        <>
          <Heading>Good to know</Heading>
          <Lines of={part.notes} />
        </>
      )}
    </article>
  );
}

function Screen({ id, screen }: { id: string; screen: HtmlScreen }) {
  const [kind, setKind] = useKind();
  const [code, setCode] = React.useState<Partial<Record<Kind, string>>>({});
  React.useEffect(() => {
    let here = true;
    for (const k of KINDS)
      void SCREEN_CODE[`../../html/screens/${id}.${k.end}`]?.().then(
        (text) => here && setCode((c) => ({ ...c, [k.value]: text })),
      );
    return () => {
      here = false;
    };
  }, [id]);
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="m-0 font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          {screen.title}
        </h1>
        <P className="mt-1 mb-0 max-w-[64ch] text-lg text-muted-foreground">{screen.about}</P>
        <p className="mt-2 mb-0 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="#/html">All parts without React</Link>
          <Link href={`${HOME}screens/${id}.html`}>This one alone on a page</Link>
        </p>
      </header>
      <Preview id={id} title={screen.title} screen />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
          Copy it
        </h2>
        <SegmentedControl
          size="sm"
          label="Written in"
          value={kind}
          onValueChange={setKind}
          options={KINDS}
        />
      </div>
      <P className="m-0 text-sm text-muted-foreground">
        A screen has a style and a script of its own, and shares a frame with the others. The
        command puts in everything it needs:
      </P>
      <Ours run={`add ${id}`} />
      <Code code={code[kind] ?? ""} />
      {screen.notes.length > 0 && (
        <>
          <Heading>Good to know</Heading>
          <Lines of={screen.notes} />
        </>
      )}
    </article>
  );
}

const LOOK = `<html lang="en" data-style="steel" data-accent="navy" data-density="compact" class="dark">`;
const CHOOSE = `<button class="pd-button" data-variant="ghost" data-size="icon" type="button"
  data-pd-look="mode" aria-label="Dark mode">
  <span class="pd-icon" data-icon="mode"></span>
</button>

<select class="pd-select" data-pd-look="style" aria-label="Style">
  <option value="lobby">Lobby</option>
  <option value="steel">Steel</option>
</select>`;
const PHP = `<?php require 'paradise.php'; ?>
<?= pd\\button('Save', type: 'submit') ?>
<?= pd\\input('mail', label: 'Mail', type: 'email', value: $_POST['mail'] ?? '', error: $errors['mail'] ?? null) ?>`;
const BLADE = `<x-pd.button variant="outline" wire:click="print">Print</x-pd.button>
<x-pd.input name="mail" type="email" label="Mail" wire:model="mail" />
{{ $orders->links() }}`;
const VUE = `<script setup lang="ts">
import { ref } from "vue";
const mail = ref("");
</script>
<template>
  <label class="pd-label" for="mail">Mail</label>
  <input id="mail" v-model="mail" class="pd-input" type="email" />
  <button class="pd-button" type="button" @click="Paradise.toast('Saved')">Save</button>
</template>`;
const SVELTE = `<script lang="ts">
  let mail = $state("");
</script>
<label class="pd-label" for="mail">Mail</label>
<input id="mail" bind:value={mail} class="pd-input" type="email" />
<button class="pd-button" type="button" onclick={() => Paradise.toast("Saved")}>Save</button>`;
const SCRIPT = [
  ['Paradise.open("ask")', "Opens the dialog, drawer or popover with this id. `close` closes it."],
  [
    'Paradise.toast("Saved")',
    "A message. It can also take `title`, `text`, `variant`, `action` and `time`.",
  ],
  [
    'Paradise.look({ mode: "dark" })',
    "Changes the look and keeps it in this browser. `wearing()` says what is on.",
  ],
  [
    "Paradise.pages(box, { page, total, size, go })",
    "Draws numbered pages for a list your script makes.",
  ],
  ["Paradise.words", "Every word the script says, to put another language in."],
] as const;
const EVENTS = [
  "`pd:change` comes from a part that was chosen in, `pd:look` from the page when its look changed, `pd:dismiss` before an alert goes. The last one can be stopped.",
  "`pd:open`, `pd:close` and `pd:toast` on `window` do the same as the calls. Livewire can send them from PHP with `$this->dispatch`.",
  "What Livewire, Turbo, htmx or your own script puts into the page later works without another call.",
];
const BROWSERS = [
  "Checked in Chromium 130 and 159 and in Firefox 131 and 159. Safari was not tried yet.",
  "Firefox closes dialogs, menus and popovers at once. The other browsers let them go out softly.",
  "Without the script, links, forms, tables and accordions still work. Dialogs and popovers do too in browsers that know `commandfor`.",
  "A site with a strict Content-Security-Policy needs `style-src 'unsafe-inline'` only for loaders, for a skeleton with a size and for a progress bar with a value. The script and the stylesheet are plain files.",
];
function Icons() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1 p-0 sm:grid-cols-3 lg:grid-cols-4">
      {ICONS.map((n) => {
        const Picture = PICTURES[n];
        return (
          <li key={n} className="flex min-w-0 items-center gap-2.5">
            <Picture aria-hidden className="size-5 shrink-0" />
            <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{n}</code>
            <Copy
              text={`<span class="pd-icon" data-icon="${n}"></span>`}
              label={`Copy the icon ${n}`}
            />
          </li>
        );
      })}
    </ul>
  );
}
/** One file to paste, read when somebody asks for it. */
function OneFile() {
  const [text, setText] = React.useState("");
  React.useEffect(() => {
    void fetch(`${HOME}snippet.txt`).then(async (r) => r.ok && setText(await r.text()));
  }, []);
  return (
    <CopyButton text={text} disabled={!text} className="w-fit" variant="outline">
      Copy the page
    </CopyButton>
  );
}
function All() {
  const kinds = FRAMEWORKS.filter((f) => f.parts === "css");
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="m-0 font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          HTML, PHP and Laravel
        </h1>
        <P className="mt-1 mb-0 max-w-[64ch] text-lg text-muted-foreground">
          The same looks without React: one stylesheet, one small script, and nothing to build.
        </P>
      </header>
      <Heading>A new page</Heading>
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>A folder</CardTitle>
            <CardText>Open index.html with a double click. It works without internet.</CardText>
          </CardHeader>
          <CardBody>
            <Button
              nativeButton={false}
              render={
                <a href={`${HOME}paradise-html.zip`} download aria-label="Download the folder" />
              }
            >
              <IconDownload /> Download
            </Button>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>One file</CardTitle>
            <CardText>Paste it into a new page.html. The style comes from this site.</CardText>
          </CardHeader>
          <CardBody>
            <OneFile />
          </CardBody>
        </Card>
      </div>
      <P>Or with the command, which asks for a style and puts your name in:</P>
      <ToolPicker />
      {kinds.map((f) => (
        <section key={f.id} aria-label={f.name} className="flex flex-col gap-1.5">
          <h3 className="m-0 text-sm font-semibold">{f.name}</h3>
          <Ours run={`new my-app --framework ${f.id}`} />
        </section>
      ))}
      <Heading>A page that is there</Heading>
      <P>
        The command finds out what the project is made with, puts the files in and the two lines
        into the head of your pages.
      </P>
      <Ours run="init --style lobby" />
      <P>Or by hand, from the folder above or from this site:</P>
      <Code code={HEAD(WEB)} />
      <P>
        Everything lies in the layer <code className="font-mono text-[0.9em]">paradise</code>, so a
        rule of your own wins without more effort. With Tailwind, load ours first.
      </P>
      <P>
        The showpieces and moving controls lie in two files of their own, so a page without them
        stays small. Put them after the two lines above. Each of the four files also comes small, as
        paradise.min.css and so on. Their sounds are off until somebody turns them on.
      </P>
      <Code code={PLAY_HEAD(WEB)} />
      <Heading>The look</Heading>
      <P>It stands on the html element. Leave a word out and you have Lobby in red.</P>
      <Code code={LOOK} />
      <P>
        Let people choose it. A <code className="font-mono text-[0.9em]">data-pd-look</code> does
        the rest and remembers it.
      </P>
      <Code code={CHOOSE} />
      <Heading>PHP</Heading>
      <P>One file with a function for every part. What a person typed is shown as words.</P>
      <Code code={PHP} />
      <Heading>Laravel and Livewire</Heading>
      <P>
        Components you own, in{" "}
        <code className="font-mono text-[0.9em]">resources/views/components/pd</code>. A field takes
        its old value and its error by its name.
      </P>
      <Code code={BLADE} />
      <Heading>Vue</Heading>
      <P>The same classes in a template. The types of the script come with the command.</P>
      <Code code={VUE} />
      <Heading>Svelte</Heading>
      <Code code={SVELTE} />
      <section className="flex flex-col gap-3">
        <Heading>Screens</Heading>
        <Card>
          <List>
            {Object.entries(HTML_SCREENS).map(([id, s]) => (
              <ListRow
                key={id}
                title={s.title}
                text={s.about}
                render={<a href={`#/html/${id}`} />}
                chevron
              />
            ))}
          </List>
        </Card>
      </section>
      {HTML_GROUPS.map((group) => (
        <section key={group} className="flex flex-col gap-3">
          <Heading>{GROUPS[group]}</Heading>
          <Card>
            <List>
              {Object.entries(HTML_PARTS)
                .filter(([, p]) => p.group === group)
                .map(([id, p]) => (
                  <ListRow
                    key={id}
                    title={p.title}
                    text={p.about}
                    render={<a href={`#/html/${id}`} />}
                    chevron
                  />
                ))}
            </List>
          </Card>
        </section>
      ))}
      <Heading>A page that loads</Heading>
      <P>
        Loaders and whole loading screens are plain files with no script:{" "}
        <Link href="#/loading">choose one</Link>. In PHP that is{" "}
        <code className="font-mono text-[0.9em]">{"pd\\loading_screen('bar')"}</code>, in Blade{" "}
        <code className="font-mono text-[0.9em]">{'<x-pd.loading-screen screen="bar" />'}</code>.
      </P>
      <Heading>The script</Heading>
      <P>Buttons open dialogs and menus by themselves. This is for your own script.</P>
      <Card>
        <Table label="What the script can do">
          <TableHead>
            <tr>
              <TableHeader>Call</TableHeader>
              <TableHeader>What it does</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {SCRIPT.map(([call, does]) => (
              <TableRow key={call}>
                <TableCell className="min-w-64 font-mono text-[13px]">{call}</TableCell>
                <TableCell className="min-w-64">
                  <Ticks>{does}</Ticks>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Lines of={EVENTS} />
      <Heading>Icons</Heading>
      <P>
        These are in the stylesheet, by their names at{" "}
        <Link external href="https://tabler.io/icons">
          Tabler
        </Link>
        . An <code className="font-mono text-[0.9em]">{"<svg>"}</code> of your own fits everywhere
        one of these does.
      </P>
      <Icons />
      <Heading>Browsers</Heading>
      <Lines of={BROWSERS} />
    </article>
  );
}
export default function Html({ id }: { id: string }) {
  const part = HTML_PARTS[id];
  if (part) return <Part key={id} id={id} part={part} />;
  const screen = HTML_SCREENS[id];
  if (screen) return <Screen key={id} id={id} screen={screen} />;
  if (id)
    return (
      <Empty
        picture={<IconInfoCircle />}
        title="There is no such part without React"
        action={
          <Button nativeButton={false} render={<a href="#/html" />}>
            All parts <IconArrowRight />
          </Button>
        }
      >
        Dates, charts and large tables are made for React.
      </Empty>
    );
  return <All />;
}
