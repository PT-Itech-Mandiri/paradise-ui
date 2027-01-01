import { IconArrowRight, IconInfoCircle } from "@tabler/icons-react";
import * as React from "react";
import { NATIVE_GROUPS, type NativePart, PARTS } from "@/native/docs/items";
import { Alert } from "@/registry/paradise/ui/alert";
import { Button } from "@/registry/paradise/ui/button";
import { Card } from "@/registry/paradise/ui/card";
import { Empty } from "@/registry/paradise/ui/empty";
import { Field, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Link } from "@/registry/paradise/ui/link";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { Switch } from "@/registry/paradise/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { ITEMS } from "@/docs/items";
import { DLX } from "@/cli/tools";
import { Code, Ours, ToolPicker, useTool } from "../code";

const CODE = import.meta.glob<string>("../../native/demos/*.tsx", {
  query: "?raw",
  import: "default",
});
const SOURCE = import.meta.glob<string>("../../native/registry/paradise/ui/*.tsx", {
  query: "?raw",
  import: "default",
});
const SCREENS = import.meta.glob<string>("../../native/registry/paradise/blocks/*/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
});
const mine = (code: string) =>
  code
    .replaceAll("@/registry/paradise/ui/", "@/components/ui/")
    .replaceAll("@/registry/paradise/lib/", "@/lib/")
    .replaceAll("@/registry/paradise/components/", "@/components/")
    .replaceAll("@/registry/paradise/blocks/", "@/components/");
function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-4 font-heading text-lg font-(weight:--w-title) tracking-(--track-title)">
      {children}
    </h2>
  );
}
function Untried() {
  return (
    <Alert title="Not tried on a real phone yet">
      These parts were checked by their types and tests, by the bundles for Android and iOS, and in
      a browser at the size of a phone. Nobody has held them in the hand yet. Look at yours on a
      phone before you count on it, above all at haptics, the keyboard and the screen reader.
    </Alert>
  );
}
const HOME = `${import.meta.env.BASE_URL}native/`;
/** The real parts for React Native, drawn by react-native-web in a frame. They follow the look at the top of this page. */
function Preview({ id }: { id: string }) {
  const { look } = useLook();
  const [rtl, setRtl] = React.useState(false);
  // It starts in the look of now. After that it hears of every change by itself.
  const [first] = React.useState(look);
  const q = new URLSearchParams({
    part: id,
    style: first.style,
    accent: first.accent,
    mode: first.mode,
    ...(first.density && { density: first.density }),
    ...(rtl && { rtl: "1" }),
  });
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="h-[600px] w-full max-w-[390px] overflow-hidden rounded-[min(var(--r-box),18px)] border border-edge bg-background">
        {import.meta.env.PROD ? (
          <iframe
            key={String(rtl)}
            title={`${PARTS[id]?.title} for React Native`}
            src={`${HOME}?${q}`}
            className="block size-full border-0"
          />
        ) : (
          <Empty title="No preview while you work on it">It comes with: vp run build</Empty>
        )}
      </div>
      <Field>
        <FieldItem>
          <Switch checked={rtl} onCheckedChange={setRtl} />
          <FieldLabel>From right to left</FieldLabel>
        </FieldItem>
      </Field>
    </div>
  );
}
function Part({ id, part }: { id: string; part: NativePart }) {
  const [code, setCode] = React.useState("");
  const [source, setSource] = React.useState("");
  React.useEffect(() => {
    void CODE[`../../native/demos/${id}.tsx`]?.().then(setCode);
    void (
      SOURCE[`../../native/registry/paradise/ui/${id}.tsx`] ??
      SCREENS[`../../native/registry/paradise/blocks/${id}/${id}.tsx`]
    )?.().then(setSource);
  }, [id]);
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          {part.title}
        </h1>
        <p className="mt-1 max-w-[64ch] text-lg text-muted-foreground">{part.about}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="#/native">All parts for React Native</Link>
          {ITEMS[id] && <Link href={`#/components/${id}`}>The same part on the web</Link>}
        </p>
      </header>
      <Preview id={id} />
      <Heading>Put it in</Heading>
      <div>
        <ToolPicker />
      </div>
      <Ours run={`add ${id}`} />
      <Heading>Use</Heading>
      <Code code={mine(code)} />
      {part.differs.length > 0 && (
        <>
          <Heading>Not as on the web</Heading>
          <ul className="flex max-w-[64ch] list-disc flex-col gap-1.5 ps-5">
            {part.differs.map((line) => (
              <li key={line}>
                {line.split("`").map((w, i) =>
                  i % 2 ? (
                    <code key={w} className="font-mono text-[0.9em]">
                      {w}
                    </code>
                  ) : (
                    w
                  ),
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {part.props && part.props.length > 0 && (
        <>
          <Heading>Props</Heading>
          <Card>
            <Table label={`Props of ${part.title}`}>
              <TableHead>
                <tr>
                  <TableHeader>Name</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Without it</TableHeader>
                  <TableHeader>What it does</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {part.props.map(([name, type, standard, note]) => (
                  <TableRow key={name}>
                    <TableCell className="font-mono text-[13px] font-semibold">{name}</TableCell>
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
      <Untried />
      <Heading>The file you get</Heading>
      <Code
        title={`src/components/${part.group === "screens" ? `${id}/${id}` : `ui/${id}`}.tsx`}
        code={mine(source)}
      />
    </article>
  );
}
const APP = `import { SafeAreaProvider } from "react-native-safe-area-context";
import { useParadiseFonts } from "@/lib/fonts";
import { LOOK } from "@/lib/look";
import { LookProvider } from "@/lib/theme";
import { Toaster } from "@/components/ui/toast";

export default function App() {
  if (!useParadiseFonts()) return null;
  return (
    <SafeAreaProvider>
      <LookProvider first={LOOK}>
        <YourScreens />
        <Toaster />
      </LookProvider>
    </SafeAreaProvider>
  );
}`;
const STYLE = `import { View } from "react-native";
import { useTheme } from "@/lib/theme";
import { Text } from "@/components/ui/text";

export function Price({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View style={{ padding: t.boxPad, borderRadius: t.radius.box, backgroundColor: t.colors.card }}>
      <Text role="heading">{children}</Text>
    </View>
  );
}`;
const DIFFERS = [
  "Styles are plain objects from useTheme(), and no class names. A part takes style, not className.",
  "It is onPress, not onClick.",
  "What opens over the page is mostly a sheet or a window of the phone. There is no hover: a tooltip and a preview card open on a long press.",
  "A phone has no tie between a label and a field. The field reads its label, help and error aloud by itself.",
  "Where the web makes a sound, the phone answers in the hand. People who switch haptics off feel nothing.",
  "Letters grow with the setting of the phone, and boxes grow with them.",
  "A few things need a browser, such as dropping files from a desktop or playing a video in place. Each part says what differs.",
];
function All() {
  const tool = useTool();
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="font-heading text-3xl font-(weight:--w-title) tracking-(--track-title)">
          Expo and React Native
        </h1>
        <p className="mt-1 max-w-[64ch] text-lg text-muted-foreground">
          The same names, props and looks as on the web, made anew from the parts a phone has. They
          come into your app as source files.
        </p>
      </header>
      <Untried />
      <Heading>A new app</Heading>
      <p className="max-w-[64ch]">
        With Expo, for Android, iOS and the browser. The second line makes an app with its own
        android and ios folders, for code in Kotlin or Swift.
      </p>
      <div>
        <ToolPicker />
      </div>
      <Ours run="new my-app --framework expo" />
      <Ours run="new my-app --framework react-native" />
      <Heading>An app that is there</Heading>
      <p className="max-w-[64ch]">
        The first line adds the theme, the fonts and the packages. An app without Expo modules needs{" "}
        <code className="font-mono text-[0.9em]">{DLX[tool]} install-expo-modules@latest</code>{" "}
        before it. Then the theme goes round the app.
      </p>
      <Ours run="init --style lobby" />
      <Ours run="add button card list-row" />
      <Code title="App.tsx" code={APP} />
      <Heading>Something of your own</Heading>
      <Code code={STYLE} />
      <Heading>Not as on the web</Heading>
      <ul className="flex max-w-[64ch] list-disc flex-col gap-1.5 ps-5">
        {DIFFERS.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {Object.entries(NATIVE_GROUPS).map(([group, label]) => (
        <section key={group} className="flex flex-col gap-3">
          <Heading>{label}</Heading>
          <Card>
            <List>
              {Object.entries(PARTS)
                .filter(([, p]) => p.group === group)
                .map(([id, p]) => (
                  <ListRow
                    key={id}
                    title={p.title}
                    text={p.about}
                    render={<a href={`#/native/${id}`} />}
                    chevron
                  />
                ))}
            </List>
          </Card>
        </section>
      ))}
    </article>
  );
}
export default function Native({ id }: { id: string }) {
  const part = PARTS[id];
  if (part) return <Part key={id} id={id} part={part} />;
  if (id)
    return (
      <Empty
        picture={<IconInfoCircle />}
        title="There is no such part for React Native"
        action={
          <Button nativeButton={false} render={<a href="#/native" />}>
            All parts <IconArrowRight />
          </Button>
        }
      >
        Not every part of the web is made for the phone.
      </Empty>
    );
  return <All />;
}
