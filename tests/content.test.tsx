import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { ChatComposer } from "@/registry/paradise/ui/chat-composer";
import { CodeBlock, linesOf } from "@/registry/paradise/ui/code-block";
import { diff, diffLines, DiffView, wordDiff } from "@/registry/paradise/ui/diff-view";
import { Gantt, type Task } from "@/registry/paradise/ui/gantt";
import { MonthCalendar, monthWeeks, moveDay } from "@/registry/paradise/ui/month-calendar";
import { type Notice, NotificationList } from "@/registry/paradise/ui/notification-list";
import { type Reaction, Reactions, toggleReaction } from "@/registry/paradise/ui/reactions";
import { type Job, summary, UploadDock } from "@/registry/paradise/ui/upload-dock";

afterEach(cleanup);
const clean = async (el: Element) =>
  expect(
    (
      await axe.run(el, {
        rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
      })
    ).violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`),
  ).toEqual([]);

test("a code block numbers the lines, wraps and copies", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  const { container } = render(<CodeBlock label="a.log" code={"one\ntwo\n"} start={9} />);
  expect(linesOf("one\r\ntwo\n")).toEqual(["one", "two"]);
  expect([...container.querySelectorAll("[data-number]")].map((n) => n.textContent)).toEqual([
    "9",
    "10",
  ]);
  const wrap = screen.getByRole("button", { name: "Wrap long lines" });
  await user.click(wrap);
  expect(wrap.getAttribute("aria-pressed")).toBe("true");
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(write).toHaveBeenCalledWith("one\ntwo\n");
  await clean(container);
});

const apply = (parts: ReturnType<typeof diff>, skip: "add" | "del") =>
  parts.filter((p) => p.type !== skip).map((p) => p.value);
test("the diff gives back both texts and is the shortest", () => {
  let seed = 7;
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 300; round++) {
    const make = () => Array.from({ length: random(12) }, () => "abc"[random(3)]!);
    const [a, b] = [make(), make()];
    const parts = diff(a, b);
    expect(apply(parts, "add")).toEqual(a);
    expect(apply(parts, "del")).toEqual(b);
    // Against the longest run both share.
    const t = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        t[i]![j] =
          a[i - 1] === b[j - 1] ? t[i - 1]![j - 1]! + 1 : Math.max(t[i - 1]![j]!, t[i]![j - 1]!);
    expect(parts.filter((p) => p.type === "same")).toHaveLength(t[a.length]![b.length]!);
  }
  const far = diff(["a", "b", "c"], ["x", "y", "z"], 1);
  expect(apply(far, "add")).toEqual(["a", "b", "c"]);
  expect(apply(far, "del")).toEqual(["x", "y", "z"]);
});
test("words are marked only where lines are alike", () => {
  expect(wordDiff("the red box", "the blue box")!.after).toEqual([
    { text: "the ", changed: false },
    { text: "blue", changed: true },
    { text: " box", changed: false },
  ]);
  expect(wordDiff("alpha beta", "gamma delta")).toBeNull();
  expect(diffLines("a\nb", "a\nc").map((l) => [l.type, l.old, l.now])).toEqual([
    ["same", 1, 1],
    ["del", 2, undefined],
    ["add", undefined, 2],
  ]);
});
test("a diff folds what did not change and goes side by side", async () => {
  const user = userEvent.setup();
  const before = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
  const { container } = render(
    <DiffView label="file" before={before} after={before.replace("line 10", "row 10")} />,
  );
  expect(screen.getByText("1 added, 1 removed")).toBeTruthy();
  expect(screen.queryByText("line 0")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Show 7 unchanged lines" }));
  expect(screen.getByText("line 0")).toBeTruthy();
  expect(screen.getByText("line 6")).toBeTruthy();
  expect(screen.queryByText("line 19")).toBeNull();
  await user.click(screen.getByRole("radio", { name: "Split" }));
  expect(container.querySelectorAll('tr[data-type="del"] td')).toHaveLength(6);
  expect(screen.getAllByText("line 0")).toHaveLength(2);
  await clean(container);
});

test("Enter sends, Shift+Enter and a word being put together do not", async () => {
  const user = userEvent.setup();
  const send = vi.fn();
  const { container } = render(<ChatComposer onSend={send} />);
  const box = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
  await user.type(box, "one{Shift>}{Enter}{/Shift}two");
  expect(box.value).toBe("one\ntwo");
  fireEvent.keyDown(box, { key: "Enter", isComposing: true });
  fireEvent.keyDown(box, { key: "Enter", keyCode: 229 });
  expect(send).not.toHaveBeenCalled();
  await user.upload(container.querySelector("input")!, new File(["x"], "a.txt"));
  expect(screen.getByText("a.txt")).toBeTruthy();
  await user.type(box, "{Enter}");
  expect(send).toHaveBeenCalledWith({ text: "one\ntwo", files: [expect.any(File)] });
  expect(box.value).toBe("");
  await user.type(box, "   {Enter}");
  expect(send).toHaveBeenCalledTimes(1);
  await clean(container);
});
test("a message that fails stays, and is not sent twice", async () => {
  const user = userEvent.setup();
  let fail = () => {};
  const send = vi.fn(() => new Promise<void>((_, no) => (fail = () => no(new Error("no")))));
  render(<ChatComposer onSend={send} />);
  const box = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.type(box, "keep me{Enter}{Enter}");
  expect(send).toHaveBeenCalledTimes(1);
  await act(async () => fail());
  expect(box.value).toBe("keep me");
  expect(screen.getByText("Not sent. Try again.")).toBeTruthy();
});

test("a reaction is added and taken back", async () => {
  expect(toggleReaction([{ emoji: "⭐", count: 1, mine: true }], "⭐")).toEqual([]);
  expect(toggleReaction([{ emoji: "⭐", count: 1 }], "⭐")).toEqual([
    { emoji: "⭐", count: 2, mine: true },
  ]);
  const user = userEvent.setup();
  function Held() {
    const [all, set] = React.useState<Reaction[]>([{ emoji: "👍", count: 2 }]);
    return <Reactions reactions={all} onReactionsChange={set} />;
  }
  const { container } = render(<Held />);
  await user.click(screen.getByRole("button", { name: "Thumbs up, 2" }));
  expect(screen.getByRole("button", { name: "Thumbs up, 3" }).getAttribute("aria-pressed")).toBe(
    "true",
  );
  await clean(container);
  await user.click(screen.getByRole("button", { name: "Add reaction" }));
  await user.click(await screen.findByRole("button", { name: "Wrench" }));
  expect(screen.getByRole("button", { name: "Wrench, 1" })).toBeTruthy();
});

test("notices are grouped by day, paged and marked read", async () => {
  const user = userEvent.setup();
  const now = new Date(2030, 4, 10, 12);
  const start: Notice[] = Array.from({ length: 7 }, (_, i) => ({
    id: String(i),
    title: `Notice ${i}`,
    at: new Date(2030, 4, 10 - Math.floor(i / 2), 9),
  }));
  const open = vi.fn();
  function Held() {
    const [items, set] = React.useState(start);
    return <NotificationList items={items} onItemsChange={set} onOpen={open} now={now} size={5} />;
  }
  const { container } = render(<Held />);
  expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual([
    "Today",
    "Yesterday",
    "Wednesday 8 May",
  ]);
  await user.click(screen.getByRole("button", { name: /^Notice 0/ }));
  expect(open).toHaveBeenCalled();
  expect(screen.getByText("6 unread")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Mark Notice 0 as unread" }));
  expect(screen.getByText("7 unread")).toBeTruthy();
  await clean(container);
  await user.click(screen.getByRole("button", { name: "Page 2" }));
  expect(screen.getByRole("button", { name: /^Notice 6/ })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Mark all as read" }));
  expect(screen.getByText("All read")).toBeTruthy();
});
test("no notices says so", () => {
  render(<NotificationList items={[]} onItemsChange={() => {}} />);
  expect(screen.getByText("Nothing new")).toBeTruthy();
});

test("the dock offers the key that fits, folds, and its bar never runs back", async () => {
  const user = userEvent.setup();
  const cancel = vi.fn();
  const retry = vi.fn();
  const jobs: Job[] = [
    { id: "a", name: "a.pdf", status: "running", progress: 60 },
    { id: "b", name: "b.pdf", status: "error" },
  ];
  expect(summary(jobs)).toBe("1 in progress, 1 failed");
  const { container, rerender } = render(
    <UploadDock jobs={jobs} onCancel={cancel} onRetry={retry} />,
  );
  await clean(container);
  await user.click(screen.getByRole("button", { name: "Cancel a.pdf" }));
  await user.click(screen.getByRole("button", { name: "Retry b.pdf" }));
  expect([cancel.mock.calls[0]?.[0].id, retry.mock.calls[0]?.[0].id]).toEqual(["a", "b"]);
  const bar = screen.getByRole("progressbar");
  rerender(<UploadDock jobs={[{ ...jobs[0]!, progress: 70 }]} />);
  expect(screen.getByRole("progressbar")).toBe(bar);
  rerender(<UploadDock jobs={[{ ...jobs[0]!, progress: 5 }]} />);
  expect(screen.getByRole("progressbar")).not.toBe(bar);
  await user.click(screen.getByRole("button", { name: "Show Uploads" }));
  expect(screen.getByRole("button", { name: "Show Uploads" }).getAttribute("aria-expanded")).toBe(
    "false",
  );
});

test("the weeks start on Monday or Sunday", () => {
  const month = new Date(2030, 4, 1);
  expect(monthWeeks(month, "monday")[0]![0]!.getDay()).toBe(1);
  expect(monthWeeks(month, "sunday")[0]![0]!.getDay()).toBe(0);
  for (const week of monthWeeks(month)) expect(week).toHaveLength(7);
  expect(moveDay(new Date(2030, 0, 31), "PageDown", "monday")!.getDate()).toBe(28);
  expect(moveDay(month, "a", "monday")).toBeUndefined();
});
test("the keys walk the month and what does not fit is behind +n", async () => {
  const user = userEvent.setup();
  const day = new Date(2030, 4, 15);
  const pick = vi.fn();
  const chose = vi.fn();
  const { container } = render(
    <MonthCalendar
      today={day}
      max={2}
      onDaySelect={pick}
      onEventSelect={chose}
      events={["A", "B", "C"].map((title) => ({ id: title, title, date: day }))}
    />,
  );
  const cell = (name: RegExp) => screen.getByRole("gridcell", { name });
  const start = cell(/15 May 2030/);
  expect(start.tabIndex).toBe(0);
  expect(within(start).getByText("+2")).toBeTruthy();
  await clean(container);
  start.focus();
  await user.keyboard("{ArrowRight}{ArrowDown}");
  expect(document.activeElement).toBe(cell(/23 May 2030/));
  await user.keyboard("{PageDown}");
  expect(document.activeElement).toBe(cell(/23 June 2030/));
  expect(screen.getByRole("heading").textContent).toBe("June 2030");
  await user.keyboard("{Enter}");
  expect(pick).toHaveBeenLastCalledWith(new Date(2030, 5, 23));
  await user.click(screen.getByRole("button", { name: "Previous month" }));
  pick.mockClear();
  await user.click(within(cell(/15 May 2030/)).getByText("+2"));
  await user.click(await screen.findByRole("button", { name: "C" }));
  expect(chose).toHaveBeenCalledWith(expect.objectContaining({ id: "C" }));
  expect(pick).not.toHaveBeenCalled();
});

test("a bar moves by key and by pointer, and a cancelled pointer moves nothing", () => {
  const moved = vi.fn();
  function Held() {
    const [tasks, set] = React.useState<Task[]>([
      { id: "a", name: "Build", start: new Date(2030, 4, 10), end: new Date(2030, 4, 12) },
    ]);
    return (
      <Gantt
        label="Plan"
        today={new Date(2030, 4, 11)}
        tasks={tasks}
        onTasksChange={(all, move) => {
          moved(move.days);
          set(all);
        }}
      />
    );
  }
  render(<Held />);
  const bar = () => screen.getByRole("button", { name: /^Build/ });
  expect(bar().style.translate).toBe("224px 0");
  expect(bar().style.width).toBe("96px");
  fireEvent.keyDown(bar(), { key: "ArrowRight" });
  fireEvent.keyDown(bar(), { key: "PageUp" });
  expect(moved.mock.calls).toEqual([[1], [-7]]);
  expect(bar().getAttribute("aria-label")).toBe("Build, 4 May to 6 May 2030");
  const at = (x: number) => ({ clientX: x, clientY: 0, button: 0, pointerId: 1 });
  fireEvent.pointerDown(bar(), at(0));
  fireEvent.pointerMove(bar(), at(70));
  fireEvent.pointerUp(bar(), at(70));
  expect(moved).toHaveBeenLastCalledWith(2);
  fireEvent.pointerDown(bar(), at(0));
  fireEvent.pointerMove(bar(), at(100));
  fireEvent.pointerCancel(bar(), at(100));
  fireEvent.pointerDown(bar(), at(0));
  fireEvent.pointerMove(bar(), at(100));
  fireEvent.keyDown(bar(), { key: "Escape" });
  fireEvent.pointerUp(bar(), at(100));
  expect(moved).toHaveBeenCalledTimes(3);
});
