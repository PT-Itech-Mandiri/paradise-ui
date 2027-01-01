"use client";
import {
  IconBell,
  IconBox,
  IconChartBar,
  IconFileInvoice,
  IconHome,
  IconLogout,
  IconMessage2,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTruckDelivery,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import { pipestack } from "@/registry/paradise/lib/glyphs";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { CountBadge } from "@/registry/paradise/ui/badge";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
import { Button } from "@/registry/paradise/ui/button";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Kbd } from "@/registry/paradise/ui/kbd";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";
import {
  Sidebar,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/paradise/ui/sidebar";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { TopBar, TopBarSpace } from "@/registry/paradise/ui/top-bar";
import { TooltipProvider } from "@/registry/paradise/ui/tooltip";
import { Toaster } from "@/registry/paradise/ui/toast";

/** Replace these with the pages of your app. */
const PAGES = [
  { id: "dashboard", label: "Home", href: "#/screens/dashboard", icon: <IconHome /> },
  {
    id: "orders",
    label: "Orders",
    href: "#/screens/orders",
    icon: <IconTruckDelivery />,
    count: 12,
  },
  { id: "product", label: "Products", href: "#/screens/product", icon: <IconBox /> },
  { id: "quotation", label: "Quotations", href: "#/screens/quotation", icon: <IconFileInvoice /> },
  { id: "inbox", label: "Inbox", href: "#/screens/inbox", icon: <IconMessage2 />, count: 3 },
  { id: "library", label: "Library", href: "#/screens/library", icon: <IconPhoto /> },
  { id: "workspace", label: "Workspace", href: "#/screens/workspace", icon: <IconUsers /> },
];
const NEWS = [
  { id: 1, title: "SO-1042 left the warehouse", time: "8 minutes ago", tone: "success" as const },
  {
    id: 2,
    title: "Acme Refinery asked for a new price",
    time: "1 hour ago",
    tone: "primary" as const,
  },
  {
    id: 3,
    title: "Gasket 6 inch is below its least stock",
    time: "Yesterday, 16:20",
    tone: "warning" as const,
  },
];
const go = (href: string) => () => {
  location.hash = href.slice(1);
};

export function AppShell({
  page,
  crumbs = [],
  children,
  fill = false,
  logo = <Glyph icon={pipestack} filled className="size-8" />,
  name = "Example Pipe Co.",
  account,
}: {
  page: string;
  crumbs?: readonly { label: string; href?: string }[];
  children: React.ReactNode;
  /** The page is as tall as the window and its parts scroll. */
  fill?: boolean;
  /** Your logo, 32 pixels high, and the name beside it. */
  logo?: React.ReactNode;
  name?: string;
  /** Your own account button, in place of the one here. */
  account?: React.ReactNode;
}) {
  const [find, setFind] = React.useState(false);
  const groups = React.useMemo(
    () => [
      {
        label: "Pages",
        items: [
          ...PAGES,
          { id: "settings", label: "Settings", href: "#/screens/settings", icon: <IconSettings /> },
        ].map((p) => ({ ...p, run: go(p.href) })),
      },
      {
        label: "Actions",
        items: [
          {
            id: "new-quote",
            label: "New quotation",
            icon: <IconPlus />,
            keys: "N",
            words: "offer price",
            run: go("#/screens/quotation"),
          },
          {
            id: "report",
            label: "Sales of this month",
            icon: <IconChartBar />,
            words: "report chart",
            run: go("#/screens/dashboard"),
          },
        ],
      },
    ],
    [],
  );
  return (
    <TooltipProvider>
      <SidebarProvider className={fill ? "h-dvh" : undefined}>
        <Sidebar>
          <SidebarHeader>
            {logo}
            <span className="leading-tight font-heading font-(weight:--w-title) group-data-narrow/sidebar:hidden">
              {name}
            </span>
          </SidebarHeader>
          <SidebarGroup>
            {PAGES.map((p) => (
              <SidebarItem
                key={p.id}
                href={p.href}
                icon={p.icon}
                active={p.id === page}
                badge={p.count && <CountBadge count={p.count} label="open" />}
              >
                {p.label}
              </SidebarItem>
            ))}
          </SidebarGroup>
          <SidebarFooter>
            <SidebarItem
              href="#/screens/settings"
              icon={<IconSettings />}
              active={page === "settings"}
            >
              Settings
            </SidebarItem>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar>
            <SidebarTrigger />
            <Breadcrumb items={crumbs} />
            <TopBarSpace />
            <Button
              variant="outline"
              className="w-56 justify-start gap-2 font-normal text-muted-foreground max-lg:hidden"
              onClick={() => setFind(true)}
            >
              <IconSearch />
              Search
              <Kbd className="ml-auto">Ctrl K</Kbd>
            </Button>
            <IconButton label="Search" className="lg:hidden" onClick={() => setFind(true)}>
              <IconSearch />
            </IconButton>
            <Popover>
              <PopoverTrigger render={<IconButton label="News, 3 unread" />} className="relative">
                <IconBell />
                <span
                  aria-hidden
                  className="absolute top-[18%] right-[20%] size-2.5 rounded-full bg-primary ring-2 ring-background"
                />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-84">
                <PopoverTitle className="mb-3">News</PopoverTitle>
                <Timeline>
                  {NEWS.map((n) => (
                    <TimelineItem key={n.id} title={n.title} time={n.time} tone={n.tone} />
                  ))}
                </Timeline>
              </PopoverContent>
            </Popover>
            {account ?? (
              <Menu>
                <MenuTrigger className="cursor-pointer rounded-full outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                  <Avatar name="Mira Gasket" />
                  <span className="sr-only">, your account</span>
                </MenuTrigger>
                <MenuContent>
                  <MenuGroup>
                    <MenuLabel>mira@example.com</MenuLabel>
                    <MenuItem icon={<IconUser />} onClick={go("#/screens/settings")}>
                      Profile
                    </MenuItem>
                    <MenuItem icon={<IconSettings />} onClick={go("#/screens/settings")}>
                      Settings
                    </MenuItem>
                  </MenuGroup>
                  <MenuSeparator />
                  <MenuItem icon={<IconLogout />} onClick={go("#/screens/sign-in")}>
                    Sign out
                  </MenuItem>
                </MenuContent>
              </Menu>
            )}
          </TopBar>
          <main
            className={
              fill
                ? "flex min-h-0 flex-1 flex-col"
                : "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-(--gap-box) px-4 py-6 sm:px-6"
            }
          >
            {children}
          </main>
        </div>
      </SidebarProvider>
      <CommandPalette open={find} onOpenChange={setFind} groups={groups} />
      <Toaster />
    </TooltipProvider>
  );
}
