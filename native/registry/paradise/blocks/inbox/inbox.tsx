import * as React from "react";
import { Platform, ScrollView, Text as Plain, View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconArrowLeft,
  IconMoodSmile,
  IconPaperclip,
  IconPhone,
  IconSearch,
  IconSend,
  IconUserPlus,
} from "@/registry/paradise/lib/icons";
import { useWidth } from "@/registry/paradise/lib/layout";
import { Press } from "@/registry/paradise/lib/press";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { CountBadge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { ChatBubble, ChatTyping } from "@/registry/paradise/ui/chat-bubble";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Separator } from "@/registry/paradise/ui/separator";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Spinner } from "@/registry/paradise/ui/spinner";
import { Text } from "@/registry/paradise/ui/text";
import { Textarea } from "@/registry/paradise/ui/textarea";
import { Tooltip } from "@/registry/paradise/ui/tooltip";
import { FIRST, type Message, TALKS } from "./data";

const FACES = ["👍", "🙏", "✅", "🚚", "📦", "🎉", "👀", "🔧"];
type Talk = (typeof TALKS)[number];

function Person({ talk, on, onPress }: { talk: Talk; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const words = letters(t, { size: t.size.fsControl });
  return (
    <Press
      accessibilityRole="button"
      aria-selected={on}
      shifts={false}
      onPress={onPress}
      look={{ backgroundColor: t.colors.accent }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: t.radius.control,
        backgroundColor: on ? t.colors.accent : "transparent",
      }}
    >
      <Avatar name={talk.name} status={talk.here ? "online" : undefined} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "baseline" }}>
          <Plain numberOfLines={1} style={[words, { flex: 1, fontWeight: "600" }]}>
            {talk.name}
          </Plain>
          <Text role="caption" ink="mutedForeground">
            {talk.time}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Plain
            numberOfLines={1}
            style={[
              words,
              { flex: 1, color: t.colors[talk.unread ? "foreground" : "mutedForeground"] },
            ]}
          >
            {talk.last}
          </Plain>
          {talk.unread > 0 && <CountBadge count={talk.unread} label="unread" />}
        </View>
      </View>
    </Press>
  );
}

export function Inbox({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const [width, onLayout] = useWidth();
  const wide = width >= 640;
  const [which, setWhich] = React.useState<"all" | "unread">("all");
  const [find, setFind] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState<Record<string, Message[]>>(FIRST);
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [typing, setTyping] = React.useState(true);
  const end = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);
  // On a wide screen the first one is open, on a phone the list comes first.
  const now = open ?? "refinery";
  const talk = TALKS.find((one) => one.id === now);
  const list = TALKS.filter(
    (one) =>
      (which === "all" || one.unread > 0) && one.name.toLowerCase().includes(find.toLowerCase()),
  );
  const messages = said[now] ?? [];
  const send = () => {
    const body = text.trim();
    if (!body) return;
    setSaid((s) => ({
      ...s,
      [now]: [
        ...(s[now] ?? []),
        { id: Date.now(), mine: true, time: "Now", text: body, state: "sent" },
      ],
    }));
    setText("");
    setTyping(false);
  };
  const line = { borderColor: t.colors.border } as const;
  return (
    <AppShell
      page="inbox"
      fill
      crumbs={[{ label: "Home", page: "dashboard" }, { label: "Inbox" }]}
      onNavigate={onNavigate}
    >
      <View onLayout={onLayout} style={{ flex: 1, flexDirection: "row" }}>
        {(wide || !open) && (
          <View
            accessibilityLabel="Conversations"
            style={[
              { minHeight: 0 },
              wide ? { width: 300, borderEndWidth: 1, ...line } : { flex: 1 },
            ]}
          >
            <View style={{ gap: 10, padding: 16 }}>
              <Text role="heading">Inbox</Text>
              <InputGroup>
                <InputGroupAddon>
                  <IconSearch />
                </InputGroupAddon>
                <InputGroupInput
                  inputMode="search"
                  accessibilityLabel="Search people"
                  placeholder="Search people"
                  value={find}
                  onChangeText={setFind}
                />
              </InputGroup>
              <SegmentedControl
                size="sm"
                label="Which conversations"
                value={which}
                onValueChange={setWhich}
                options={[
                  { value: "all", label: "All" },
                  { value: "unread", label: "Unread" },
                ]}
              />
            </View>
            <ScrollView
              accessibilityLabel="People"
              contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}
            >
              {loading
                ? [0, 1, 2, 3].map((i) => (
                    <View key={i} style={{ flexDirection: "row", gap: 12, padding: 10 }}>
                      <Skeleton style={{ width: 36, height: 36, borderRadius: 18 }} />
                      <View style={{ flex: 1, gap: 6 }}>
                        <Skeleton style={{ height: 14, width: "66%" }} />
                        <Skeleton style={{ height: 12 }} />
                      </View>
                    </View>
                  ))
                : list.map((one) => (
                    <Person
                      key={one.id}
                      talk={one}
                      on={wide && one.id === now}
                      onPress={() => setOpen(one.id)}
                    />
                  ))}
              {!loading && list.length === 0 && (
                <Empty title="Nobody here" picture={<Drawing of="joint" size={96} />} />
              )}
            </ScrollView>
          </View>
        )}
        {(wide || open) && (
          <View
            accessibilityLabel={`Conversation with ${talk?.name}`}
            style={{ flex: 1, minWidth: 0, backgroundColor: t.colors.card }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderBottomWidth: 1,
                ...line,
              }}
            >
              {!wide && (
                <IconButton label="Back to the list" onPress={() => setOpen(null)}>
                  <IconArrowLeft />
                </IconButton>
              )}
              <Avatar name={talk?.name ?? "?"} status={talk?.here ? "online" : undefined} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text role="label" numberOfLines={1}>
                  {talk?.name}
                </Text>
                <Text role="small" ink="mutedForeground" numberOfLines={1}>
                  {talk?.about}
                </Text>
              </View>
              <Tooltip label="Call">
                <IconButton label="Call">
                  <IconPhone />
                </IconButton>
              </Tooltip>
              <Tooltip label="Add someone">
                <IconButton label="Add someone">
                  <IconUserPlus />
                </IconButton>
              </Tooltip>
            </View>
            <ScrollView
              ref={end}
              accessibilityLabel="Messages"
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => end.current?.scrollToEnd({ animated: false })}
              contentContainerStyle={{
                padding: 16,
                width: "100%",
                maxWidth: 768,
                alignSelf: "center",
              }}
            >
              {loading ? (
                <Spinner size={24} style={{ alignSelf: "center", marginVertical: 40 }} />
              ) : messages.length ? (
                <>
                  <Separator label="Today" />
                  {messages.map((m, i) => (
                    <ChatBubble
                      key={m.id}
                      mine={m.mine}
                      first={messages[i - 1]?.mine !== m.mine}
                      name={m.mine ? "You" : (talk?.name ?? "")}
                      time={m.time}
                      state={m.state}
                    >
                      {m.text}
                      {m.file ? (
                        <FileItem
                          name={m.file}
                          size={318_000}
                          style={{ marginTop: 6, width: 240 }}
                        />
                      ) : null}
                    </ChatBubble>
                  ))}
                  {typing && now === "refinery" && <ChatTyping name="Refinery A" />}
                </>
              ) : (
                <Empty title="Say hello" picture={<Drawing of="joint" size={96} />}>
                  You have not written to {talk?.name} yet.
                </Empty>
              )}
            </ScrollView>
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                gap: 8,
                padding: 12,
                borderTopWidth: 1,
                ...line,
              }}
            >
              <IconButton label="Add a file">
                <IconPaperclip />
              </IconButton>
              {wide && (
                <Popover>
                  <PopoverTrigger render={<IconButton label="Faces" />}>
                    <IconMoodSmile />
                  </PopoverTrigger>
                  <PopoverContent side="top" style={{ width: 216 }}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
                      {FACES.map((f) => (
                        <PopoverClose
                          key={f}
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              accessibilityLabel={`Add ${f}`}
                              onPress={() => setText((now) => now + f)}
                            />
                          }
                        >
                          {f}
                        </PopoverClose>
                      ))}
                    </View>
                  </PopoverContent>
                </Popover>
              )}
              <View style={{ flex: 1, minWidth: 0 }}>
                <Textarea
                  accessibilityLabel="Your message"
                  placeholder="Write a message"
                  value={text}
                  onChangeText={setText}
                  onKeyPress={(e) => {
                    // In a browser Enter sends. On a phone Return starts a line and the button sends.
                    const key = e.nativeEvent as unknown as {
                      key: string;
                      shiftKey?: boolean;
                      isComposing?: boolean;
                    };
                    if (Platform.OS !== "web" || key.key !== "Enter") return;
                    if (key.shiftKey || key.isComposing) return;
                    e.preventDefault();
                    send();
                  }}
                  style={{ minHeight: t.size.hMd, maxHeight: 144 }}
                  textStyle={{ minHeight: 0 }}
                />
              </View>
              <IconButton label="Send" variant="default" onPress={send} disabled={!text.trim()}>
                <IconSend />
              </IconButton>
            </View>
          </View>
        )}
      </View>
    </AppShell>
  );
}
