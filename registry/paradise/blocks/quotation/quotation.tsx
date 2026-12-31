"use client";
import {
  IconBold,
  IconDeviceFloppy,
  IconEye,
  IconItalic,
  IconList,
  IconPlus,
  IconSend,
  IconTrash,
  IconUserSearch,
} from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { Presence, Turn } from "@/registry/paradise/lib/motion";
import { cheer } from "@/registry/paradise/lib/pipo-poses";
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
import { Empty } from "@/registry/paradise/ui/empty";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldHelp,
  FieldItem,
  FieldLabel,
} from "@/registry/paradise/ui/field";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { FileUpload } from "@/registry/paradise/ui/file-upload";
import { Form } from "@/registry/paradise/ui/form";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import { MenuContent, MenuItem, MenuSeparator } from "@/registry/paradise/ui/menu";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/registry/paradise/ui/menubar";
import { NumberField } from "@/registry/paradise/ui/number-field";
import { Pipo } from "@/registry/paradise/ui/pipo";
import { RadioGroup, RadioItem } from "@/registry/paradise/ui/radio-group";
import { SelectField } from "@/registry/paradise/ui/select";
import { Slider } from "@/registry/paradise/ui/slider";
import { Stepper } from "@/registry/paradise/ui/stepper";
import { Switch } from "@/registry/paradise/ui/switch";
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

type Upload = { name: string; size: number; progress: number; error?: string };
const money = (n: number) => `$${n.toLocaleString("en")}`;

/** A customer from the server, with a wait and an answer when nobody fits. */
function CustomerField({
  value,
  onChange,
}: {
  value: Customer | null;
  onChange: (c: Customer | null) => void;
}) {
  const [found, setFound] = React.useState<Customer[]>([]);
  const [busy, setBusy] = React.useState(false);
  const last = React.useRef<AbortController>(null);
  const items = value && !found.some((c) => c.id === value.id) ? [...found, value] : found;
  return (
    <Field name="customer">
      <FieldLabel>Customer</FieldLabel>
      <Combobox
        required
        items={items}
        filter={null}
        value={value}
        onValueChange={onChange}
        itemToStringLabel={(c) => c.name}
        isItemEqualToValue={(a, b) => a.id === b.id}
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
        <ComboboxInput placeholder="Name or city" icon={<IconUserSearch aria-hidden />} />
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
        {value ? `Pays in ${value.pays.toLowerCase()}` : "Its terms come along"}
      </FieldHelp>
      <FieldError match="valueMissing">Choose a customer</FieldError>
    </Field>
  );
}

export function Quotation() {
  const [customer, setCustomer] = React.useState<Customer | null>(FIRST_CUSTOMER);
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
  const [bold, setBold] = React.useState(false);
  const [italic, setItalic] = React.useState(false);
  const [preview, setPreview] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const total = sum(lines, less);
  const change = (key: number, more: Partial<Line>) =>
    setLines((l) => l.map((x) => (x.key === key ? { ...x, ...more } : x)));
  const upload = (added: File[]) => {
    setFiles((f) => [...f, ...added.map((a) => ({ name: a.name, size: a.size, progress: 0 }))]);
    const names = new Set(added.map((a) => a.name));
    const t = setInterval(() => {
      setFiles((f) => {
        const next = f.map((x) =>
          names.has(x.name) && x.progress < 100
            ? { ...x, progress: Math.min(100, x.progress + 20) }
            : x,
        );
        if (next.every((x) => x.progress === 100)) clearInterval(t);
        return next;
      });
    }, 200);
  };
  return (
    <AppShell
      page="quotation"
      crumbs={[
        { label: "Home", href: "#/screens/dashboard" },
        { label: "Quotations", href: "#/screens/quotation" },
        { label: "New" },
      ]}
    >
      <PageHeader title="New quotation" note="QT-339, kept as a draft a minute ago">
        <Menubar aria-label="Quotation" className="max-sm:hidden">
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenuContent align="start">
              <MenuItem keys="Ctrl S">Keep draft</MenuItem>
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
              <MenuItem onClick={() => setPreview(true)}>As the customer sees it</MenuItem>
            </MenuContent>
          </MenubarMenu>
        </Menubar>
      </PageHeader>
      <Stepper
        current={1}
        onStep={() => undefined}
        steps={[{ label: "Asked" }, { label: "Price" }, { label: "Sent" }, { label: "Answer" }]}
      />
      <Form
        onFormSubmit={() => {
          setPreview(false);
          setSent(true);
        }}
      >
        <div className="grid items-start grid-cols-1 gap-(--gap-box) lg:grid-cols-[1fr_19rem]">
          <div className="flex min-w-0 flex-col gap-(--gap-box)">
            <Card>
              <CardHeader>
                <CardTitle>For whom</CardTitle>
              </CardHeader>
              <CardBody>
                <FieldGroup className="sm:grid-cols-2">
                  <CustomerField value={customer} onChange={setCustomer} />
                  <Field name="contact">
                    <FieldLabel>Contact</FieldLabel>
                    <Input
                      type="email"
                      required
                      placeholder="name@example.com"
                      defaultValue="buying@fabrikam.example"
                    />
                    <FieldError match="valueMissing">Who gets the quotation?</FieldError>
                    <FieldError match="typeMismatch">That is not a mail address</FieldError>
                  </Field>
                  <Field name="subject" className="sm:col-span-full">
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
                </FieldGroup>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Goods</CardTitle>
                <CardText>{lines.length === 1 ? "1 line" : `${lines.length} lines`}</CardText>
              </CardHeader>
              <CardBody className="flex flex-col gap-3">
                <Presence>
                  {lines.map((l) => {
                    const g = GOODS.find((x) => x.value === l.goods);
                    return (
                      <div
                        key={l.key}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border pb-3 sm:grid-cols-[1fr_10rem_6rem_auto]"
                      >
                        <SelectField
                          aria-label="Goods"
                          value={l.goods}
                          onValueChange={(v) => v && change(l.key, { goods: v })}
                          options={GOODS}
                        />
                        <NumberField
                          aria-label="How many"
                          unit={g?.unit}
                          min={1}
                          value={l.count}
                          onValueChange={(n) => change(l.key, { count: n ?? 1 })}
                          className="max-sm:order-1"
                        />
                        <Turn
                          on={l.goods}
                          way="fade"
                          className="text-right text-(length:--fs-control) font-semibold tabular-nums max-sm:order-2"
                        >
                          {money(l.count * (g?.price ?? 0))}
                        </Turn>
                        <IconButton
                          label={`Remove ${g?.label}`}
                          disabled={lines.length === 1}
                          onClick={() => setLines((all) => all.filter((x) => x.key !== l.key))}
                        >
                          <IconTrash />
                        </IconButton>
                      </div>
                    );
                  })}
                </Presence>
                <Button
                  variant="outline"
                  className="self-start"
                  onClick={() =>
                    setLines((l) => [...l, { key: Date.now(), goods: "gasket-6", count: 10 }])
                  }
                >
                  <IconPlus />
                  Add a line
                </Button>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Delivery and papers</CardTitle>
              </CardHeader>
              <CardBody className="flex flex-col gap-(--gap-box)">
                <FieldGroup>
                  <Field>
                    <FieldLabel>Good until</FieldLabel>
                    <DatePicker
                      value={until}
                      onValueChange={setUntil}
                      disabledDays={{ before: new Date(2026, 11, 30) }}
                      invalid={!until}
                      aria-label="Good until"
                    />
                  </Field>
                  <Field name="hour">
                    <FieldLabel>Unload from</FieldLabel>
                    <TimeField defaultValue="08:30" className="w-full" />
                  </Field>
                </FieldGroup>
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-2 text-(length:--fs-control) font-semibold">
                    Transport
                  </legend>
                  <RadioGroup
                    value={ship}
                    onValueChange={(v) => setShip(v)}
                    aria-label="Transport"
                    className="sm:flex-row sm:gap-6"
                  >
                    <FieldItem>
                      <RadioItem value="ours" />
                      <FieldLabel>Our truck</FieldLabel>
                    </FieldItem>
                    <FieldItem>
                      <RadioItem value="theirs" />
                      <FieldLabel>They fetch it</FieldLabel>
                    </FieldItem>
                    <FieldItem>
                      <RadioItem value="sea" />
                      <FieldLabel>By sea</FieldLabel>
                    </FieldItem>
                  </RadioGroup>
                </fieldset>
                <Field name="papers">
                  <FieldLabel optional>Papers with the goods</FieldLabel>
                  <Combobox multiple items={PAPERS} value={papers} onValueChange={setPapers}>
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
                <Field name="note">
                  <FieldLabel optional>Remarks</FieldLabel>
                  <Toolbar aria-label="Letters">
                    <ToolbarButton
                      aria-label="Bold"
                      aria-pressed={bold}
                      data-pressed={bold ? "" : undefined}
                      onClick={() => setBold(!bold)}
                    >
                      <IconBold />
                    </ToolbarButton>
                    <ToolbarButton
                      aria-label="Italic"
                      aria-pressed={italic}
                      data-pressed={italic ? "" : undefined}
                      onClick={() => setItalic(!italic)}
                    >
                      <IconItalic />
                    </ToolbarButton>
                    <ToolbarSeparator />
                    <ToolbarButton aria-label="List">
                      <IconList />
                    </ToolbarButton>
                  </Toolbar>
                  <Textarea
                    maxLength={600}
                    style={{
                      fontWeight: bold ? 700 : undefined,
                      fontStyle: italic ? "italic" : undefined,
                    }}
                    defaultValue="End caps on every pipe. The first 120 metres can leave in the first week of January."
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
                <div className="flex flex-col gap-2 empty:hidden">
                  <Presence>
                    {files.map((f) => (
                      <FileItem
                        key={f.name}
                        {...f}
                        onRemove={() => setFiles((all) => all.filter((x) => x.name !== f.name))}
                      />
                    ))}
                  </Presence>
                </div>
              </CardBody>
            </Card>
          </div>
          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle>Price</CardTitle>
            </CardHeader>
            <CardBody className="flex flex-col gap-4">
              <Slider
                label="Discount"
                value={less}
                onValueChange={(v) => setLess(v)}
                max={15}
                format={{ style: "unit", unit: "percent" }}
              />
              <DescriptionList
                items={[
                  { term: "Goods", value: money(sum(lines, 0)) },
                  { term: "Discount", value: `−${money(sum(lines, 0) - total)}` },
                  { term: "Transport", value: ship === "ours" ? "Included" : "Not included" },
                ]}
              />
              <p className="flex items-baseline justify-between border-t-2 border-foreground pt-3">
                <span className="font-semibold">Total</span>
                <output className="text-2xl font-heading font-(weight:--w-title) tracking-(--track-title) tabular-nums">
                  <Turn on={lines.length} className="inline-block">
                    {money(total)}
                  </Turn>
                </output>
              </p>
              <FieldItem>
                <Switch defaultChecked />
                <FieldLabel>Remind me after a week</FieldLabel>
              </FieldItem>
              <div className="flex flex-col gap-2">
                <Button type="submit">
                  <IconSend />
                  Send quotation
                </Button>
                <Button variant="outline" onClick={() => setPreview(true)}>
                  <IconEye />
                  Preview
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => toast.add({ title: "The draft is kept", type: "success" })}
                >
                  <IconDeviceFloppy />
                  Keep draft
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </Form>
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quotation QT-339</DialogTitle>
            <DialogDescription>As {customer?.name ?? "the customer"} gets it.</DialogDescription>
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
      <Dialog open={sent} onOpenChange={setSent}>
        <DialogContent size="sm">
          <DialogTitle className="sr-only">Sent</DialogTitle>
          <Empty
            picture={<Pipo pose={cheer} className="h-36" />}
            title="The quotation is on its way"
            action={<DialogClose render={<Button />}>Done</DialogClose>}
          >
            You hear from us when {customer?.name} opens it.
          </Empty>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
