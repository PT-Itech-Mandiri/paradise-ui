import * as React from "react";
import { KeyboardAvoidingView, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pipestack } from "@/registry/paradise/lib/glyphs";
import {
  IconBell,
  IconBox,
  IconChartBar,
  IconFileInvoice,
  IconHome,
  IconMessage2,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTruckDelivery,
  IconUser,
  IconUsers,
} from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { CountBadge } from "@/registry/paradise/ui/badge";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { MenuItem } from "@/registry/paradise/ui/menu";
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
  useSidebar,
} from "@/registry/paradise/ui/sidebar";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { Toaster } from "@/registry/paradise/ui/toast";
import { TopBar, TopBarSpace, TopBarTitle } from "@/registry/paradise/ui/top-bar";
import { UserMenu, UserMenuSignOut } from "@/registry/paradise/ui/user-menu";

/** What the screens ask to open. Hand it to your router. */
export type Navigate = (page: string) => void;

/** Replace these with the pages of your app. */
const PAGES = [
  { id: "dashboard", label: "Home", icon: <IconHome /> },
  { id: "orders", label: "Orders", icon: <IconTruckDelivery />, count: 12 },
  { id: "product", label: "Products", icon: <IconBox /> },
  { id: "quotation", label: "Quotations", icon: <IconFileInvoice /> },
  { id: "inbox", label: "Inbox", icon: <IconMessage2 />, count: 3 },
  { id: "library", label: "Library", icon: <IconPhoto /> },
  { id: "workspace", label: "Workspace", icon: <IconUsers /> },
];
const NEWS = [
  { id: 1, title: "SO-1042 left the warehouse", time: "8 minutes ago", tone: "success" as const },
  {
    id: 2,
    title: "Refinery A asked for a new price",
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

function Name({ logo, name }: { logo: React.ReactNode; name: string }) {
  const { narrow, phone } = useSidebar();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {logo}
      {(!narrow || phone) && <SidebarHeader style={{ flex: 1 }}>{name}</SidebarHeader>}
    </View>
  );
}

export type AppShellProps = {
  page: string;
  crumbs?: readonly { label: string; page?: string }[];
  children: React.ReactNode;
  /** The page is as tall as the screen and its parts scroll. */
  fill?: boolean;
  /** Stays at the foot of the page, such as a bar with places. */
  foot?: React.ReactNode;
  /** Your logo, 32 points high, and the name beside it. */
  logo?: React.ReactNode;
  name?: string;
  /** Your own account button, in place of the one here. */
  account?: React.ReactNode;
  onNavigate?: Navigate;
  /** False when your app has a `Toaster` already. */
  toaster?: boolean;
};

/** The frame of the screens: a sidebar that is a drawer on a phone, a bar with search, news and the account. */
export function AppShell({
  page,
  crumbs = [],
  children,
  fill = false,
  foot,
  logo,
  name = "Pipe trade",
  account,
  onNavigate,
  toaster = true,
}: AppShellProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const phone = useWindowDimensions().width < 768;
  const [find, setFind] = React.useState(false);
  const go = React.useRef(onNavigate);
  go.current = onNavigate;
  const groups = React.useMemo(() => {
    const to = (id: string) => () => go.current?.(id);
    return [
      {
        label: "Pages",
        items: [...PAGES, { id: "settings", label: "Settings", icon: <IconSettings /> }].map(
          (p) => ({ id: p.id, label: p.label, icon: p.icon, run: to(p.id) }),
        ),
      },
      {
        label: "Actions",
        items: [
          {
            id: "new-quote",
            label: "New quotation",
            icon: <IconPlus />,
            words: "offer price",
            run: to("quotation"),
          },
          {
            id: "report",
            label: "Sales of this month",
            icon: <IconChartBar />,
            words: "report chart",
            run: to("dashboard"),
          },
        ],
      },
    ];
  }, []);
  const mark = logo ?? <Glyph icon={pipestack} filled size={28} color={t.colors.primary} />;
  const title = crumbs.at(-1)?.label ?? "";
  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <SidebarProvider>
        <Sidebar style={phone ? undefined : { paddingTop: insets.top }}>
          <Name logo={mark} name={name} />
          <SidebarGroup>
            {PAGES.map((p) => (
              <SidebarItem
                key={p.id}
                icon={p.icon}
                active={p.id === page}
                badge={p.count ? <CountBadge count={p.count} label="open" /> : undefined}
                onPress={() => onNavigate?.(p.id)}
              >
                {p.label}
              </SidebarItem>
            ))}
          </SidebarGroup>
          <SidebarFooter>
            <SidebarItem
              icon={<IconSettings />}
              active={page === "settings"}
              onPress={() => onNavigate?.("settings")}
            >
              Settings
            </SidebarItem>
          </SidebarFooter>
        </Sidebar>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, minWidth: 0 }}>
          <TopBar style={{ gap: 4 }}>
            <SidebarTrigger style={{ alignSelf: "center" }} />
            {phone ? (
              <TopBarTitle>{title}</TopBarTitle>
            ) : (
              <>
                <Breadcrumb
                  items={crumbs.map((c) => ({
                    label: c.label,
                    onPress: c.page ? () => onNavigate?.(c.page!) : undefined,
                  }))}
                />
                <TopBarSpace />
              </>
            )}
            <IconButton label="Search" onPress={() => setFind(true)}>
              <IconSearch />
            </IconButton>
            <Popover>
              <PopoverTrigger render={<IconButton label="News, 3 unread" />}>
                <IconBell />
              </PopoverTrigger>
              <PopoverContent align="end" style={{ width: 320 }}>
                <PopoverTitle>News</PopoverTitle>
                <Timeline style={{ marginTop: 12 }}>
                  {NEWS.map((n) => (
                    <TimelineItem key={n.id} title={n.title} time={n.time} tone={n.tone} />
                  ))}
                </Timeline>
              </PopoverContent>
            </Popover>
            {account ?? (
              <UserMenu name="Store lead" email="lead@example.com">
                <MenuItem icon={<IconUser />} onPress={() => onNavigate?.("settings")}>
                  Profile
                </MenuItem>
                <MenuItem icon={<IconSettings />} onPress={() => onNavigate?.("settings")}>
                  Settings
                </MenuItem>
                <UserMenuSignOut onPress={() => onNavigate?.("sign-in")} />
              </UserMenu>
            )}
          </TopBar>
          {fill ? (
            <View style={{ flex: 1, minHeight: 0, paddingBottom: foot ? 0 : insets.bottom }}>
              {children}
            </View>
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={{
                width: "100%",
                maxWidth: 1280,
                alignSelf: "center",
                gap: t.size.gapBox,
                padding: phone ? 16 : 24,
                paddingBottom: (foot ? 0 : insets.bottom) + 40,
              }}
            >
              {children}
            </ScrollView>
          )}
          {foot}
        </KeyboardAvoidingView>
      </SidebarProvider>
      <CommandPalette open={find} onOpenChange={setFind} groups={groups} />
      {toaster && <Toaster />}
    </View>
  );
}
