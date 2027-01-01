"use client";
import {
  IconBell,
  IconBuildingWarehouse,
  IconMoon,
  IconPalette,
  IconPhoto,
  IconSun,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { Alert } from "@/registry/paradise/ui/alert";
import { AlertDialog, AlertDialogContent } from "@/registry/paradise/ui/alert-dialog";
import { Avatar, AvatarGroup } from "@/registry/paradise/ui/avatar";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardAction,
  CardBody,
  CardFooter,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";
import { Checkbox, CheckboxGroup } from "@/registry/paradise/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldHelp,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/paradise/ui/field";
import { Form } from "@/registry/paradise/ui/form";
import { Input } from "@/registry/paradise/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { RadioCard, RadioGroup } from "@/registry/paradise/ui/radio-group";
import { ScrollArea } from "@/registry/paradise/ui/scroll-area";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { SelectField } from "@/registry/paradise/ui/select";
import { Separator } from "@/registry/paradise/ui/separator";
import { Slider } from "@/registry/paradise/ui/slider";
import { SortableList } from "@/registry/paradise/ui/sortable-list";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tab, TabPanel, TabPanels, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { TimeField } from "@/registry/paradise/ui/time-field";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { Tree, type TreeNode } from "@/registry/paradise/ui/tree";

const PLACES: TreeNode[] = [
  {
    id: "w1",
    label: "Warehouse 1",
    note: "1,240 t",
    children: [
      { id: "w1a", label: "Rack A, pipe to 4 in", note: "310 t" },
      { id: "w1b", label: "Rack B, pipe over 4 in", note: "560 t" },
      { id: "w1c", label: "Rack C, fittings", note: "370 t" },
    ],
  },
  {
    id: "w2",
    label: "Warehouse 2",
    note: "610 t",
    children: [
      { id: "w2a", label: "Valves", note: "180 t" },
      { id: "w2b", label: "Gaskets and bolts", note: "430 t" },
    ],
  },
  {
    id: "yard",
    label: "Yard",
    note: "890 t",
    children: [
      { id: "yp", label: "Plate", note: "520 t" },
      { id: "yb", label: "Beam", note: "370 t" },
    ],
  },
];
const NOTICES = [
  { id: "late", label: "An order is late", help: "At once" },
  { id: "asked", label: "A customer asks for a price", help: "At once" },
  { id: "stock", label: "Something is below its least stock", help: "Once a day" },
  { id: "week", label: "Numbers of the week", help: "Monday at 8:00" },
];
const TEAM = [
  { name: "Mira Gasket", mail: "mira@example.com", role: "owner" },
  { name: "Rudi Elbow", mail: "rudi@example.com", role: "stock" },
  { name: "Tom Valve", mail: "tom@example.com", role: "sales" },
  { name: "Ada Flange", mail: "ada@example.com", role: "sales" },
];
const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "sales", label: "Sales" },
  { value: "stock", label: "Warehouse" },
  { value: "look", label: "Only looks" },
];
const saved = () => toast.add({ title: "Saved", type: "success" });

/** `look` is where your app changes its own look. Without it the choices only move. */
export function Settings({ onMode }: { onMode?: (mode: "light" | "dark") => void }) {
  const [on, setOn] = React.useState(["late", "asked", "week"]);
  const [mode, setMode] = React.useState<"light" | "dark">("light");
  const [start, setStart] = React.useState("dashboard");
  const [place, setPlace] = React.useState<TreeNode | null>(PLACES[0]?.children?.[1] ?? null);
  const [hours, setHours] = React.useState<readonly number[]>([8, 17]);
  const [asking, setAsking] = React.useState(false);
  const [parts, setParts] = React.useState([
    { id: "numbers", title: "Numbers of the day" },
    { id: "due", title: "Orders that are due" },
    { id: "today", title: "What happened today" },
    { id: "rack", title: "Room in the warehouse" },
  ]);
  return (
    <AppShell
      page="settings"
      crumbs={[{ label: "Home", href: "#/screens/dashboard" }, { label: "Settings" }]}
    >
      <PageHeader title="Settings" />
      <Tabs defaultValue="me">
        <TabsList aria-label="Settings">
          <Tab value="me">
            <IconUser />
            Profile
          </Tab>
          <Tab value="news">
            <IconBell />
            Notices
          </Tab>
          <Tab value="look">
            <IconPalette />
            Look
          </Tab>
          <Tab value="places">
            <IconBuildingWarehouse />
            Places
          </Tab>
          <Tab value="team">
            <IconUsers />
            Team
          </Tab>
        </TabsList>
        <TabPanels>
          <TabPanel value="me" className="flex max-w-3xl flex-col gap-(--gap-box)">
            <Card>
              <CardBody>
                <Form onFormSubmit={saved}>
                  <div className="flex items-center gap-4">
                    <Avatar name="Mira Gasket" size="xl" />
                    <div className="flex flex-col gap-1.5">
                      <Button variant="outline" size="sm" className="self-start">
                        <IconPhoto />
                        Change picture
                      </Button>
                      <p className="text-(length:--fs-small) text-muted-foreground">
                        PNG or JPEG, up to 2 MB
                      </p>
                    </div>
                  </div>
                  <FieldGroup className="sm:grid-cols-2">
                    <Field name="name">
                      <FieldLabel>Name</FieldLabel>
                      <Input required defaultValue="Mira Gasket" autoComplete="name" />
                      <FieldError match="valueMissing">Your colleagues need a name</FieldError>
                    </Field>
                    <Field name="mail">
                      <FieldLabel>Mail</FieldLabel>
                      <Input type="email" readOnly value="mira@example.com" />
                      <FieldHelp>Only an owner can change it</FieldHelp>
                    </Field>
                    <Field name="phone">
                      <FieldLabel optional>Phone</FieldLabel>
                      <InputGroup>
                        <InputGroupAddon>+00</InputGroupAddon>
                        <InputGroupInput
                          type="tel"
                          autoComplete="tel-national"
                          placeholder="555 0100"
                        />
                      </InputGroup>
                    </Field>
                    <Field name="language">
                      <FieldLabel>Language</FieldLabel>
                      <SelectField
                        defaultValue="en"
                        options={[
                          { value: "en", label: "English" },
                          { value: "id", label: "Bahasa Indonesia" },
                        ]}
                      />
                    </Field>
                  </FieldGroup>
                  <div className="flex justify-end">
                    <Button type="submit">Save profile</Button>
                  </div>
                </Form>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Leave the company</CardTitle>
                <CardText>Your orders stay with the team.</CardText>
                <CardAction>
                  <Button variant="destructive" onClick={() => setAsking(true)}>
                    Leave
                  </Button>
                </CardAction>
              </CardHeader>
            </Card>
          </TabPanel>
          <TabPanel value="news" className="max-w-3xl">
            <Card>
              <CardHeader>
                <CardTitle>Tell me when</CardTitle>
                <CardAction>
                  <FieldItem className="grid-cols-[1fr_auto]">
                    <FieldLabel>All of them</FieldLabel>
                    <Checkbox
                      checked={on.length === NOTICES.length}
                      indeterminate={on.length > 0 && on.length < NOTICES.length}
                      onCheckedChange={(all) => setOn(all ? NOTICES.map((n) => n.id) : [])}
                    />
                  </FieldItem>
                </CardAction>
              </CardHeader>
              <CardBody className="flex flex-col gap-5">
                <CheckboxGroup
                  value={on}
                  onValueChange={setOn}
                  aria-label="Tell me when"
                  className="gap-3.5"
                >
                  {NOTICES.map((n) => (
                    <FieldItem key={n.id}>
                      <Checkbox value={n.id} />
                      <FieldLabel>{n.label}</FieldLabel>
                      <FieldHelp>{n.help}</FieldHelp>
                    </FieldItem>
                  ))}
                </CheckboxGroup>
                <Separator label="How" />
                <FieldSet>
                  <FieldLegend className="sr-only">How</FieldLegend>
                  {["Mail", "On this computer", "On my phone"].map((w, i) => (
                    <FieldItem key={w} className="grid-cols-[1fr_auto]">
                      <FieldLabel>{w}</FieldLabel>
                      <Switch defaultChecked={i < 2} />
                    </FieldItem>
                  ))}
                </FieldSet>
                <Slider
                  label="Only between these hours"
                  value={hours}
                  onValueChange={(v) => setHours(v)}
                  min={0}
                  max={24}
                  thumbLabels={["From", "To"]}
                />
                <Field className="flex-row flex-wrap items-center justify-between">
                  <FieldLabel>Numbers of the day at</FieldLabel>
                  <TimeField defaultValue="17:00" />
                </Field>
              </CardBody>
            </Card>
          </TabPanel>
          <TabPanel value="look" className="max-w-3xl">
            <Card>
              <CardBody className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-(length:--fs-control) font-semibold">Light or dark</span>
                  <SegmentedControl
                    label="Light or dark"
                    value={mode}
                    onValueChange={(m) => {
                      setMode(m);
                      onMode?.(m);
                    }}
                    options={[
                      { value: "light", label: "Light", icon: <IconSun /> },
                      { value: "dark", label: "Dark", icon: <IconMoon /> },
                    ]}
                  />
                </div>
                <FieldSet>
                  <FieldLegend>First page</FieldLegend>
                  <RadioGroup
                    value={start}
                    onValueChange={(v) => setStart(v)}
                    aria-label="First page"
                    className="grid gap-2 sm:grid-cols-3"
                  >
                    <RadioCard value="dashboard" title="Home">
                      Numbers and what is due
                    </RadioCard>
                    <RadioCard value="orders" title="Orders">
                      Straight to the list
                    </RadioCard>
                    <RadioCard value="last" title="Where I was">
                      The page I left
                    </RadioCard>
                  </RadioGroup>
                </FieldSet>
                <FieldSet>
                  <FieldLegend>Order of the home page</FieldLegend>
                  <SortableList
                    label="Order of the home page"
                    items={parts}
                    itemId={(p) => p.id}
                    itemName={(p) => p.title}
                    onItemsChange={setParts}
                  >
                    {(p) => p.title}
                  </SortableList>
                </FieldSet>
              </CardBody>
            </Card>
          </TabPanel>
          <TabPanel
            value="places"
            className="grid max-w-5xl gap-(--gap-box) md:grid-cols-[1fr_1.2fr]"
          >
            <Card>
              <CardHeader>
                <CardTitle>Places</CardTitle>
              </CardHeader>
              <ScrollArea className="h-80 px-[max(calc(var(--box-x)-8px),0px)] pb-3" label="Places">
                <Tree
                  label="Places"
                  nodes={PLACES}
                  defaultOpen={["w1"]}
                  selected={place?.id}
                  onSelect={setPlace}
                />
              </ScrollArea>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{place?.label ?? "Choose a place"}</CardTitle>
                <CardText>{place?.note ?? ""}</CardText>
              </CardHeader>
              <CardBody key={place?.id} className="flex flex-col gap-4">
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input defaultValue={place?.label} />
                </Field>
                <Field>
                  <FieldLabel>Who may change the stock</FieldLabel>
                  <AvatarGroup names={TEAM.map((t) => t.name)} max={3} />
                </Field>
                <FieldItem>
                  <Checkbox defaultChecked />
                  <FieldLabel>Count it at the end of the year</FieldLabel>
                </FieldItem>
                <Button className="self-start" onClick={saved}>
                  Save place
                </Button>
              </CardBody>
            </Card>
          </TabPanel>
          <TabPanel value="team" className="flex max-w-3xl flex-col gap-(--gap-box)">
            <Alert title="One invitation is open">
              Sari Weldneck has not answered since Monday.
            </Alert>
            <Card>
              <CardHeader>
                <CardTitle>People</CardTitle>
                <CardAction>
                  <Button size="sm">Invite</Button>
                </CardAction>
              </CardHeader>
              <List>
                {TEAM.map((t) => (
                  <ListRow
                    key={t.name}
                    leading={
                      <Avatar name={t.name} status={t.role === "stock" ? "away" : "online"} />
                    }
                    title={t.name}
                    text={t.role === "owner" ? `${t.mail}, you` : t.mail}
                    trailing={
                      <SelectField
                        aria-label={`Role of ${t.name}`}
                        size="sm"
                        className="w-32"
                        defaultValue={t.role}
                        disabled={t.role === "owner"}
                        options={ROLES}
                      />
                    }
                  />
                ))}
              </List>
              <CardFooter className="text-(length:--fs-small) text-muted-foreground">
                4 of 10 places are taken
              </CardFooter>
            </Card>
          </TabPanel>
        </TabPanels>
      </Tabs>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent danger title="Leave Example Pipe Co.?" action="Leave the company">
          You lose the way in at once. Only an owner can ask you back.
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
