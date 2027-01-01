// The parts of html/docs once more in React, each in a section with the same name. measure.mjs holds the two against each other.
import {
  IconCopy,
  IconDownload,
  IconMail,
  IconPackage,
  IconPrinter,
  IconSettings,
  IconTrash,
  IconTruck,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/paradise/ui/accordion";
import { Alert } from "@/registry/paradise/ui/alert";
import { Avatar, AvatarGroup } from "@/registry/paradise/ui/avatar";
import { Badge, type BadgeVariant } from "@/registry/paradise/ui/badge";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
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
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/paradise/ui/drawer";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";
import {
  Field,
  FieldError,
  FieldHelp,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/paradise/ui/field";
import { FileUpload } from "@/registry/paradise/ui/file-upload";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import { Link } from "@/registry/paradise/ui/link";
import { LoaderBar } from "@/registry/paradise/ui/loader-bar";
import { LoaderFlange } from "@/registry/paradise/ui/loader-flange";
import { LoaderRing } from "@/registry/paradise/ui/loader-ring";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/registry/paradise/ui/navigation-menu";
import { Pagination } from "@/registry/paradise/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverText,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";
import { Progress } from "@/registry/paradise/ui/progress";
import { RadioCard, RadioGroup, RadioItem } from "@/registry/paradise/ui/radio-group";
import { SelectField } from "@/registry/paradise/ui/select";
import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/paradise/ui/sidebar";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Spinner } from "@/registry/paradise/ui/spinner";
import { Switch } from "@/registry/paradise/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Textarea } from "@/registry/paradise/ui/textarea";
import { Toaster, toast } from "@/registry/paradise/ui/toast";
import { Tooltip, TooltipProvider } from "@/registry/paradise/ui/tooltip";
import { TopBar } from "@/registry/paradise/ui/top-bar";

const row = "flex flex-wrap items-center gap-2";
const stack = "grid gap-3";
const TEAM = ["Ana Example", "Budi Sample", "Citra Test", "Dewi Model", "Eko Trial"];
function Papers() {
  const [on, setOn] = React.useState(["mill"]);
  const all = ["mill", "list"];
  const set = (v: string, yes: boolean) => setOn(yes ? [...on, v] : on.filter((x) => x !== v));
  return (
    <div className="flex flex-col gap-2.5">
      <FieldItem>
        <Checkbox
          checked={on.length === 2}
          indeterminate={on.length === 1}
          onCheckedChange={(yes) => setOn(yes ? all : [])}
        />
        <FieldLabel>All papers</FieldLabel>
      </FieldItem>
      <div className="flex flex-col gap-2.5" style={{ paddingLeft: "1.75rem" }}>
        <FieldItem>
          <Checkbox checked={on.includes("mill")} onCheckedChange={(y) => set("mill", y)} />
          <FieldLabel>Mill certificate</FieldLabel>
        </FieldItem>
        <FieldItem>
          <Checkbox checked={on.includes("list")} onCheckedChange={(y) => set("list", y)} />
          <FieldLabel>Packing list</FieldLabel>
          <FieldHelp>One for each truck</FieldHelp>
        </FieldItem>
      </div>
      <FieldItem disabled>
        <Checkbox disabled />
        <FieldLabel>Paint report, not for this steel</FieldLabel>
      </FieldItem>
    </div>
  );
}
function Pages() {
  const [page, setPage] = React.useState(4);
  return <Pagination page={page} total={287} size={25} noun="orders" onPageChange={setPage} />;
}
const PARTS: Record<string, React.ReactNode> = {
  accordion: (
    <Accordion defaultValue={["a"]}>
      {[
        ["a", "How long does a delivery take?", "Two days by truck, three weeks by sea."],
        ["b", "Can I send goods back?", "Within thirty days, when they have not been cut."],
        ["c", "Do you cut to length?", "Yes, to the millimetre."],
      ].map(([id, q, a]) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
  alert: (
    <div className={stack}>
      <Alert title="The yard is closed on Friday" onClose={() => undefined}>
        Orders for that day go out on Monday.
      </Alert>
      <Alert tone="success" title="Order saved" />
      <Alert
        tone="warning"
        title="Two orders are late and wait for you"
        action={
          <Button variant="outline" size="sm">
            Show them
          </Button>
        }
      >
        The customers have not been told.
      </Alert>
      <Alert tone="destructive" title="The price list could not be read" />
    </div>
  ),
  avatar: (
    <div className={row}>
      <Avatar name="Ana Example" />
      <Avatar name="Budi Sample" size="lg" status="online" />
      <AvatarGroup names={TEAM} max={2} />
    </div>
  ),
  badge: (
    <div className={row}>
      <Badge variant="neutral">Draft</Badge>
      {(
        [
          ["Sent", "success"],
          ["Packed", "warning"],
          ["Late", "destructive"],
          ["Open", "info"],
        ] as [string, BadgeVariant][]
      ).map(([t, v]) => (
        <Badge key={t} variant={v} dot>
          {t}
        </Badge>
      ))}
      <Badge variant="outline">12</Badge>
    </div>
  ),
  breadcrumb: (
    <Breadcrumb
      items={[
        { label: "Stock", href: "#stock" },
        { label: "Pipe", href: "#pipe" },
        { label: "Seamless pipe 6 in, SCH 40" },
      ]}
    />
  ),
  button: (
    <div className={row}>
      <Button>Save order</Button>
      <Button variant="outline">
        <IconDownload />
        Download
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="secondary">All orders</Button>
      <Button loading>Saving</Button>
    </div>
  ),
  card: (
    <Card>
      <CardHeader>
        <CardTitle>Delivery</CardTitle>
        <CardText>22 January 2027</CardText>
        <CardAction>
          <Button variant="outline" size="sm">
            Change
          </Button>
        </CardAction>
      </CardHeader>
      <CardBody>Two trucks, at gate 3 from eight in the morning.</CardBody>
      <CardFooter>
        <span className="flex-1" />
        <Button>Confirm</Button>
      </CardFooter>
    </Card>
  ),
  checkbox: <Papers />,
  dialog: (
    <Dialog>
      <DialogTrigger render={<Button />}>Ask for a price</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ask for a price</DialogTitle>
          <DialogDescription>We answer within one working day.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Field>
            <FieldLabel>What do you need?</FieldLabel>
            <Input placeholder="240 m of 6 in pipe" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button>Send</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  drawer: (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Show the order</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>SO-1042</DrawerTitle>
          <DrawerDescription>Acme Refinery</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>Twelve tons of pipe, due on 22 January 2027.</DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          <Button>Approve</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  empty: (
    <Empty
      picture={<Drawing of="rack" />}
      title="No order fits"
      action={<Button variant="outline">Clear the filters</Button>}
    >
      Try another word, or fewer filters.
    </Empty>
  ),
  "file-upload": (
    <Field>
      <FileUpload
        onFiles={() => undefined}
        accept=".pdf,.xlsx"
        maxSize={10_000_000}
        note="PDF or Excel, up to 10 MB"
      />
    </Field>
  ),
  "icon-button": (
    <div className={row}>
      <IconButton label="Print" variant="outline">
        <IconPrinter />
      </IconButton>
      <IconButton label="Copy">
        <IconCopy />
      </IconButton>
      <IconButton label="Delete" size="icon-sm">
        <IconTrash />
      </IconButton>
    </div>
  ),
  input: (
    <div className="flex flex-col gap-(--gap-box)">
      <Field>
        <FieldLabel>Company</FieldLabel>
        <Input placeholder="Acme Refinery" />
        <FieldHelp>As it stands on the invoice</FieldHelp>
      </Field>
      <Field>
        <FieldLabel optional>Phone</FieldLabel>
        <Input type="tel" />
      </Field>
      <Field invalid>
        <FieldLabel>Weight in tons</FieldLabel>
        <Input type="number" defaultValue="900" />
        <FieldError match>Write a number between 0.1 and 500</FieldError>
      </Field>
    </div>
  ),
  link: (
    <p>
      Read the <Link href="#terms">terms of delivery</Link>, or go{" "}
      <Link href="#orders" quiet>
        back to all orders
      </Link>
      .
    </p>
  ),
  loader: (
    <div className={row}>
      <LoaderRing />
      <LoaderFlange tone="theme" size="lg" />
      <LoaderBar value={40} label="Loading truck 2" />
    </div>
  ),
  menu: (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
      <MenuContent align="start">
        <MenuItem icon={<IconPrinter />} keys="Ctrl P">
          Print
        </MenuItem>
        <MenuItem icon={<IconDownload />}>Download as CSV</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<IconTrash />} danger>
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
  nav: (
    <NavigationMenu>
      <NavigationMenuLink href="#home" active>
        Home
      </NavigationMenuLink>
      <NavigationMenuItem label="Goods">
        <NavigationMenuCard href="#pipe" title="Pipe" icon={<IconPackage />}>
          Seamless and welded, from 2 to 24 in
        </NavigationMenuCard>
        <NavigationMenuCard href="#fittings" title="Fittings" icon={<IconSettings />}>
          Elbows, tees and flanges
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuItem label="Help">
        <NavigationMenuCard href="#write" title="Write to us" icon={<IconMail />}>
          An answer within one working day
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuLink href="#prices">Prices</NavigationMenuLink>
    </NavigationMenu>
  ),
  pagination: <Pages />,
  popover: (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>What is SCH 40?</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Schedule 40</PopoverTitle>
        <PopoverText>How thick the wall of a pipe is. A 6 in pipe has 7.1 mm.</PopoverText>
      </PopoverContent>
    </Popover>
  ),
  progress: (
    <div className={stack}>
      <Progress label="Loading truck 2" value={62} />
      <Progress label="Reading the price list" value={null} showValue={false} />
    </div>
  ),
  radio: (
    <>
      <FieldSet>
        <FieldLegend>How often</FieldLegend>
        <RadioGroup defaultValue="week">
          <FieldItem>
            <RadioItem value="day" />
            <FieldLabel>Every day</FieldLabel>
          </FieldItem>
          <FieldItem>
            <RadioItem value="week" />
            <FieldLabel>Every week</FieldLabel>
          </FieldItem>
        </RadioGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>Transport</FieldLegend>
        <RadioGroup
          defaultValue="truck"
          className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]"
        >
          <RadioCard value="truck" title="By truck" icon={<IconTruck />}>
            Two days, to your gate
          </RadioCard>
          <RadioCard value="fetch" title="You fetch it" icon={<IconPackage />}>
            From tomorrow, at gate 2
          </RadioCard>
        </RadioGroup>
      </FieldSet>
    </>
  ),
  select: (
    <Field>
      <FieldLabel>Payment</FieldLabel>
      <SelectField
        placeholder="Choose one"
        options={[
          { value: "30", label: "30 days" },
          { value: "45", label: "45 days" },
          { value: "0", label: "In advance", note: "2% less" },
        ]}
      />
    </Field>
  ),
  skeleton: (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      <Skeleton className="size-11 rounded-full" />
      <div style={{ display: "grid", flex: 1, gap: "0.5rem" }}>
        <Skeleton className="w-[66%]" />
        <Skeleton className="h-3.5" />
      </div>
    </div>
  ),
  spinner: (
    <p className={row}>
      <Spinner /> Fetching the stock
    </p>
  ),
  switch: (
    <div className="flex flex-col gap-2.5">
      <FieldItem>
        <Switch defaultChecked />
        <FieldLabel>Tell me when an order is late</FieldLabel>
      </FieldItem>
      <FieldItem>
        <Switch />
        <FieldLabel>Send the numbers of the week</FieldLabel>
      </FieldItem>
      <FieldItem disabled>
        <Switch disabled />
        <FieldLabel>Only an owner can change this</FieldLabel>
      </FieldItem>
    </div>
  ),
  table: (
    <Table label="Orders">
      <TableHead>
        <tr>
          <TableHeader>Order</TableHeader>
          <TableHeader>Customer</TableHeader>
          <TableHeader align="end">Tons</TableHeader>
          <TableHeader>State</TableHeader>
        </tr>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>SO-1042</TableCell>
          <TableCell>Acme Refinery</TableCell>
          <TableCell align="end">12.4</TableCell>
          <TableCell>
            <Badge variant="info" dot>
              Open
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>SO-1041</TableCell>
          <TableCell>Northwind Foods</TableCell>
          <TableCell align="end">3.2</TableCell>
          <TableCell>
            <Badge variant="warning" dot>
              Packed
            </Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
  tabs: (
    <Tabs defaultValue="goods">
      <TabsList aria-label="Order SO-1042">
        <Tab value="goods">Goods</Tab>
        <Tab value="papers">Papers</Tab>
        <Tab value="history">History</Tab>
      </TabsList>
      <TabPanel value="goods">Twelve tons of 6 in pipe.</TabPanel>
      <TabPanel value="papers">Mill certificate, packing list.</TabPanel>
      <TabPanel value="history">Opened on 4 January 2027.</TabPanel>
    </Tabs>
  ),
  textarea: (
    <Field>
      <FieldLabel>Remarks for the driver</FieldLabel>
      <Textarea placeholder="Which gate, which crane" />
      <FieldHelp>It grows while you write</FieldHelp>
    </Field>
  ),
  tooltip: (
    <div className={row}>
      <Tooltip label="Goes to the customer as well">
        <Button variant="outline">Send</Button>
      </Tooltip>
      <Tooltip label="Print" keys="Ctrl P" side="bottom">
        <Button variant="outline" size="icon" aria-label="Print">
          <IconPrinter />
        </Button>
      </Tooltip>
    </div>
  ),
};
const Side = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarHeader>
        <b>My company</b>
      </SidebarHeader>
      <SidebarGroup label="Work">
        <SidebarItem
          href="#orders"
          icon={<IconPackage />}
          active
          badge={<Badge variant="destructive">2</Badge>}
        >
          Orders
        </SidebarItem>
        <SidebarItem href="#customers" icon={<IconUsers />}>
          Customers
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Office">
        <SidebarItem href="#settings" icon={<IconSettings />}>
          Settings
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>
    <div className="flex min-w-0 flex-1 flex-col">
      <TopBar>
        <SidebarTrigger />
        <b>Orders</b>
      </TopBar>
      <main style={{ padding: "1.5rem" }}>The page</main>
    </div>
  </SidebarProvider>
);
const News = () => (
  <>
    <Button
      onClick={() =>
        toast.add({
          title: "Order saved",
          description: "The yard has it now",
          type: "success",
          actionProps: { children: "Undo" },
        })
      }
    >
      Save
    </Button>
    <Toaster />
  </>
);
/** #parts, #part-sidebar or #part-toast. */
export function Parts() {
  const one = /part-(\w+)/.exec(location.hash)?.[1];
  return (
    <TooltipProvider>
      {one ? (
        <div data-ready="" data-part={one}>
          {one === "sidebar" ? <Side /> : <News />}
        </div>
      ) : (
        <main className="parts" data-ready="">
          {Object.entries(PARTS).map(([id, part]) => (
            <section key={id} data-part={id}>
              {part}
            </section>
          ))}
        </main>
      )}
    </TooltipProvider>
  );
}
