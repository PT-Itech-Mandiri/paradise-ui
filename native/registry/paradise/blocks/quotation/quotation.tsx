import * as React from "react";
import { useWindowDimensions, View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconBold,
  IconDeviceFloppy,
  IconEye,
  IconItalic,
  IconList,
  IconPlus,
  IconSend,
  IconTrash,
  IconUser,
} from "@/registry/paradise/lib/icons";
import { Beside, Tiles } from "@/registry/paradise/lib/layout";
import { useTheme } from "@/registry/paradise/lib/theme";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/registry/paradise/ui/autocomplete";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/registry/paradise/ui/combobox";
import { DatePicker } from "@/registry/paradise/ui/date-picker";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/paradise/ui/dialog";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";
import {
  Field,
  FieldHelp,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/paradise/ui/field";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { FileUpload, type PickedFile } from "@/registry/paradise/ui/file-upload";
import { Form, FormField, FormSubmit } from "@/registry/paradise/ui/form";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import { MenuContent, MenuItem, MenuSeparator } from "@/registry/paradise/ui/menu";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/registry/paradise/ui/menubar";
import { NumberField } from "@/registry/paradise/ui/number-field";
import { RadioGroup, RadioItem } from "@/registry/paradise/ui/radio-group";
import { SelectField } from "@/registry/paradise/ui/select";
import { Slider } from "@/registry/paradise/ui/slider";
import { Stepper } from "@/registry/paradise/ui/stepper";
import { Switch } from "@/registry/paradise/ui/switch";
import { Text } from "@/registry/paradise/ui/text";
import { Textarea } from "@/registry/paradise/ui/textarea";
import { TimeField } from "@/registry/paradise/ui/time-field";
import { toast } from "@/registry/paradise/ui/toast";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/registry/paradise/ui/toolbar";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import {
  type Customer,
  FIRST_CUSTOMER,
  GOODS,
  type Line,
  PAPERS,
  SUBJECTS,
  searchCustomers,
  sum,
} from "./data";

type Upload = { name: string; size: number; progress: number };
const money = (n: number) => `$${n.toLocaleString("en")}`;
const DRAFT_NOTE =
  "End caps on every pipe. The first 120 metres can leave in the first week of January.";

/** A customer from the server, with a wait and an answer when nobody fits. */
function CustomerField() {
  const [found, setFound] = React.useState<Customer[]>([]);
  const [busy, setBusy] = React.useState(false);
  const last = React.useRef<AbortController>(null);
  React.useEffect(() => () => last.current?.abort(), []);
  return (
    <FormField<Customer | null>
      name="customer"
      defaultValue={FIRST_CUSTOMER}
      required
      messages={{ valueMissing: "Choose a customer" }}
    >
      {({ value, set }) => (
        <>
          <FieldLabel>Customer</FieldLabel>
          <Combobox<Customer>
            items={value && !found.some((c) => c.id === value.id) ? [...found, value] : found}
            filter={null}
            value={value}
            onValueChange={set}
            onInputValueChange={(text, { reason }) => {
              last.current?.abort();
              if (reason === "item-press" || !text.trim()) {
                setBusy(false);
                return;
              }
              const now = new AbortController();
              last.current = now;
              setBusy(true);
              searchCustomers(text, now.signal).then(
                (list) => {
                  setFound(list);
                  setBusy(false);
                },
                () => undefined,
              );
            }}
          >
            <ComboboxInput placeholder="Name or city" icon={<IconUser />} />
            <ComboboxContent<Customer>
              loading={busy}
              status={found.length || value ? undefined : "Type a name or a city"}
              empty="No customer with that name"
            >
              {(c) => (
                <ComboboxItem key={c.id} value={c} note={c.city}>
                  {c.name}
                </ComboboxItem>
              )}
            </ComboboxContent>
          </Combobox>
          <FieldHelp>
            {value
              ? `Pays ${value.pays.toLowerCase().replace(/^(\d)/, "in $1")}`
              : "Its terms come along"}
          </FieldHelp>
        </>
      )}
    </FormField>
  );
}

function Goods({
  lines,
  onChange,
}: {
  lines: readonly Line[];
  onChange: React.Dispatch<React.SetStateAction<Line[]>>;
}) {
  const t = useTheme();
  const narrow = useWindowDimensions().width < 640;
  const change = (key: number, more: Partial<Line>) =>
    onChange((l) => l.map((x) => (x.key === key ? { ...x, ...more } : x)));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Goods</CardTitle>
        <CardText>{lines.length === 1 ? "1 line" : `${lines.length} lines`}</CardText>
      </CardHeader>
      <CardBody style={{ gap: 12 }}>
        {lines.map((l) => {
          const g = GOODS.find((x) => x.value === l.goods);
          return (
            <View
              key={l.key}
              style={{
                flexDirection: narrow ? "column" : "row",
                alignItems: narrow ? "stretch" : "center",
                gap: 8,
                borderBottomWidth: 1,
                borderColor: t.colors.border,
                paddingBottom: 12,
              }}
            >
              <SelectField
                accessibilityLabel="Goods"
                value={l.goods}
                onValueChange={(goods) => change(l.key, { goods })}
                options={GOODS}
                style={narrow ? null : { flex: 1 }}
              />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <NumberField
                  accessibilityLabel="How many"
                  unit={g?.unit}
                  min={1}
                  value={l.count}
                  onValueChange={(n) => change(l.key, { count: n ?? 1 })}
                  style={{ width: 180 }}
                />
                <Text
                  role="label"
                  style={{ minWidth: 72, textAlign: "right", flex: narrow ? 1 : 0 }}
                >
                  {money(l.count * (g?.price ?? 0))}
                </Text>
                <IconButton
                  label={`Remove ${g?.label}`}
                  disabled={lines.length === 1}
                  onPress={() => onChange((all) => all.filter((x) => x.key !== l.key))}
                >
                  <IconTrash />
                </IconButton>
              </View>
            </View>
          );
        })}
        <Button
          variant="outline"
          style={{ alignSelf: "flex-start" }}
          onPress={() =>
            onChange((l) => [
              ...l,
              { key: Math.max(0, ...l.map((x) => x.key)) + 1, goods: "gasket-6", count: 10 },
            ])
          }
        >
          <IconPlus />
          Add a line
        </Button>
      </CardBody>
    </Card>
  );
}

export function Quotation({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const phone = useWindowDimensions().width < 768;
  const [until, setUntil] = React.useState<Date | undefined>(new Date(2027, 0, 29));
  const [lines, setLines] = React.useState<Line[]>([
    { key: 1, goods: "pipe-6", count: 240 },
    { key: 2, goods: "elbow-6", count: 24 },
  ]);
  const [less, setLess] = React.useState(5);
  const [papers, setPapers] = React.useState(["Mill certificate", "Packing list"]);
  const [ship, setShip] = React.useState("ours");
  const [files, setFiles] = React.useState<Upload[]>([
    { name: "asked-by-mail.pdf", size: 412_000, progress: 100 },
  ]);
  const [note, setNote] = React.useState(DRAFT_NOTE);
  const [bold, setBold] = React.useState(false);
  const [italic, setItalic] = React.useState(false);
  const [preview, setPreview] = React.useState(false);
  const [sent, setSent] = React.useState<Customer | null>(null);
  const total = sum(lines, less);
  const timers = React.useRef(new Set<ReturnType<typeof setInterval>>());
  React.useEffect(() => () => timers.current.forEach(clearInterval), []);
  const upload = (added: PickedFile[]) => {
    const names = new Set(added.map((a) => a.name));
    // A file with the name of one that is there takes its place.
    setFiles((f) => [
      ...f.filter((x) => !names.has(x.name)),
      ...added.map((a) => ({ name: a.name, size: a.size, progress: 0 })),
    ]);
    const timer = setInterval(() => {
      setFiles((f) => {
        const next = f.map((x) =>
          names.has(x.name) && x.progress < 100
            ? { ...x, progress: Math.min(100, x.progress + 20) }
            : x,
        );
        if (next.every((x) => !names.has(x.name) || x.progress === 100)) {
          clearInterval(timer);
          timers.current.delete(timer);
        }
        return next;
      });
    }, 200);
    timers.current.add(timer);
  };
  const keep = () => toast.add({ title: "The draft is kept", type: "success" });
  return (
    <AppShell
      page="quotation"
      crumbs={[
        { label: "Home", page: "dashboard" },
        { label: "Quotations", page: "quotation" },
        { label: "New" },
      ]}
      onNavigate={onNavigate}
    >
      <PageHeader title="New quotation" note="QT-339, kept as a draft a minute ago">
        {!phone && (
          <Menubar accessibilityLabel="Quotation">
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenuContent align="start">
                <MenuItem keys="Ctrl S" onPress={keep}>
                  Keep draft
                </MenuItem>
                <MenuItem>Start from an older one</MenuItem>
                <MenuSeparator />
                <MenuItem danger>Throw away</MenuItem>
              </MenuContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>Edit</MenubarTrigger>
              <MenuContent align="start">
                <MenuItem keys="Ctrl Z">Undo</MenuItem>
                <MenuItem disabled>Redo</MenuItem>
              </MenuContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>View</MenubarTrigger>
              <MenuContent align="start">
                <MenuItem onPress={() => setPreview(true)}>As the customer sees it</MenuItem>
              </MenuContent>
            </MenubarMenu>
          </Menubar>
        )}
      </PageHeader>
      <Stepper
        current={1}
        onStep={() => undefined}
        steps={[{ label: "Asked" }, { label: "Price" }, { label: "Sent" }, { label: "Answer" }]}
      />
      <Form
        onFormSubmit={(values) => {
          setPreview(false);
          setSent((values.customer as Customer | null) ?? null);
        }}
      >
        <Beside from={800} share={[1.9, 1]} style={{ alignItems: "flex-start" }}>
          <View style={{ gap: t.size.gapBox }}>
            <Card>
              <CardHeader>
                <CardTitle>For whom</CardTitle>
              </CardHeader>
              <CardBody style={{ gap: 16 }}>
                <Tiles min={240} most={2}>
                  <CustomerField />
                  <FormField
                    name="contact"
                    defaultValue="buying@example.com"
                    required
                    pattern={/^[^\s@]+@[^\s@]+\.[^\s@]+$/}
                    messages={{
                      valueMissing: "Who gets the quotation?",
                      patternMismatch: "That is not a mail address",
                    }}
                  >
                    {({ input }) => (
                      <>
                        <FieldLabel>Contact</FieldLabel>
                        <Input
                          inputMode="email"
                          autoCapitalize="none"
                          placeholder="name@example.com"
                          {...input}
                        />
                      </>
                    )}
                  </FormField>
                </Tiles>
                <Field>
                  <FieldLabel>Subject</FieldLabel>
                  <Autocomplete items={SUBJECTS} defaultValue="Pipe for the yearly stop">
                    <AutocompleteInput placeholder="What is it about?" />
                    <AutocompleteContent<string>>
                      {(s) => (
                        <AutocompleteItem key={s} value={s}>
                          {s}
                        </AutocompleteItem>
                      )}
                    </AutocompleteContent>
                  </Autocomplete>
                </Field>
              </CardBody>
            </Card>
            <Goods lines={lines} onChange={setLines} />
            <Card>
              <CardHeader>
                <CardTitle>Delivery and papers</CardTitle>
              </CardHeader>
              <CardBody style={{ gap: t.size.gapBox }}>
                <Tiles min={220} most={2}>
                  <Field invalid={!until}>
                    <FieldLabel>Good until</FieldLabel>
                    <DatePicker
                      value={until}
                      onValueChange={setUntil}
                      disabledDays={{ before: new Date(2026, 11, 30) }}
                      accessibilityLabel="Good until"
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Unload from</FieldLabel>
                    <TimeField defaultValue="08:30" />
                  </Field>
                </Tiles>
                <FieldSet>
                  <FieldLegend>Transport</FieldLegend>
                  <RadioGroup
                    value={ship}
                    onValueChange={setShip}
                    accessibilityLabel="Transport"
                    style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 24 }}
                  >
                    {[
                      ["ours", "Our truck"],
                      ["theirs", "They fetch it"],
                      ["sea", "By sea"],
                    ].map(([value, label]) => (
                      <FieldItem key={value}>
                        <RadioItem value={value!} />
                        <FieldLabel>{label}</FieldLabel>
                      </FieldItem>
                    ))}
                  </RadioGroup>
                </FieldSet>
                <Field>
                  <FieldLabel optional>Papers with the goods</FieldLabel>
                  <Combobox<string>
                    multiple
                    items={PAPERS}
                    value={papers}
                    onValueChange={setPapers}
                  >
                    <ComboboxChips<string> placeholder="Choose papers" />
                    <ComboboxContent<string>>
                      {(p) => (
                        <ComboboxItem key={p} value={p}>
                          {p}
                        </ComboboxItem>
                      )}
                    </ComboboxContent>
                  </Combobox>
                </Field>
                <Field>
                  <FieldLabel optional>Remarks</FieldLabel>
                  <Toolbar accessibilityLabel="Letters">
                    <ToolbarButton
                      accessibilityLabel="Bold"
                      pressed={bold}
                      onPress={() => setBold(!bold)}
                    >
                      <IconBold />
                    </ToolbarButton>
                    <ToolbarButton
                      accessibilityLabel="Italic"
                      pressed={italic}
                      onPress={() => setItalic(!italic)}
                    >
                      <IconItalic />
                    </ToolbarButton>
                    <ToolbarSeparator />
                    <ToolbarButton accessibilityLabel="List">
                      <IconList />
                    </ToolbarButton>
                  </Toolbar>
                  <Textarea
                    maxLength={600}
                    value={note}
                    onChangeText={setNote}
                    textStyle={[bold && { fontWeight: "700" }, italic && { fontStyle: "italic" }]}
                  />
                </Field>
                <FileUpload
                  onFiles={upload}
                  accept=".pdf,.xlsx,image/*"
                  maxSize={20e6}
                  note="PDF, Excel or pictures, up to 20 MB"
                  onRefused={(r) =>
                    toast.add({
                      title: `${r[0]?.file.name} was not added`,
                      description: r[0]?.why,
                      type: "error",
                    })
                  }
                />
                {files.length > 0 && (
                  <View style={{ gap: 8 }}>
                    {files.map((f) => (
                      <FileItem
                        key={f.name}
                        {...f}
                        onRemove={() => setFiles((all) => all.filter((x) => x.name !== f.name))}
                      />
                    ))}
                  </View>
                )}
              </CardBody>
            </Card>
          </View>
          <Card>
            <CardHeader>
              <CardTitle>Price</CardTitle>
            </CardHeader>
            <CardBody style={{ gap: 16 }}>
              <Slider label="Discount, percent" value={less} onValueChange={setLess} max={15} />
              <DescriptionList
                items={[
                  { term: "Goods", value: money(sum(lines, 0)) },
                  { term: "Discount", value: `−${money(sum(lines, 0) - total)}` },
                  { term: "Transport", value: ship === "ours" ? "Included" : "Not included" },
                ]}
              />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  borderTopWidth: 2,
                  borderColor: t.colors.foreground,
                  paddingTop: 12,
                }}
              >
                <Text role="label">Total</Text>
                <Text role="title">{money(total)}</Text>
              </View>
              <FieldItem>
                <Switch defaultChecked />
                <FieldLabel>Remind me after a week</FieldLabel>
              </FieldItem>
              <View style={{ gap: 8 }}>
                <FormSubmit>
                  <IconSend />
                  Send quotation
                </FormSubmit>
                <Button variant="outline" onPress={() => setPreview(true)}>
                  <IconEye />
                  Preview
                </Button>
                <Button variant="ghost" onPress={keep}>
                  <IconDeviceFloppy />
                  Keep draft
                </Button>
              </View>
            </CardBody>
          </Card>
        </Beside>
      </Form>
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quotation QT-339</DialogTitle>
            <DialogDescription>As the customer gets it.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <DescriptionList
              items={[
                ...lines.map((l) => {
                  const g = GOODS.find((x) => x.value === l.goods);
                  return { term: `${l.count} ${g?.unit}`, value: g?.label };
                }),
                { term: "Papers", value: papers.join(", ") || "None" },
                { term: "Total", value: money(total) },
              ]}
            />
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Back to the form</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!sent} onOpenChange={(on) => !on && setSent(null)}>
        <DialogContent size="sm">
          <DialogTitle style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}>
            Sent
          </DialogTitle>
          <Empty
            picture={<Drawing of="packed" size={144} />}
            title="The quotation is on its way"
            action={<DialogClose render={<Button />}>Done</DialogClose>}
          >
            You hear from us when {sent?.name} opens it.
          </Empty>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
