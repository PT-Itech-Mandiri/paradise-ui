"use client";
import {
  IconBell,
  IconCalendar,
  IconGitCompare,
  IconMessage2,
  IconSettings,
  IconUser,
} from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { BottomBar, BottomBarItem, BottomBarSpace } from "@/registry/paradise/ui/bottom-bar";
import { Card, CardBody, CardHeader, CardText, CardTitle } from "@/registry/paradise/ui/card";
import { ChatBubble } from "@/registry/paradise/ui/chat-bubble";
import { ChatComposer } from "@/registry/paradise/ui/chat-composer";
import { CodeBlock, type LineTone } from "@/registry/paradise/ui/code-block";
import { DiffView } from "@/registry/paradise/ui/diff-view";
import { Gantt } from "@/registry/paradise/ui/gantt";
import { MenuItem } from "@/registry/paradise/ui/menu";
import { MonthCalendar } from "@/registry/paradise/ui/month-calendar";
import { NotificationList } from "@/registry/paradise/ui/notification-list";
import { Reactions } from "@/registry/paradise/ui/reactions";
import { SaveBar, type SaveState } from "@/registry/paradise/ui/save-bar";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { type Theme, ThemeSwitcher, useResolvedTheme } from "@/registry/paradise/ui/theme-switcher";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { UserMenu, UserMenuSignOut } from "@/registry/paradise/ui/user-menu";
import { AFTER, BEFORE, EVENTS, LOG, NOTICES, type Said, TALK, TASKS, TODAY } from "./data";

const VIEWS = [
  { value: "plan", label: "Plan", icon: <IconCalendar /> },
  { value: "news", label: "Notices", icon: <IconBell /> },
  { value: "talk", label: "Chat", icon: <IconMessage2 /> },
  { value: "review", label: "Review", icon: <IconGitCompare /> },
] as const;
type View = (typeof VIEWS)[number]["value"];
const tone = (line: string): LineTone | undefined =>
  line.includes(" ERROR ")
    ? "error"
    : line.includes(" WARN ")
      ? "warning"
      : line.includes(" OK ")
        ? "success"
        : undefined;

/** `onMode` is where your app changes its own look. Without it the choice only moves. */
export function Workspace({ onMode }: { onMode?: (mode: "light" | "dark") => void }) {
  const [view, setView] = React.useState<View>("plan");
  const [theme, setTheme] = React.useState<Theme>("system");
  const resolved = useResolvedTheme(theme);
  const chosen = React.useRef(false);
  React.useEffect(() => {
    if (chosen.current) onMode?.(resolved);
  }, [resolved, onMode]);

  const [tasks, setTasks] = React.useState(TASKS);
  const [saved, setSaved] = React.useState(TASKS);
  const [save, setSave] = React.useState<SaveState>("clean");
  React.useEffect(() => {
    if (save !== "saving" && save !== "saved") return;
    const t = setTimeout(() => {
      setSave(save === "saving" ? "saved" : "clean");
    }, 900);
    return () => clearTimeout(t);
  }, [save]);

  const [notices, setNotices] = React.useState(NOTICES);
  const unread = notices.filter((n) => !n.read).length;
  const [talk, setTalk] = React.useState<readonly Said[]>(TALK);

  return (
    <AppShell
      page="workspace"
      crumbs={[{ label: "Home", href: "#/screens/dashboard" }, { label: "Workspace" }]}
      account={
        <UserMenu name="Site lead" email="lead@example.com" status="online">
          <MenuItem icon={<IconUser />} onClick={() => (location.hash = "/screens/settings")}>
            Profile
          </MenuItem>
          <MenuItem icon={<IconSettings />} onClick={() => (location.hash = "/screens/settings")}>
            Settings
          </MenuItem>
          <UserMenuSignOut onClick={() => (location.hash = "/screens/sign-in")} />
        </UserMenu>
      }
    >
      <PageHeader title="Workspace" note="The week of the piping team">
        <ThemeSwitcher
          iconOnly
          size="sm"
          value={theme}
          onValueChange={(next) => {
            chosen.current = true;
            setTheme(next);
          }}
        />
      </PageHeader>
      <SegmentedControl<View>
        className="self-start max-md:hidden"
        label="Section"
        value={view}
        onValueChange={setView}
        options={VIEWS.map((v) => ({ ...v }))}
      />

      {view === "plan" && (
        <div className="flex min-w-0 flex-col gap-(--gap-box)">
          <Card>
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
              <CardText>Drag a bar, or use the arrow keys</CardText>
            </CardHeader>
            <CardBody>
              <Gantt
                label="Schedule of line 12"
                tasks={tasks}
                today={TODAY}
                onTasksChange={(next) => {
                  setTasks(next);
                  setSave("unsaved");
                }}
              />
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Calendar</CardTitle>
            </CardHeader>
            <CardBody>
              <MonthCalendar
                events={EVENTS}
                today={TODAY}
                onEventSelect={(e) => toast.add({ title: e.title })}
              />
            </CardBody>
          </Card>
        </div>
      )}

      {view === "news" && (
        <NotificationList
          className="max-w-3xl"
          items={notices}
          onItemsChange={setNotices}
          now={TODAY}
        />
      )}

      {view === "talk" && (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>Line 12</CardTitle>
            <CardText>Fitter, welder and you</CardText>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="flex flex-col">
              {talk.map((m) => (
                <ChatBubble key={m.id} name={m.from} time={m.time} mine={m.mine}>
                  {m.text}
                  <Reactions
                    className="mt-1.5 w-fit rounded-(--r-control) bg-card p-0.5 text-foreground"
                    label={`Reactions to ${m.from} at ${m.time}`}
                    reactions={m.reactions}
                    onReactionsChange={(reactions) =>
                      setTalk((list) => list.map((x) => (x.id === m.id ? { ...x, reactions } : x)))
                    }
                  />
                </ChatBubble>
              ))}
            </div>
            <ChatComposer
              onSend={({ text, files }) =>
                setTalk((list) => [
                  ...list,
                  {
                    id: String(list.length + 1),
                    from: "You",
                    mine: true,
                    time: "Now",
                    text: text || files.map((f) => f.name).join(", "),
                    reactions: [],
                  },
                ])
              }
            />
          </CardBody>
        </Card>
      )}

      {view === "review" && (
        <div className="grid items-start gap-(--gap-box) xl:grid-cols-2">
          <DiffView label="weld-procedure.yaml" before={BEFORE} after={AFTER} />
          <CodeBlock label="bay-2.log" code={LOG} lineTone={tone} className="max-h-96" />
        </div>
      )}

      <SaveBar
        className="max-md:bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"
        state={save}
        onSave={() => {
          setSaved(tasks);
          setSave("saving");
        }}
        onDiscard={() => {
          setTasks(saved);
          setSave("clean");
        }}
      />
      <div className="md:hidden">
        <BottomBarSpace />
        <BottomBar label="Sections" className="md:hidden">
          {VIEWS.map((v) => (
            <BottomBarItem
              key={v.value}
              icon={v.icon}
              active={view === v.value}
              badge={v.value === "news" ? unread : 0}
              badgeLabel="unread"
              render={<button type="button" />}
              onClick={() => setView(v.value)}
            >
              {v.label}
            </BottomBarItem>
          ))}
        </BottomBar>
      </div>
    </AppShell>
  );
}
