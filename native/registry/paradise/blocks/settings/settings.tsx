import * as React from "react";
import { ScrollView, View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconBell,
  IconBuildingWarehouse,
  IconMoon,
  IconPalette,
  IconPhoto,
  IconSun,
  IconUser,
  IconUsers,
} from "@/registry/paradise/lib/icons";
import { Beside, Tiles } from "@/registry/paradise/lib/layout";
import { useLook, useTheme } from "@/registry/paradise/lib/theme";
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
  FieldHelp,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/paradise/ui/field";
import { Form, FormField, FormSubmit } from "@/registry/paradise/ui/form";
import { Input } from "@/registry/paradise/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { RadioCard, RadioGroup } from "@/registry/paradise/ui/radio-group";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { SelectField } from "@/registry/paradise/ui/select";
import { Separator } from "@/registry/paradise/ui/separator";
import { Slider } from "@/registry/paradise/ui/slider";
import { SortableList } from "@/registry/paradise/ui/sortable-list";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Text } from "@/registry/paradise/ui/text";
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
  { name: "Store lead", mail: "lead@example.com", role: "owner" },
  { name: "Warehouse lead", mail: "store@example.com", role: "stock" },
  { name: "Sales desk", mail: "sales@example.com", role: "sales" },
  { name: "Buyer", mail: "buying@example.com", role: "sales" },
];
const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "sales", label: "Sales" },
  { value: "stock", label: "Warehouse" },
  { value: "look", label: "Only looks" },
];
const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "id", label: "Bahasa Indonesia" },
];
const saved = () => toast.add({ title: "Saved", type: "success" });
const READABLE = { width: "100%", maxWidth: 768 } as const;

/** The choice of light or dark changes the look of the app. `onMode` hears of it, to keep it where you like. */
export function Settings({
  onMode,
  onNavigate,
}: {
  onMode?: (mode: "light" | "dark") => void;
  onNavigate?: Navigate;
}) {
  const t = useTheme();
  const { setLook } = useLook();
  const [on, setOn] = React.useState(["late", "asked", "week"]);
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
  const panel = { gap: t.size.gapBox, ...READABLE };
  return (
    <AppShell
      page="settings"
      crumbs={[{ label: "Home", page: "dashboard" }, { label: "Settings" }]}
      onNavigate={onNavigate}
    >
      <PageHeader title="Settings" />
      <Tabs defaultValue="me" style={{ gap: t.size.gapBox }}>
        <TabsList accessibilityLabel="Settings">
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
        <TabPanel value="me" style={panel}>
          <Card>
            <CardBody>
              <Form onFormSubmit={saved} style={{ gap: 16 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                  <Avatar name="Store lead" size="xl" />
                  <View style={{ gap: 6, alignItems: "flex-start" }}>
                    <Button variant="outline" size="sm">
                      <IconPhoto />
                      Change picture
                    </Button>
                    <Text role="small" ink="mutedForeground">
                      PNG or JPEG, up to 2 MB
                    </Text>
                  </View>
                </View>
                <Tiles min={240} most={2}>
                  <FormField
                    name="name"
                    defaultValue="Store lead"
                    required
                    messages={{ valueMissing: "Your colleagues need a name" }}
                  >
                    {({ input }) => (
                      <>
                        <FieldLabel>Name</FieldLabel>
                        <Input autoComplete="name" {...input} />
                      </>
                    )}
                  </FormField>
                  <Field>
                    <FieldLabel>Mail</FieldLabel>
                    <Input readOnly value="lead@example.com" />
                    <FieldHelp>Only an owner can change it</FieldHelp>
                  </Field>
                  <Field>
                    <FieldLabel optional>Phone</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>+00</InputGroupAddon>
                      <InputGroupInput
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="555 0100"
                      />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel>Language</FieldLabel>
                    <SelectField defaultValue="en" options={LANGUAGES} />
                  </Field>
                </Tiles>
                <View style={{ alignItems: "flex-end" }}>
                  <FormSubmit>Save profile</FormSubmit>
                </View>
              </Form>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Leave the company</CardTitle>
              <CardText>Your orders stay with the team.</CardText>
              <CardAction>
                <Button variant="destructive" onPress={() => setAsking(true)}>
                  Leave
                </Button>
              </CardAction>
            </CardHeader>
          </Card>
        </TabPanel>
        <TabPanel value="news" style={panel}>
          <Card>
            <CardHeader>
              <CardTitle>Tell me when</CardTitle>
              <CardAction>
                <FieldItem>
                  <FieldLabel>All of them</FieldLabel>
                  <Checkbox
                    checked={on.length === NOTICES.length}
                    indeterminate={on.length > 0 && on.length < NOTICES.length}
                    onCheckedChange={(all) => setOn(all ? NOTICES.map((n) => n.id) : [])}
                  />
                </FieldItem>
              </CardAction>
            </CardHeader>
            <CardBody style={{ gap: 20 }}>
              <CheckboxGroup
                value={on}
                onValueChange={setOn}
                accessibilityLabel="Tell me when"
                style={{ gap: 8 }}
              >
                {NOTICES.map((n) => (
                  <FieldItem key={n.id}>
                    <Checkbox value={n.id} />
                    <View style={{ flex: 1 }}>
                      <FieldLabel>{n.label}</FieldLabel>
                      <FieldHelp>{n.help}</FieldHelp>
                    </View>
                  </FieldItem>
                ))}
              </CheckboxGroup>
              <Separator label="How" />
              <FieldSet>
                {["Mail", "On this computer", "On my phone"].map((w, i) => (
                  <FieldItem key={w}>
                    <FieldLabel style={{ flex: 1 }}>{w}</FieldLabel>
                    <Switch defaultChecked={i < 2} />
                  </FieldItem>
                ))}
              </FieldSet>
              <Slider
                label="Only between these hours"
                value={hours}
                onValueChange={setHours}
                min={0}
                max={24}
                thumbLabels={["From", "To"]}
              />
              <Field style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }}>
                <FieldLabel style={{ flex: 1 }}>Numbers of the day at</FieldLabel>
                <TimeField defaultValue="17:00" />
              </Field>
            </CardBody>
          </Card>
        </TabPanel>
        <TabPanel value="look" style={panel}>
          <Card>
            <CardBody style={{ gap: 24 }}>
              <View
                style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}
              >
                <Text role="label" style={{ flex: 1 }}>
                  Light or dark
                </Text>
                <SegmentedControl
                  label="Light or dark"
                  value={t.mode}
                  onValueChange={(mode) => {
                    setLook({ mode });
                    onMode?.(mode);
                  }}
                  options={[
                    { value: "light", label: "Light", icon: <IconSun /> },
                    { value: "dark", label: "Dark", icon: <IconMoon /> },
                  ]}
                />
              </View>
              <FieldSet>
                <FieldLegend>First page</FieldLegend>
                <RadioGroup value={start} onValueChange={setStart} accessibilityLabel="First page">
                  <Tiles min={200} most={3}>
                    <RadioCard value="dashboard" title="Home">
                      Numbers and what is due
                    </RadioCard>
                    <RadioCard value="orders" title="Orders">
                      Straight to the list
                    </RadioCard>
                    <RadioCard value="last" title="Where I was">
                      The page I left
                    </RadioCard>
                  </Tiles>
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
                  {(p) => <Text role="small">{p.title}</Text>}
                </SortableList>
              </FieldSet>
            </CardBody>
          </Card>
        </TabPanel>
        <TabPanel value="places">
          <Beside from={680} share={[1, 1.2]}>
            <Card>
              <CardHeader>
                <CardTitle>Places</CardTitle>
              </CardHeader>
              <ScrollView
                nestedScrollEnabled
                style={{ maxHeight: 320 }}
                contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 12 }}
              >
                <Tree
                  label="Places"
                  nodes={PLACES}
                  defaultOpen={["w1"]}
                  selected={place?.id}
                  onSelect={setPlace}
                />
              </ScrollView>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{place?.label ?? "Choose a place"}</CardTitle>
                <CardText>{place?.note ?? ""}</CardText>
              </CardHeader>
              <CardBody key={place?.id} style={{ gap: 16 }}>
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input defaultValue={place?.label} />
                </Field>
                <View style={{ gap: 6 }}>
                  <Text role="label">Who may change the stock</Text>
                  <AvatarGroup names={TEAM.map((one) => one.name)} max={3} />
                </View>
                <FieldItem>
                  <Checkbox defaultChecked />
                  <FieldLabel>Count it at the end of the year</FieldLabel>
                </FieldItem>
                <Button style={{ alignSelf: "flex-start" }} onPress={saved}>
                  Save place
                </Button>
              </CardBody>
            </Card>
          </Beside>
        </TabPanel>
        <TabPanel value="team" style={panel}>
          <Alert title="One invitation is open">The inspector has not answered since Monday.</Alert>
          <Card>
            <CardHeader>
              <CardTitle>People</CardTitle>
              <CardAction>
                <Button size="sm">Invite</Button>
              </CardAction>
            </CardHeader>
            <List>
              {TEAM.map((one) => (
                <ListRow
                  key={one.name}
                  leading={
                    <Avatar name={one.name} status={one.role === "stock" ? "away" : "online"} />
                  }
                  title={one.name}
                  text={one.role === "owner" ? `${one.mail}, you` : one.mail}
                  trailing={
                    <SelectField
                      accessibilityLabel={`Role of ${one.name}`}
                      size="sm"
                      style={{ width: 132 }}
                      defaultValue={one.role}
                      disabled={one.role === "owner"}
                      options={ROLES}
                    />
                  }
                />
              ))}
            </List>
            <CardFooter>
              <Text role="small" ink="mutedForeground">
                4 of 10 places are taken
              </Text>
            </CardFooter>
          </Card>
        </TabPanel>
      </Tabs>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent danger title="Leave this company?" action="Leave the company">
          You lose the way in at once. Only an owner can ask you back.
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
