// The worst that people really type, in every part. Nobody is sent here: tools/worst.mjs takes its picture and measures it.
import { IconPlus, IconTrash, IconTruck } from "@tabler/icons-react";
import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/paradise/ui/accordion";
import { Alert } from "@/registry/paradise/ui/alert";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/paradise/ui/alert-dialog";
import { Avatar, AvatarGroup } from "@/registry/paradise/ui/avatar";
import { Badge, CountBadge } from "@/registry/paradise/ui/badge";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardAction,
  CardBody,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";
import { ChatBubble } from "@/registry/paradise/ui/chat-bubble";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxItem,
} from "@/registry/paradise/ui/combobox";
import { Comment } from "@/registry/paradise/ui/comment";
import { type Column, DataTable } from "@/registry/paradise/ui/data-table";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import { Empty } from "@/registry/paradise/ui/empty";
import { Field, FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { FileUpload } from "@/registry/paradise/ui/file-upload";
import { Input } from "@/registry/paradise/ui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/registry/paradise/ui/menu";
import { Meter } from "@/registry/paradise/ui/meter";
import { NumberField } from "@/registry/paradise/ui/number-field";
import { Pagination } from "@/registry/paradise/ui/pagination";
import { Progress } from "@/registry/paradise/ui/progress";
import { RadioCard, RadioGroup } from "@/registry/paradise/ui/radio-group";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { SelectField } from "@/registry/paradise/ui/select";
import { Stat } from "@/registry/paradise/ui/stat";
import { Stepper } from "@/registry/paradise/ui/stepper";
import { Table, TableBody, TableCell, TableRow } from "@/registry/paradise/ui/table";
import { Tab, TabPanel, TabPanels, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Tag, TagList } from "@/registry/paradise/ui/tag";
import { Textarea } from "@/registry/paradise/ui/textarea";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { toast } from "@/registry/paradise/ui/toast";
import { Toggle } from "@/registry/paradise/ui/toggle";
import { ToggleGroup } from "@/registry/paradise/ui/toggle-group";
import { Tree } from "@/registry/paradise/ui/tree";

const NAME = "Aleksandra Wiśniewska-Kowalczyk van den Heuvel";
const MAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com";
const GOODS =
  "Seamless carbon steel line pipe 24 inch SCH 80, bevelled ends, black varnish, with end caps on both sides";
const FILE =
  "mill-certificate-heat-77A120-inspection-report-final-version-3-signed-and-stamped.pdf";
const GERMAN = "Benachrichtigungseinstellungen zurücksetzen";
const TALL = "Đường ống thép đúc, ท่อเหล็กไร้ตะเข็บ";
type Row = { id: string; who: string; what: string; value: number };
const ROWS: Row[] = [
  { id: "SO-1", who: NAME, what: GOODS, value: 1_284_991_223.5 },
  { id: "SO-1000000000042", who: MAIL, what: "", value: 0 },
  { id: "SO-3", who: "Jo", what: TALL, value: -48_210 },
];
const COLUMNS: Column<Row>[] = [
  { id: "id", head: "Order", cell: (r) => r.id, sort: (r) => r.id },
  {
    id: "who",
    head: "Handled by",
    cell: (r) => r.who,
    sort: (r) => r.who,
    className: "min-w-40 wrap-anywhere",
  },
  {
    id: "what",
    head: "Goods and what they are for",
    cell: (r) => r.what || "None",
    className: "min-w-52",
  },
  {
    id: "value",
    head: "Value",
    cell: (r) => r.value.toLocaleString("en"),
    sort: (r) => r.value,
    align: "end",
  },
];
function Part({ of, children }: { of: string; children: React.ReactNode }) {
  return (
    <section
      data-worst={of}
      aria-label={of}
      className="flex min-w-0 flex-col items-start gap-3 border-b border-border pb-6"
    >
      <h2 className="text-sm font-semibold text-muted-foreground">{of}</h2>
      {children}
    </section>
  );
}
export default function Worst() {
  const [page, setPage] = React.useState(501);
  const [which, setWhich] = React.useState("a");
  const [many, setMany] = React.useState([NAME, MAIL, "Jo", GERMAN, TALL]);
  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
      <h1 className="text-2xl font-heading md:col-span-2">The worst that people type</h1>
      <Part of="button">
        <Button>{GERMAN}</Button>
        <Button className="max-w-full">
          <IconTruck />
          {GOODS}
        </Button>
        <Button>
          <IconPlus />
          Ok
        </Button>
        <Button loading variant="outline">
          {GERMAN}
        </Button>
        <Button disabled variant="destructive">
          {TALL}
        </Button>
      </Part>
      <Part of="badge and tag">
        <div className="flex max-w-full flex-wrap gap-2">
          <Badge>1</Badge>
          <Badge dot variant="warning">
            Wartet auf Bestätigung des Kunden
          </Badge>
          <Badge variant="info">{TALL}</Badge>
          <CountBadge count={0} label="unread" />
          <CountBadge count={1} label="unread" />
          <CountBadge count={12_840} label="unread" />
        </div>
        <TagList>
          {many.map((m) => (
            <Tag key={m} onRemove={() => setMany((all) => all.filter((x) => x !== m))}>
              {m}
            </Tag>
          ))}
        </TagList>
      </Part>
      <Part of="alert">
        <Alert
          className="w-full"
          tone="warning"
          title={GOODS}
          onClose={() => undefined}
          action={<Button size="sm">Find room</Button>}
        >
          {MAIL}
        </Alert>
        <Alert className="w-full" tone="destructive" title="No" onClose={() => undefined} />
      </Part>
      <Part of="fields">
        <Field className="w-full">
          <FieldLabel>{GOODS}</FieldLabel>
          <Input defaultValue={MAIL} />
          <FieldHelp>{GOODS}</FieldHelp>
        </Field>
        <Field className="w-full" invalid>
          <FieldLabel>Wrong</FieldLabel>
          <Input readOnly defaultValue="Only to read" />
          <p className="text-(length:--fs-small) text-destructive">{MAIL}</p>
        </Field>
        <Textarea aria-label="Remarks" defaultValue={`${GOODS}\n${MAIL}`} />
        <NumberField aria-label="Pieces" unit="square metres" defaultValue={1_284_991} />
        <FieldItem>
          <Checkbox />
          <FieldLabel>{GOODS}</FieldLabel>
        </FieldItem>
      </Part>
      <Part of="select">
        <SelectField
          aria-label="Goods"
          defaultValue="a"
          options={[
            { value: "a", label: GOODS, note: "1,284,991 in stock" },
            { value: "b", label: MAIL },
            { value: "c", label: "Jo" },
          ]}
        />
        <SelectField
          aria-label="Nothing chosen"
          placeholder={GERMAN}
          className="w-40"
          options={[]}
        />
      </Part>
      <Part of="combobox">
        <Combobox multiple items={[NAME, MAIL, "Jo", GERMAN]} defaultValue={[NAME, MAIL, "Jo"]}>
          <ComboboxChips<string> placeholder="Choose people" aria-label="People" />
          <ComboboxContent<string>>
            {(p) => (
              <ComboboxItem key={p} value={p}>
                {p}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Part>
      <Part of="menu">
        <Menu>
          <MenuTrigger render={<Button variant="outline" />}>Long menu</MenuTrigger>
          <MenuContent>
            <MenuItem icon={<IconTruck />} keys="Ctrl Shift Alt P">
              {GERMAN}
            </MenuItem>
            <MenuItem>{GOODS}</MenuItem>
            {Array.from({ length: 40 }, (_, i) => (
              // oxlint-disable-next-line react/no-array-index-key
              <MenuItem key={i}>{`Warehouse ${i + 1}`}</MenuItem>
            ))}
          </MenuContent>
        </Menu>
      </Part>
      <Part of="dialogs">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Long dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{GOODS}</DialogTitle>
              </DialogHeader>
              <DialogBody>
                {Array.from({ length: 30 }, (_, i) => (
                  // oxlint-disable-next-line react/no-array-index-key
                  <p key={i} className="py-1 wrap-anywhere">
                    {i % 3 ? GOODS : MAIL}
                  </p>
                ))}
              </DialogBody>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>{GERMAN}</DialogClose>
                <DialogClose render={<Button />}>{GERMAN}</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
              Long question
            </AlertDialogTrigger>
            <AlertDialogContent
              danger
              icon={<IconTrash />}
              title={`Delete ${FILE}?`}
              cancel={GERMAN}
              action="Delete it for everybody"
            >
              {MAIL} {GOODS}
            </AlertDialogContent>
          </AlertDialog>
          <Button
            variant="outline"
            onClick={() =>
              toast.add({
                title: GOODS,
                description: MAIL,
                type: "error",
                actionProps: { children: "Try again" },
              })
            }
          >
            Long toast
          </Button>
        </div>
      </Part>
      <Part of="tabs">
        <Tabs defaultValue="a" className="w-full">
          <TabsList aria-label="Long tabs">
            <Tab value="a">{GERMAN}</Tab>
            <Tab value="b">1</Tab>
            <Tab value="c">Rechnungsadresse und Lieferung</Tab>
            <Tab value="d">{TALL}</Tab>
          </TabsList>
          <TabPanels>
            <TabPanel value="a">{MAIL}</TabPanel>
            <TabPanel value="b" />
            <TabPanel value="c">{GOODS}</TabPanel>
            <TabPanel value="d">{TALL}</TabPanel>
          </TabPanels>
        </Tabs>
        <SegmentedControl
          label="Which"
          className="max-w-full"
          value={which}
          onValueChange={setWhich}
          options={[
            { value: "a", label: "Zusammenfassung" },
            { value: "b", label: "1" },
            { value: "c", label: "Nach Lieferdatum" },
          ]}
        />
        <ToggleGroup defaultValue={["b"]} aria-label="Sides">
          <Toggle value="a">Vorderansicht</Toggle>
          <Toggle value="b">I</Toggle>
          <Toggle value="c">Querschnitt</Toggle>
        </ToggleGroup>
      </Part>
      <Part of="finding the way">
        <Breadcrumb
          className="w-full"
          items={[
            { label: "Home", href: "#/worst" },
            { label: GOODS, href: "#/worst" },
            { label: MAIL },
          ]}
        />
        <Stepper
          current={1}
          steps={[
            { label: "Asked" },
            { label: "Wartet auf Bestätigung", note: "Since 31 December" },
            { label: GERMAN },
            { label: "Paid" },
          ]}
        />
      </Part>
      <Part of="stat">
        <div className="grid w-full grid-cols-2 gap-3">
          <Stat
            label="Umsatz im vergangenen Geschäftsjahr"
            value="1,284,991,223"
            unit="USD"
            change={1240}
            note="on the same month of last year"
          />
          <Stat label="Late" value="0" />
        </div>
        <Progress className="w-full" label={GOODS} value={0} />
        <Meter
          className="w-full"
          label={GOODS}
          value={100}
          valueText="1,284,991 pieces"
          tone="destructive"
        />
      </Part>
      <Part of="people">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name="Jo" />
          <Avatar name={NAME} status="online" />
          <Avatar name="🚚 Truck seven" />
          <Avatar name="ท่อเหล็ก" />
          <AvatarGroup names={Array.from({ length: 1284 }, (_, i) => `Person ${i}`)} max={3} />
        </div>
        <Comment name={NAME} role={GERMAN} time="Wednesday, 31 December 2026, 14:10">
          {MAIL}
        </Comment>
        <ChatBubble name={MAIL} time="14:10">
          {`https://example.com/${"orders-and-papers/".repeat(9)}`}
        </ChatBubble>
        <ChatBubble mine name="You" time="Now" state="sent">
          k
        </ChatBubble>
      </Part>
      <Part of="facts">
        <DescriptionList
          className="w-full"
          items={[
            { term: "Versandbedingungen", value: MAIL },
            { term: GOODS, value: "1" },
            { term: "None", value: "" },
          ]}
        />
        <Timeline>
          <TimelineItem title={GOODS} time="Wednesday, 31 December 2026, 14:10">
            {MAIL}
          </TimelineItem>
          <TimelineItem title="Ok" />
        </Timeline>
      </Part>
      <Part of="files">
        <FileItem className="w-full" name={FILE} size={0} note={NAME} onRemove={() => undefined} />
        <FileItem className="w-full" name="a" progress={0} onRemove={() => undefined} />
        <FileItem
          className="w-full"
          name={FILE}
          error={`Only .pdf,.xlsx,image/*, and not from ${MAIL}`}
          onRemove={() => undefined}
        />
        <FileUpload className="w-full" onFiles={() => undefined} title={GOODS} note={MAIL} />
      </Part>
      <Part of="folding">
        <Accordion className="w-full" defaultValue={["a"]}>
          <AccordionItem value="a">
            <AccordionTrigger>{GOODS}</AccordionTrigger>
            <AccordionContent>{MAIL}</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b" disabled>
            <AccordionTrigger>1</AccordionTrigger>
            <AccordionContent>1</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Tree
          label="Places"
          className="w-full"
          defaultOpen={["a", "b", "c"]}
          selected="d"
          nodes={[
            {
              id: "a",
              label: GOODS,
              note: "1,284,991 t",
              children: [
                {
                  id: "b",
                  label: MAIL,
                  children: [
                    { id: "c", label: NAME, children: [{ id: "d", label: GERMAN, note: "0 t" }] },
                  ],
                },
              ],
            },
          ]}
        />
        <RadioGroup aria-label="Steel" defaultValue="a" className="w-full">
          <RadioCard value="a" title={GOODS}>
            {MAIL}
          </RadioCard>
        </RadioGroup>
      </Part>
      <Card className="min-w-0 md:col-span-2" data-worst="table">
        <CardHeader>
          <CardTitle>{GOODS}</CardTitle>
          <CardText>1 row</CardText>
          <CardAction>
            <Button size="sm">Export</Button>
          </CardAction>
        </CardHeader>
        <DataTable
          label="Orders"
          rows={ROWS}
          columns={COLUMNS}
          rowId={(r) => r.id}
          selected={new Set(["SO-3"])}
          onSelectedChange={() => undefined}
          detail={(r) => r.what || null}
        />
        <CardBody>
          <Pagination
            page={page}
            total={12_840}
            size={10}
            onPageChange={setPage}
            onSizeChange={() => undefined}
          />
          <Pagination page={1} total={0} size={10} onPageChange={() => undefined} />
          <Pagination page={1} total={1} size={10} onPageChange={() => undefined} />
        </CardBody>
      </Card>
      <Card data-worst="table in tabs in a card">
        <Tabs defaultValue="a">
          <div className="px-(--box-x) pt-3">
            <TabsList aria-label="Table in tabs">
              <Tab value="a">Prices</Tab>
              <Tab value="b">Stock</Tab>
            </TabsList>
          </div>
          <TabPanels>
            <TabPanel value="a">
              <div>
                <Table label="Prices">
                  <TableBody>
                    {ROWS.slice(0, 2).map((r) => (
                      <TableRow key={r.id} selected>
                        <TableCell>{r.id}</TableCell>
                        <TableCell>{GOODS}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabPanel>
            <TabPanel value="b">{GOODS}</TabPanel>
          </TabPanels>
        </Tabs>
      </Card>
      <Card data-worst="empty table">
        <DataTable
          label="No orders"
          rows={[] as Row[]}
          columns={COLUMNS}
          rowId={(r) => r.id}
          empty={<Empty title={GERMAN}>{MAIL}</Empty>}
        />
      </Card>
      <Card data-worst="loading table">
        <DataTable
          label="Orders that load"
          loading
          size={3}
          rows={[] as Row[]}
          columns={COLUMNS}
          rowId={(r) => r.id}
        />
      </Card>
    </div>
  );
}
