import {
  IconBrandCss3,
  IconBrandRust,
  IconBriefcase,
  IconColorSwatch,
  IconComponents,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconHandClick,
  IconHtml,
  IconLayoutDashboard,
  IconLayoutGrid,
  IconLicense,
  IconLoader,
  IconPalette,
  IconPlayCard,
  IconRocket,
  IconRuler2,
  IconSearch,
  IconTypography,
  IconWaveSine,
} from "@tabler/icons-react";
import * as React from "react";
import { GROUPS, type GroupId, ITEMS } from "@/docs/items";
import { HTML_PARTS, HTML_SCREENS } from "@/html/items";
import { PARTS as NATIVE } from "@/native/docs/items";
import { Turn } from "@/registry/paradise/lib/motion";
import { FeelProvider } from "@/registry/paradise/lib/click-sound";
import { Button } from "@/registry/paradise/ui/button";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Kbd } from "@/registry/paradise/ui/kbd";
import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/paradise/ui/sidebar";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Toaster } from "@/registry/paradise/ui/toast";
import { TopBar, TopBarSpace } from "@/registry/paradise/ui/top-bar";
import { TooltipProvider } from "@/registry/paradise/ui/tooltip";
import { ToolProvider } from "./code";
import { Look, LookBar } from "./look";
import { mark } from "./mark";
import { SCREENS } from "./screens";

const Home = React.lazy(() => import("./pages/home"));
const Start = React.lazy(() => import("./pages/start"));
const Colours = React.lazy(() => import("./pages/colours"));
const Type = React.lazy(() => import("./pages/type"));
const Loading = React.lazy(() => import("./pages/loading"));
const Motion = React.lazy(() => import("./pages/motion"));
const Sizes = React.lazy(() => import("./pages/sizes"));
const System = React.lazy(() => import("./pages/system"));
const LoadingDemo = React.lazy(() => import("./pages/loading-demo"));
const Licence = React.lazy(() => import("./pages/licence"));
const Gpui = React.lazy(() => import("./pages/gpui"));
const Themes = React.lazy(() => import("./pages/themes"));
const Native = React.lazy(() => import("./pages/native"));
const Board = React.lazy(() => import("./pages/board"));
const Feel = React.lazy(() => import("./pages/feel"));
const Plain = React.lazy(() => import("./pages/html"));
const Showpieces = React.lazy(() => import("./pages/showpieces"));
const Products = React.lazy(() => import("./pages/products"));
const Worst = React.lazy(() => import("./pages/worst"));
const View = React.lazy(() => import("./pages/view"));
const ComponentPage = React.lazy(() => import("./pages/component"));

function usePath() {
  const [hash, setHash] = React.useState(() => location.hash);
  // The page that is there stays until the next one is loaded, so no grey block flashes between them.
  React.useEffect(() => {
    const go = () => React.startTransition(() => setHash(location.hash));
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);
  return hash.replace(/^#\//, "").split("/");
}
const PARTS = (Object.keys(GROUPS) as GroupId[])
  .filter((g) => !["start", "blocks", "code"].includes(g))
  .map((g) => ({
    id: g,
    label: GROUPS[g],
    items: Object.entries(ITEMS)
      .filter(([, i]) => i.group === g)
      .sort(([, a], [, b]) => a.title.localeCompare(b.title)),
  }));
const PAGES = [
  { path: "home", label: "What it is", icon: <IconPalette /> },
  { path: "start", label: "How to start", icon: <IconRocket /> },
  { path: "themes", label: "Styles and colours", icon: <IconBrandCss3 /> },
  { path: "products", label: "Product presets", icon: <IconBriefcase /> },
  { path: "feel", label: "Controls you feel", icon: <IconHandClick /> },
  { path: "html", label: "HTML, PHP and Laravel", icon: <IconHtml /> },
  { path: "gpui", label: "GPUI", icon: <IconBrandRust /> },
  { path: "showpieces", label: "Showpieces", icon: <IconPlayCard /> },
  { path: "native", label: "Expo and React Native", icon: <IconDeviceMobile /> },
  { path: "board", label: "All components", icon: <IconLayoutGrid /> },
  { path: "licence", label: "Licence", icon: <IconLicense /> },
];

const FOUNDATIONS = [
  { path: "system", label: "Design system", icon: <IconComponents /> },
  { path: "colours", label: "Colours", icon: <IconColorSwatch /> },
  { path: "type", label: "Type", icon: <IconTypography /> },
  { path: "sizes", label: "Sizes", icon: <IconRuler2 /> },
  { path: "motion", label: "Motion", icon: <IconWaveSine /> },
  { path: "loading", label: "Loading", icon: <IconLoader /> },
];

export function App() {
  const [area = "", id = "", hold = ""] = usePath();
  // A screen alone, as an app would show it. The page `view` puts it in a frame.
  const Screen = area === "screens" ? SCREENS[id]?.Screen : undefined;
  if (Screen)
    return (
      <Look>
        <Screen key={id} />
      </Look>
    );
  // A loading screen over a page, for the frame on the page "Loading". `/hold` keeps it there.
  if (area === "starts")
    return (
      <Look>
        <React.Suspense>
          <LoadingDemo id={id} hold={hold === "hold"} />
        </React.Suspense>
      </Look>
    );
  return (
    <Look>
      <FeelProvider everywhere>
        <TooltipProvider>
          <ToolProvider>
            <Shell area={area || "home"} id={id} />
            <Toaster />
          </ToolProvider>
        </TooltipProvider>
      </FeelProvider>
    </Look>
  );
}
function Shell({ area, id }: { area: string; id: string }) {
  const [find, setFind] = React.useState(false);
  const groups = React.useMemo(() => {
    const go = (path: string) => () => {
      location.hash = `/${path}`;
    };
    return [
      {
        label: "Pages",
        items: [...PAGES, ...FOUNDATIONS].map((p) => ({
          id: p.path,
          label: p.label,
          icon: p.icon,
          run: go(p.path),
        })),
      },
      {
        label: "Screens",
        items: Object.entries(SCREENS).map(([s, { label }]) => ({
          id: `s-${s}`,
          label,
          icon: <IconLayoutDashboard />,
          run: go(`view/${s}`),
        })),
      },
      ...PARTS.map((g) => ({
        label: g.label,
        items: g.items.map(([c, i]) => ({
          id: c,
          label: i.title,
          words: c,
          run: go(`components/${c}`),
        })),
      })),
      {
        label: "Without React",
        items: Object.entries({ ...HTML_SCREENS, ...HTML_PARTS }).map(([c, i]) => ({
          id: `h-${c}`,
          label: i.title,
          words: `${c} html css php blade laravel`,
          run: go(`html/${c}`),
        })),
      },
      {
        label: "For React Native",
        items: Object.entries(NATIVE).map(([c, i]) => ({
          id: `n-${c}`,
          label: i.title,
          words: `${c} native phone`,
          run: go(`native/${c}`),
        })),
      },
    ];
  }, []);
  React.useEffect(() => {
    scrollTo(0, 0);
    const title =
      area === "components"
        ? ITEMS[id]?.title
        : area === "view"
          ? SCREENS[id]?.label
          : area === "native" && NATIVE[id]
            ? `${NATIVE[id].title} for React Native`
            : area === "html" && (HTML_PARTS[id] ?? HTML_SCREENS[id])
              ? `${(HTML_PARTS[id] ?? HTML_SCREENS[id])?.title} without React`
              : [...PAGES, ...FOUNDATIONS].find((p) => p.path === area)?.label;
    document.title = title ? `${title} · Paradise UI` : "Paradise UI";
  }, [area, id]);
  const page =
    area === "components" && ITEMS[id] ? (
      <ComponentPage key={id} id={id} />
    ) : area === "view" && (SCREENS[id] || id === "phones") ? (
      <View key={id} id={id} />
    ) : area === "start" ? (
      <Start />
    ) : area === "colours" ? (
      <Colours />
    ) : area === "type" ? (
      <Type />
    ) : area === "system" ? (
      <System />
    ) : area === "sizes" ? (
      <Sizes />
    ) : area === "motion" ? (
      <Motion />
    ) : area === "loading" ? (
      <Loading />
    ) : area === "licence" ? (
      <Licence />
    ) : area === "themes" ? (
      <Themes />
    ) : area === "products" ? (
      <Products />
    ) : area === "gpui" ? (
      <Gpui />
    ) : area === "native" ? (
      <Native id={id} />
    ) : area === "html" ? (
      <Plain id={id} />
    ) : area === "feel" ? (
      <Feel />
    ) : area === "showpieces" ? (
      <Showpieces />
    ) : area === "board" ? (
      <Board />
    ) : area === "worst" ? (
      <Worst />
    ) : (
      <Home />
    );
  return (
    <SidebarProvider>
      <Sidebar label="Paradise UI">
        <SidebarHeader>
          <Glyph icon={mark} filled className="size-7" />
          <span className="text-base font-extrabold group-data-narrow/sidebar:hidden">
            Paradise UI
          </span>
        </SidebarHeader>
        <SidebarGroup>
          {PAGES.map((p) => (
            <SidebarItem key={p.path} href={`#/${p.path}`} icon={p.icon} active={area === p.path}>
              {p.label}
            </SidebarItem>
          ))}
        </SidebarGroup>
        <SidebarGroup label="Foundations">
          {FOUNDATIONS.map((p) => (
            <SidebarItem key={p.path} href={`#/${p.path}`} icon={p.icon} active={area === p.path}>
              {p.label}
            </SidebarItem>
          ))}
        </SidebarGroup>
        <SidebarGroup label="Screens">
          {Object.entries(SCREENS).map(([s, { label }]) => (
            <SidebarItem
              key={s}
              href={`#/view/${s}`}
              icon={<IconDeviceDesktop />}
              active={area === "view" && id === s}
            >
              {label}
            </SidebarItem>
          ))}
          <SidebarItem href="#/view/phones" icon={<IconDeviceMobile />} active={id === "phones"}>
            On a phone
          </SidebarItem>
        </SidebarGroup>
        {PARTS.map((g) => (
          <SidebarGroup key={g.id} label={g.label} className="group-data-narrow/sidebar:hidden">
            {g.items.map(([c, i]) => (
              <SidebarItem
                key={c}
                href={`#/components/${c}`}
                icon={null}
                active={area === "components" && id === c}
              >
                {i.title}
              </SidebarItem>
            ))}
          </SidebarGroup>
        ))}
      </Sidebar>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar className="h-auto min-h-15 flex-wrap py-2">
          <SidebarTrigger />
          <Button
            variant="outline"
            size="sm"
            className="w-44 justify-start font-normal text-muted-foreground max-xl:hidden"
            onClick={() => setFind(true)}
          >
            <IconSearch />
            Search
            <Kbd className="ml-auto">Ctrl K</Kbd>
          </Button>
          <IconButton
            label="Search"
            size="icon-sm"
            className="xl:hidden"
            onClick={() => setFind(true)}
          >
            <IconSearch />
          </IconButton>
          <TopBarSpace />
          <LookBar />
        </TopBar>
        <main className="flex min-w-0 flex-1 flex-col px-4 py-6 sm:px-8 sm:py-9">
          <React.Suspense fallback={<Skeleton data-page-loading="" className="h-10 w-64" />}>
            <Turn as="div" way="fade" on={`${area}/${id}`} className="flex min-w-0 flex-1 flex-col">
              {page}
            </Turn>
          </React.Suspense>
        </main>
      </div>
      <CommandPalette
        open={find}
        onOpenChange={setFind}
        groups={groups}
        placeholder="Search components and screens"
      />
    </SidebarProvider>
  );
}
