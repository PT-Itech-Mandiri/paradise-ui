import * as React from "react";
import { useWindowDimensions, View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconBell,
  IconCalendar,
  IconGitCompare,
  IconMessage2,
  IconSettings,
  IconUser,
} from "@/registry/paradise/lib/icons";
import { Beside } from "@/registry/paradise/lib/layout";
import { useTheme } from "@/registry/paradise/lib/theme";
import { BottomBar, BottomBarItem } from "@/registry/paradise/ui/bottom-bar";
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
import { Text } from "@/registry/paradise/ui/text";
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
type Section = (typeof VIEWS)[number]["value"];
const tone = (line: string): LineTone | undefined =>
  line.includes(" ERROR ")
    ? "error"
    : line.includes(" WARN ")
      ? "warning"
      : line.includes(" OK ")
        ? "success"
        : undefined;

/** `onMode` is where your app changes its own look. Without it the choice only moves. */
export function Workspace({
  onMode,
  onNavigate,
}: {
  onMode?: (mode: "light" | "dark") => void;
  onNavigate?: Navigate;
}) {
  const t = useTheme();
  const phone = useWindowDimensions().width < 768;
  const [view, setView] = React.useState<Section>("plan");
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
    const timer = setTimeout(() => setSave(save === "saving" ? "saved" : "clean"), 900);
    return () => clearTimeout(timer);
  }, [save]);

  const [notices, setNotices] = React.useState(NOTICES);
  const unread = notices.filter((n) => !n.read).length;
  const [talk, setTalk] = React.useState<readonly Said[]>(TALK);

  return (
    <AppShell
      page="workspace"
      crumbs={[{ label: "Home", page: "dashboard" }, { label: "Workspace" }]}
      onNavigate={onNavigate}
      account={
        <UserMenu name="Site lead" email="lead@example.com" status="online">
          <MenuItem icon={<IconUser />} onPress={() => onNavigate?.("settings")}>
            Profile
          </MenuItem>
          <MenuItem icon={<IconSettings />} onPress={() => onNavigate?.("settings")}>
            Settings
          </MenuItem>
          <UserMenuSignOut onPress={() => onNavigate?.("sign-in")} />
        </UserMenu>
      }
      foot={
        <View>
          <SaveBar
            state={save}
            style={save === "clean" ? null : { paddingHorizontal: 12, paddingBottom: 8 }}
            onSave={() => {
              setSaved(tasks);
              setSave("saving");
            }}
            onDiscard={() => {
              setTasks(saved);
              setSave("clean");
            }}
          />
          {phone && (
            <BottomBar label="Sections" fixed={false} safe>
              {VIEWS.map((v) => (
                <BottomBarItem
                  key={v.value}
                  icon={v.icon}
                  active={view === v.value}
                  badge={v.value === "news" ? unread : 0}
                  badgeLabel="unread"
                  onPress={() => setView(v.value)}
                >
                  {v.label}
                </BottomBarItem>
              ))}
            </BottomBar>
          )}
        </View>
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
      {!phone && (
        <SegmentedControl<Section>
          style={{ alignSelf: "flex-start" }}
          label="Section"
          value={view}
          onValueChange={setView}
          options={VIEWS.map((v) => ({ ...v }))}
        />
      )}
      {view === "plan" && (
        <View style={{ gap: t.size.gapBox }}>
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
        </View>
      )}
      {view === "news" && (
        <NotificationList
          style={{ maxWidth: 768 }}
          items={notices}
          onItemsChange={setNotices}
          now={TODAY}
        />
      )}
      {view === "talk" && (
        <Card style={{ maxWidth: 768 }}>
          <CardHeader>
            <CardTitle>Line 12</CardTitle>
            <CardText>Fitter, welder and you</CardText>
          </CardHeader>
          <CardBody style={{ gap: 16 }}>
            <View>
              {talk.map((m) => (
                <ChatBubble key={m.id} name={m.from} time={m.time} mine={m.mine}>
                  <Text
                    role="small"
                    ink={m.mine ? "primaryForeground" : "foreground"}
                    style={{ marginBottom: 6 }}
                  >
                    {m.text}
                  </Text>
                  <View
                    style={{
                      alignSelf: "flex-start",
                      borderRadius: t.radius.control,
                      backgroundColor: t.colors.card,
                      padding: 2,
                    }}
                  >
                    <Reactions
                      label={`Reactions to ${m.from} at ${m.time}`}
                      reactions={m.reactions}
                      onReactionsChange={(reactions) =>
                        setTalk((list) =>
                          list.map((x) => (x.id === m.id ? { ...x, reactions } : x)),
                        )
                      }
                    />
                  </View>
                </ChatBubble>
              ))}
            </View>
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
        <Beside from={900} style={{ alignItems: "flex-start" }}>
          <DiffView label="weld-procedure.yaml" before={BEFORE} after={AFTER} />
          <CodeBlock label="bay-2.log" code={LOG} lineTone={tone} style={{ maxHeight: 384 }} />
        </Beside>
      )}
    </AppShell>
  );
}
