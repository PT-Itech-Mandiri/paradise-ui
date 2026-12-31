"use client";
import {
  IconArrowLeft,
  IconMoodSmile,
  IconPaperclip,
  IconPhone,
  IconSearch,
  IconSend,
  IconUserPlus,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { Glide, Turn, useOrder } from "@/registry/paradise/lib/motion";
import { coffee } from "@/registry/paradise/lib/pipo-poses";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { CountBadge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { ChatBubble, ChatTyping } from "@/registry/paradise/ui/chat-bubble";
import { Empty } from "@/registry/paradise/ui/empty";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";
import { Pipo } from "@/registry/paradise/ui/pipo";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";
import { ScrollArea } from "@/registry/paradise/ui/scroll-area";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Separator } from "@/registry/paradise/ui/separator";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Spinner } from "@/registry/paradise/ui/spinner";
import { Textarea } from "@/registry/paradise/ui/textarea";
import { Tooltip } from "@/registry/paradise/ui/tooltip";
import { FIRST, type Message, TALKS } from "./data";

const FACES = ["👍", "🙏", "✅", "🚚", "📦", "🎉", "👀", "🔧"];
export function Inbox() {
  const [which, setWhich] = React.useState<"all" | "unread">("all");
  const [find, setFind] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState<Record<string, Message[]>>(FIRST);
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [typing, setTyping] = React.useState(true);
  const end = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);
  // On a wide screen the first one is open, on a phone the list comes first.
  const now = open ?? "acme";
  const talk = TALKS.find((t) => t.id === now);
  const list = TALKS.filter(
    (t) => (which === "all" || t.unread > 0) && t.name.toLowerCase().includes(find.toLowerCase()),
  );
  const messages = said[now] ?? [];
  React.useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [now, messages.length, loading]);
  const thread = useOrder<HTMLDivElement>(messages);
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
  return (
    <AppShell
      page="inbox"
      fill
      crumbs={[{ label: "Home", href: "#/screens/dashboard" }, { label: "Inbox" }]}
    >
      <div className="flex min-h-0 flex-1">
        <section
          aria-label="Conversations"
          className={cn(
            "flex w-full shrink-0 flex-col border-r border-border transition-[opacity,translate] duration-(--m-pop) ease-(--ease-glide) max-md:starting:-translate-x-(--m-slide) max-md:starting:opacity-0 md:w-80",
            open && "max-md:hidden",
          )}
        >
          <div className="flex flex-col gap-2.5 p-4">
            <h1 className="text-xl font-heading font-(weight:--w-title) tracking-(--track-title)">
              Inbox
            </h1>
            <InputGroup>
              <InputGroupAddon>
                <IconSearch />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search people"
                placeholder="Search people"
                value={find}
                onValueChange={setFind}
              />
            </InputGroup>
            <SegmentedControl
              className="w-full"
              size="sm"
              label="Which conversations"
              value={which}
              onValueChange={setWhich}
              options={[
                { value: "all", label: "All" },
                { value: "unread", label: "Unread" },
              ]}
            />
          </div>
          <ScrollArea className="flex-1 px-2 pb-2" label="Conversations">
            <Turn
              as="div"
              way="fade"
              on={loading}
              className="relative isolate md:data-glides:[&_[aria-current]]:bg-transparent"
            >
              <Glide
                to="[aria-current]"
                className="rounded-(--r-control) bg-accent max-md:hidden"
              />
              {loading
                ? [0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 px-2 py-3">
                      <Skeleton className="size-9 rounded-full" />
                      <div className="flex flex-1 flex-col gap-1.5">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3" />
                      </div>
                    </div>
                  ))
                : list.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-current={t.id === now || undefined}
                      onClick={() => setOpen(t.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-(--r-control) px-2 py-2.5 text-left text-(length:--fs-control) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                        t.id === now && "md:bg-accent",
                      )}
                    >
                      <Avatar name={t.name} status={t.here ? "online" : undefined} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-semibold">{t.name}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {t.time}
                          </span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "truncate",
                              t.unread ? "font-medium" : "text-muted-foreground",
                            )}
                          >
                            {t.last}
                          </span>
                          {t.unread > 0 && <CountBadge count={t.unread} label="unread" />}
                        </span>
                      </span>
                    </button>
                  ))}
              {!loading && list.length === 0 && (
                <Empty title="Nobody here" picture={<Pipo pose={coffee} className="h-28" />} />
              )}
            </Turn>
          </ScrollArea>
        </section>
        <section
          aria-label={`Conversation with ${talk?.name}`}
          className={cn(
            "flex min-w-0 flex-1 flex-col bg-card transition-[opacity,translate] duration-(--m-pop) ease-(--ease-glide) max-md:starting:translate-x-(--m-slide) max-md:starting:opacity-0",
            !open && "max-md:hidden",
          )}
        >
          <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
            <IconButton
              label="Back to the list"
              className="-ml-2 md:hidden"
              onClick={() => setOpen(null)}
            >
              <IconArrowLeft />
            </IconButton>
            <Avatar name={talk?.name ?? "?"} status={talk?.here ? "online" : undefined} />
            <div className="min-w-0 flex-1 text-(length:--fs-control) leading-tight">
              <h2 className="truncate font-semibold">{talk?.name}</h2>
              <p className="truncate text-(length:--fs-small) text-muted-foreground">
                {talk?.about}
              </p>
            </div>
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
          </div>
          <ScrollArea className="flex-1 px-4" label="Messages">
            <div ref={thread} className="mx-auto flex max-w-3xl flex-col py-4">
              {loading ? (
                <Spinner className="mx-auto my-10 size-6 text-muted-foreground" />
              ) : messages.length ? (
                <>
                  <Separator label="Today" className="mb-1" />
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
                      {m.file && (
                        <FileItem
                          name={m.file}
                          size={318_000}
                          href="#/screens/inbox"
                          className="my-1 min-w-60 text-card-foreground"
                        />
                      )}
                    </ChatBubble>
                  ))}
                  {typing && now === "acme" && <ChatTyping name="Acme Refinery" />}
                </>
              ) : (
                <Empty title="Say hello" picture={<Pipo pose={coffee} className="h-28" />}>
                  You have not written to {talk?.name} yet.
                </Empty>
              )}
              <div ref={end} />
            </div>
          </ScrollArea>
          <form
            className="flex items-end gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <IconButton label="Add a file">
              <IconPaperclip />
            </IconButton>
            <Popover>
              <PopoverTrigger render={<IconButton label="Faces" className="max-sm:hidden" />}>
                <IconMoodSmile />
              </PopoverTrigger>
              <PopoverContent side="top" className="grid w-auto grid-cols-4 gap-1 p-2">
                {FACES.map((f) => (
                  <PopoverClose
                    key={f}
                    render={<Button variant="ghost" size="icon" />}
                    aria-label={`Add ${f}`}
                    className="text-xl"
                    onClick={() => setText((t) => t + f)}
                  >
                    {f}
                  </PopoverClose>
                ))}
              </PopoverContent>
            </Popover>
            <Textarea
              aria-label="Your message"
              placeholder="Write a message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                send();
              }}
              className="max-h-36 min-h-(--h-md) resize-none py-[calc((var(--h-md)-1.5em)/2-1px)]"
            />
            <IconButton label="Send" variant="default" type="submit" disabled={!text.trim()}>
              <IconSend />
            </IconButton>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
