import * as React from "react";
import { GPUI_PARTS, gpuiCode, gpuiPicture, type GpuiPart } from "@/docs/gpui";
import { GPUI_LOADING, GPUI_SCREENS, GPUI_SHELL, gpuiScreenPicture } from "@/docs/gpui-screens";
import { ITEMS } from "@/docs/items";
import { ADDRESS } from "@/address";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Alert } from "@/registry/paradise/ui/alert";
import { Link } from "@/registry/paradise/ui/link";
import { Code, Line, Ours, ToolPicker } from "../code";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mt-4 mb-0 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
    {children}
  </h2>
);
const Text = (props: React.ComponentProps<"p">) => (
  <p className="m-0 max-w-[64ch] leading-relaxed" {...props} />
);
const Lines = ({ children }: { children: string[] }) => (
  <ul className="m-0 flex max-w-[64ch] list-disc flex-col gap-1.5 ps-5 leading-relaxed">
    {children.map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
);
/** As GPUI drew it, in the style and mode of this page. The lead colour is the first one everywhere. */
function Picture({ id, part }: { id: string; part: GpuiPart }) {
  const { look } = useLook();
  return (
    <img
      src={`${import.meta.env.BASE_URL}${gpuiPicture(id, look.style, look.mode)}`}
      alt={`${part.title} drawn by GPUI`}
      width={part.size[0]}
      height={part.size[1]}
      decoding="async"
      className="block h-auto max-w-full rounded-[min(var(--r-box),14px)] border border-border"
    />
  );
}
function ScreenPicture({
  id,
  title,
  size,
}: {
  id: string;
  title: string;
  size: readonly [number, number];
}) {
  const { look } = useLook();
  return (
    <img
      src={`${import.meta.env.BASE_URL}${gpuiScreenPicture(id, look.style, look.mode)}`}
      alt={`${title} drawn by GPUI`}
      width={size[0]}
      height={size[1]}
      loading="lazy"
      decoding="async"
      className="block h-auto max-w-full rounded-[min(var(--r-box),14px)] border border-border"
    />
  );
}
function Screens() {
  return (
    <>
      <section id="gpui-screens" className="flex flex-col gap-3">
        <Heading>Screens</Heading>
        <Text>
          Whole pages made from the parts. They are examples and not part of the crate, so the crate
          stays small and a screen is yours to change: copy its file, and the app shell below if it
          uses one. In a clone of the repository, <code>cargo run --example screens</code> in{" "}
          <code>gpui/</code> shows them in a window.
        </Text>
        <Code title="gpui/examples/screens/app_shell.rs" code={GPUI_SHELL} />
      </section>
      {GPUI_SCREENS.map((one) => (
        <section key={one.id} id={`gpui-screen-${one.id}`} className="flex flex-col gap-3">
          <Heading>{one.title} screen</Heading>
          <Text className="m-0 max-w-[64ch] text-muted-foreground">{one.about}</Text>
          <ScreenPicture id={one.id} title={one.title} size={one.size} />
          <Code title={one.file} code={one.code} />
          {one.differs.length > 0 && <Lines>{[...one.differs]}</Lines>}
        </section>
      ))}
      <section id="gpui-screen-loading" className="flex flex-col gap-3">
        <Heading>Loading screens</Heading>
        <Text>
          Twelve of them in one file. Give it a value when you know how far the start is, and call
          done when the app is ready. With less movement asked for, they stand still. They are
          simpler drawings than on the web.
        </Text>
        <div className="grid gap-3 sm:grid-cols-2">
          {GPUI_LOADING.kinds.map((one) => (
            <figure key={one.id} className="m-0 flex flex-col gap-1">
              <ScreenPicture id={one.id} title={`Loading ${one.title}`} size={GPUI_LOADING.size} />
              <figcaption className="text-sm text-muted-foreground">{one.title}</figcaption>
            </figure>
          ))}
        </div>
        <Code title="gpui/examples/screens/loading.rs" code={GPUI_LOADING.code} />
      </section>
    </>
  );
}
const HELLO = `use gpui::prelude::*;
use gpui::{Context, Render, Window, WindowOptions, div};
use paradise_gpui::{self as ui, Button, Look};

struct Hello;
impl Render for Hello {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().p_8().child(Button::new("send", "Send order").on_click(|_, _, _| println!("sent")))
    }
}
fn main() {
    gpui_platform::application().run(|cx| {
        ui::init(Look::default(), cx).expect("the fonts of Paradise UI");
        ui::open(WindowOptions::default(), cx, |_, cx| cx.new(|_| Hello)).detach_and_log_err(cx);
    });
}`;
const CARGO = `[registries.paradise]
index = "sparse+${ADDRESS}/cargo/"`;
const NEEDS = `gpui = { version = "=0.3.0", default-features = false }
gpui_platform = { version = "=0.3.0", default-features = false, features = ["font-kit", "wayland", "x11"] }
paradise-gpui = { version = "0.1.2", registry = "paradise" }`;
const LOOK = `use paradise_gpui::theme::change;
use paradise_gpui::{Mode, StyleId, Theme};

// Anywhere with a \`cx\`: every window follows at once.
change(cx, |look| (look.style, look.mode) = (StyleId::Console, Mode::Dark));

// In a view of your own.
let t = Theme::of(cx);
div().rounded(t.shape.r_box).bg(t.colours.card).text_color(t.colours.muted_foreground)`;

export default function Gpui() {
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="m-0 font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          GPUI
        </h1>
        <p className="mt-1 mb-0 max-w-[64ch] text-lg text-muted-foreground">
          The parts for desktop apps all in Rust, on the framework of the Zed editor. The same
          styles, colours and movements as on the web, drawn by the graphics card.
        </p>
      </header>
      <Alert title="Tried on Linux only">
        The parts were drawn and used in a real window on Linux. Nobody has looked at them on
        Windows or a Mac yet, with a screen reader, or while writing Chinese or Japanese. GPUI
        itself is made for all three systems and is before its version 1.0, so names in it still
        change.
      </Alert>
      <Heading>A new app</Heading>
      <Text>
        Rust 1.100 or newer is needed. The first build takes several minutes, because all of GPUI is
        compiled once.
      </Text>
      <div>
        <ToolPicker />
      </div>
      <Ours run="new my-app --framework gpui" />
      <Line line="cd my-app && cargo run" />
      <Heading>A Cargo project that is there</Heading>
      <Text>
        This writes the crate, GPUI and the address below into the project. The crate is not on
        crates.io: Cargo fetches it from here, and everything it stands on from crates.io as always.
      </Text>
      <Ours run="init" />
      <Text>The same by hand:</Text>
      <Code title=".cargo/config.toml" plain code={CARGO} />
      <Code title="Cargo.toml, under [dependencies]" plain code={NEEDS} />
      <Code title="src/main.rs" plain code={HELLO} />
      <Heading>The look</Heading>
      <Code plain code={LOOK} />
      <Heading>Not as on the web</Heading>
      <Lines>
        {[
          "What lasts lives in an Entity: InputState, ListState, DialogState. A part itself is made anew in every render.",
          "A pressed control moves down and keeps its size. On the web it also shrinks a little.",
          "Letters stand as the font sets them. The web pulls the big titles together a little.",
          "GPUI cuts off along straight lines only, so a picture of yours in the corner of a card needs its own round corner.",
          "GPUI does not read whether the system asks for less movement. Your app says it: theme::calm(cx, true).",
          "There are no sounds.",
          "Nothing can be turned, tilted or scaled, so what turns or bends on the web moves flat.",
          "There is no reader of PDF and no video or sound player, so a file preview offers those as files.",
        ]}
      </Lines>
      {Object.entries(GPUI_PARTS).map(([id, part]) => (
        <section key={id} id={`gpui-${id}`} className="flex flex-col gap-3">
          <Heading>{part.title}</Heading>
          <Text className="m-0 max-w-[64ch] text-muted-foreground">
            {part.about}
            {ITEMS[part.web ?? id] && (
              <>
                {" "}
                <Link href={`#/components/${part.web ?? id}`}>On the web</Link>
              </>
            )}
          </Text>
          <Picture id={id} part={part} />
          <Code plain code={gpuiCode(id)} />
          {part.differs.length > 0 && <Lines>{part.differs}</Lines>}
        </section>
      ))}
      <Screens />
    </article>
  );
}
