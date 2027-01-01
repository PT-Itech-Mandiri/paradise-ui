import {
  IconDownload,
  IconMoon,
  IconPlus,
  IconPrinter,
  IconSun,
  IconTrash,
} from "@tabler/icons-react";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { LookProvider, useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge, type BadgeVariant } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";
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
import { Field, FieldError, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Input } from "@/registry/paradise/ui/input";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";
import { Pagination } from "@/registry/paradise/ui/pagination";
import { SelectField } from "@/registry/paradise/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { PageHeader, TopBar, TopBarSpace } from "@/registry/paradise/ui/top-bar";
import { STYLE_IDS } from "@/themes/colours";
import { STYLES } from "@/themes/shape";
import { Parts } from "./parts.tsx";
import { States } from "./states.tsx";
import "./app.css";

const STATE: Record<string, [string, BadgeVariant]> = {
  open: ["Open", "info"],
  packed: ["Packed", "warning"],
  sent: ["Sent", "success"],
  late: ["Late", "destructive"],
};
const ORDERS = [
  ["SO-1042", "Acme Refinery", "12.4", "22 Jan 2027", "open"],
  ["SO-1041", "Northwind Foods", "3.2", "19 Jan 2027", "packed"],
  ["SO-1040", "Contoso Water", "8.0", "15 Jan 2027", "sent"],
  ["SO-1039", "Tailspin Yard", "1.6", "8 Jan 2027", "late"],
  ["SO-1038", "Fabrikam Power", "18.9", "28 Jan 2027", "open"],
  ["SO-1037", "Acme Refinery", "3.1", "5 Jan 2027", "late"],
  ["SO-1036", "Northwind Foods", "5.6", "4 Jan 2027", "sent"],
  ["SO-1035", "Contoso Water", "22.0", "30 Dec 2026", "sent"],
  ["SO-1034", "Tailspin Yard", "2.4", "29 Dec 2026", "sent"],
  ["SO-1033", "Fabrikam Power", "9.7", "28 Dec 2026", "sent"],
  ["SO-1032", "Acme Refinery", "14.2", "22 Dec 2026", "sent"],
  ["SO-1031", "Northwind Foods", "0.8", "21 Dec 2026", "sent"],
  ["SO-1030", "Contoso Water", "6.5", "18 Dec 2026", "sent"],
  ["SO-1029", "Fabrikam Power", "11.3", "17 Dec 2026", "sent"],
] as const;
const wrong = location.hash.includes("wrong");

function Orders({ state }: { state?: string }) {
  const [page, setPage] = React.useState(1);
  const all = ORDERS.filter((o) => !state || o[4] === state);
  return (
    <>
      <Table label="Orders">
        <TableHead>
          <tr>
            <TableHeader>Order</TableHeader>
            <TableHeader>Customer</TableHeader>
            <TableHeader align="end">Tons</TableHeader>
            <TableHeader>Due</TableHeader>
            <TableHeader>State</TableHeader>
          </tr>
        </TableHead>
        <TableBody>
          {all.slice((page - 1) * 6, page * 6).map(([id, who, tons, due, s]) => (
            <TableRow key={id}>
              <TableCell>
                <b>{id}</b>
              </TableCell>
              <TableCell>{who}</TableCell>
              <TableCell align="end">{tons}</TableCell>
              <TableCell>{due}</TableCell>
              <TableCell>
                <Badge dot variant={STATE[s]?.[1]}>
                  {STATE[s]?.[0]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {all.length > 6 && (
        <Pagination
          className="pages"
          page={page}
          total={all.length}
          size={6}
          noun="orders"
          onPageChange={setPage}
        />
      )}
    </>
  );
}
function Page() {
  const { look, setLook } = useLook();
  return (
    <>
      <TopBar>
        <b className="brand">My company</b>
        <TopBarSpace />
        <SelectField
          size="sm"
          className="look"
          aria-label="Style"
          value={look.style}
          onValueChange={(style) => style && setLook({ style })}
          options={STYLE_IDS.map((value) => ({ value, label: STYLES[value].name }))}
        />
        <IconButton label="Dark" size="icon-sm">
          {look.mode === "dark" ? <IconSun /> : <IconMoon />}
        </IconButton>
      </TopBar>
      <main className="page">
        <PageHeader title="Orders" note="Invented for this example">
          <Menu>
            <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
            <MenuContent>
              <MenuItem icon={<IconPrinter />} keys="Ctrl P">
                Print the list
              </MenuItem>
              <MenuItem icon={<IconDownload />}>Download as CSV</MenuItem>
              <MenuSeparator />
              <MenuItem icon={<IconTrash />} danger>
                Remove sent orders
              </MenuItem>
            </MenuContent>
          </Menu>
          <Dialog>
            <DialogTrigger render={<Button />}>
              <IconPlus />
              New order
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New order</DialogTitle>
                <DialogDescription>
                  It is due in two weeks. You can change that later.
                </DialogDescription>
              </DialogHeader>
              <DialogBody className="fields">
                <Field>
                  <FieldLabel>Customer</FieldLabel>
                  <Input />
                  <FieldError reserve>Write who it is for</FieldError>
                </Field>
                <Field>
                  <FieldLabel>Weight in tons</FieldLabel>
                  <Input type="number" />
                  <FieldError reserve>Write a number between 0.1 and 500</FieldError>
                </Field>
              </DialogBody>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <Button>Save order</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </PageHeader>
        <div className="columns">
          <Card>
            <CardHeader>
              <CardTitle>Latest orders</CardTitle>
              <CardText>14 orders, 119.7 tons</CardText>
            </CardHeader>
            <Tabs defaultValue="all" className="orders">
              <div className="pd-tabs-bar">
                <TabsList aria-label="Which orders">
                  <Tab value="all">All</Tab>
                  <Tab value="open">Open</Tab>
                  <Tab value="late">Late</Tab>
                </TabsList>
              </div>
              <TabPanel value="all">
                <Orders />
              </TabPanel>
              <TabPanel value="open">
                <Orders state="open" />
              </TabPanel>
              <TabPanel value="late">
                <Orders state="late" />
              </TabPanel>
            </Tabs>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>New customer</CardTitle>
            </CardHeader>
            <CardBody className="fields">
              <Field invalid={wrong}>
                <FieldLabel>Company</FieldLabel>
                <Input />
                {wrong && <FieldError match>Write the name of the company</FieldError>}
              </Field>
              <Field invalid={wrong}>
                <FieldLabel>Mail</FieldLabel>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  defaultValue={wrong ? "ana.example.com" : undefined}
                />
                <FieldHelp>Invoices go here</FieldHelp>
                {wrong && <FieldError match>Write a mail address with an @ in it</FieldError>}
              </Field>
              <Field invalid={wrong}>
                <FieldLabel>Payment</FieldLabel>
                <SelectField
                  placeholder="Choose one"
                  options={[
                    { value: "30", label: "30 days" },
                    { value: "45", label: "45 days" },
                    { value: "0", label: "In advance", note: "2% less" },
                  ]}
                />
                {wrong && <FieldError match>Choose when they pay</FieldError>}
              </Field>
            </CardBody>
            <CardFooter>
              <span className="flex-1" />
              <Button variant="ghost">Clear</Button>
              <Button>Save customer</Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </>
  );
}
const at = document.getElementById("root");
if (at)
  createRoot(at).render(
    <LookProvider>
      {location.hash.includes("part") ? (
        <Parts />
      ) : location.hash.includes("states") ? (
        <States />
      ) : (
        <Page />
      )}
    </LookProvider>,
  );
