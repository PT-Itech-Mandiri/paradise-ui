import { act, fireEvent, screen } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import * as React from "react";
import { Text } from "react-native";
import calendarDemo from "@/demos/calendar";
import colorPickerDemo from "@/demos/color-picker";
import datePickerDemo from "@/demos/date-picker";
import fileItemDemo from "@/demos/file-item";
import filePreviewDemo from "@/demos/file-preview";
import fileUploadDemo from "@/demos/file-upload";
import ganttDemo from "@/demos/gantt";
import heatmapDemo from "@/demos/heatmap";
import monthCalendarDemo from "@/demos/month-calendar";
import uploadDockDemo from "@/demos/upload-dock";
import { moveDay, monthWeeks } from "@/registry/paradise/lib/dates";
import { addToRange, Calendar, matches } from "@/registry/paradise/ui/calendar";
import { ColorPicker, hexToHsv, hsvToHex, normalHex } from "@/registry/paradise/ui/color-picker";
import { DatePicker, DateRangePicker } from "@/registry/paradise/ui/date-picker";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { FileItem, fileSize } from "@/registry/paradise/ui/file-item";
import { fileKind, FilePreview } from "@/registry/paradise/ui/file-preview";
import { FileUpload } from "@/registry/paradise/ui/file-upload";
import { Gantt, type Task } from "@/registry/paradise/ui/gantt";
import { Heatmap, streaks, weeksTo } from "@/registry/paradise/ui/heatmap";
import { MonthCalendar } from "@/registry/paradise/ui/month-calendar";
import { type Job, summary, UploadDock } from "@/registry/paradise/ui/upload-dock";
import { show } from "./look";

const DEMOS = [
  calendarDemo,
  datePickerDemo,
  monthCalendarDemo,
  ganttDemo,
  heatmapDemo,
  fileItemDemo,
  fileUploadDemo,
  uploadDockDemo,
  filePreviewDemo,
  colorPickerDemo,
];
test("the examples draw in a few looks", async () => {
  for (const look of [
    { style: "steel" as const },
    { style: "pop" as const, mode: "dark" as const },
  ])
    for (const Demo of DEMOS) {
      const r = await show(<Demo />, look, look.style === "pop");
      expect(r.toJSON()).toBeTruthy();
      await r.unmount();
    }
});

const jan = (d: number) => new Date(2027, 0, d);

test("calendar: days are counted and chosen, a day that is off is not", async () => {
  expect(monthWeeks(jan(1))[0]![0]).toEqual(new Date(2026, 11, 28));
  expect(moveDay(new Date(2027, 0, 31), "PageDown", "monday")).toEqual(new Date(2027, 1, 28));
  expect(matches(jan(17), { dayOfWeek: [0] })).toBe(true);
  expect(addToRange(jan(3), { from: jan(5), to: jan(9) })).toEqual({ from: jan(3), to: jan(9) });
  const pick = jest.fn();
  await show(
    <Calendar defaultMonth={jan(1)} today={jan(1)} disabled={{ dayOfWeek: [0] }} onSelect={pick} />,
  );
  await fireEvent.press(screen.getByRole("button", { name: /Thursday,? 14 January 2027/ }));
  expect(pick).toHaveBeenLastCalledWith(jan(14));
  await fireEvent.press(screen.getByRole("button", { name: /Sunday,? 17 January 2027/ }));
  expect(pick).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByText("February 2027")).toBeTruthy();
});

test("date picker: the field says its label and date, and a preset gives a range", async () => {
  const one = await show(
    <Field>
      <FieldLabel>Deliver on</FieldLabel>
      <DatePicker value={jan(14)} onValueChange={() => {}} />
    </Field>,
  );
  expect(screen.getByRole("button", { name: "Deliver on: 14 Jan 2027" })).toBeTruthy();
  await one.unmount();
  const range = jest.fn();
  await show(<DateRangePicker value={undefined} onValueChange={range} />);
  await fireEvent.press(screen.getByRole("button", { name: "Choose dates" }));
  await fireEvent.press(await screen.findByRole("button", { name: "Last 7 days" }));
  const { from, to } = range.mock.calls[0][0];
  expect(Math.round((to - from) / 86_400_000)).toBe(6);
});

test("month calendar: a day says how many events, a narrow one opens them in a sheet", async () => {
  const day = jest.fn();
  const event = jest.fn();
  await show(
    <MonthCalendar
      today={jan(14)}
      events={[{ id: "1", title: "Review", date: jan(14) }]}
      onDaySelect={day}
      onEventSelect={event}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: /14 January 2027, today, 1 event/ }));
  expect(day).toHaveBeenCalledWith(jan(14));
  await fireEvent.press(screen.getByRole("button", { name: "All 1 events on 14 January" }));
  await fireEvent.press(await screen.findByRole("button", { name: "Review" }));
  expect(event).toHaveBeenCalled();
});

test("gantt: a bar moves a day with the screen reader, and not when off", async () => {
  const moved = jest.fn();
  const tasks: Task[] = [{ id: "a", name: "Draw", start: jan(4), end: jan(6) }];
  const one = await show(<Gantt label="Plan" tasks={tasks} today={jan(5)} onTasksChange={moved} />);
  const bar = screen.getByRole("adjustable", { name: /^Draw, 4 Jan to 6 Jan 2027/ });
  await fireEvent(bar, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(moved.mock.calls[0][1]).toEqual({ id: "a", start: jan(5), end: jan(7), days: 1 });
  await one.unmount();
  await show(<Gantt label="Plan" tasks={tasks} today={jan(5)} disabled onTasksChange={moved} />);
  await fireEvent(screen.getByRole("adjustable"), "accessibilityAction", {
    nativeEvent: { actionName: "increment" },
  });
  expect(moved).toHaveBeenCalledTimes(1);
});

test("heatmap: it says the day it is on and goes back with the pager", async () => {
  expect(weeksTo("2026-11-18", 2)[1]![2]).toBe("2026-11-18");
  expect(streaks({ "2026-01-01": 1, "2026-01-02": 2 }, "2026-01-03")).toEqual({ now: 2, best: 2 });
  const pick = jest.fn();
  await show(
    <Heatmap
      label="Read"
      end="2026-11-18"
      days={{ "2026-11-17": 3 }}
      onPick={pick}
      unit={["page", "pages"]}
    />,
  );
  const grid = screen.getByRole("adjustable", { name: "Read" });
  await fireEvent(grid, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
  expect(screen.getByText(/^3 pages on Tuesday/)).toBeTruthy();
  await fireEvent(grid, "accessibilityAction", { nativeEvent: { actionName: "activate" } });
  expect(pick).toHaveBeenCalledWith("2026-11-17", 3);
  await fireEvent(grid, "press", { nativeEvent: { locationX: 35, locationY: 1 } });
  expect(pick).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Later weeks" })).toBeDisabled();
  await fireEvent.press(screen.getByRole("button", { name: "Earlier weeks" }));
  expect(screen.getByRole("button", { name: "Later weeks" })).toBeEnabled();
});

test("file item: size, progress and removing", async () => {
  expect(fileSize(2_410_000)).toBe("2.4 MB");
  const remove = jest.fn();
  await show(<FileItem name="stock.xlsx" size={96_000} progress={62} onRemove={remove} />);
  expect(screen.getByText("62% of 96 KB")).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "Uploading stock.xlsx" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Remove stock.xlsx" }));
  expect(remove).toHaveBeenCalled();
});

test("file upload: it hands over what fits and says why the rest does not", async () => {
  const asset = (name: string, size: number, mimeType: string) => ({
    name,
    size,
    mimeType,
    uri: `file:///${name}`,
    lastModified: 0,
  });
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [asset("a.pdf", 10, "application/pdf"), asset("b.pdf", 9e6, "application/pdf")],
  });
  const files = jest.fn();
  const refused = jest.fn();
  await show(<FileUpload onFiles={files} onRefused={refused} accept=".pdf" maxSize={5e6} />);
  await fireEvent.press(screen.getByRole("button", { name: "Choose files" }));
  expect(files.mock.calls[0][0].map((f: { name: string }) => f.name)).toEqual(["a.pdf"]);
  expect(refused.mock.calls[0][0][0].why).toBe("Larger than 5.0 MB");
  expect(jest.mocked(DocumentPicker.getDocumentAsync).mock.calls[0]![0]!.type).toEqual([
    "application/pdf",
  ]);
});

test("upload dock: it counts, offers the right keys and folds", async () => {
  const jobs: Job[] = [
    { id: "a", name: "a.pdf", status: "running", progress: 20 },
    { id: "c", name: "c.txt", status: "error", error: "Lost" },
  ];
  expect(summary(jobs)).toBe("1 in progress, 1 failed");
  const retry = jest.fn();
  const open = jest.fn();
  await show(<UploadDock jobs={jobs} onRetry={retry} onCancel={() => {}} onOpenChange={open} />);
  await fireEvent.press(screen.getByRole("button", { name: "Retry c.txt" }));
  expect(retry).toHaveBeenCalledWith(jobs[1]);
  expect(screen.getByRole("button", { name: "Cancel a.pdf" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Show Uploads" }));
  expect(open).toHaveBeenCalledWith(false);
  await act(() => new Promise((done) => setTimeout(done, 600)));
  expect(screen.queryByRole("button", { name: "Retry c.txt" })).toBeNull();
});

test("file preview: kind by name, text is read, other files only offer to open", async () => {
  expect(fileKind("a.svg")).toBe("image");
  expect(fileKind("a.bin", "application/ld+json")).toBe("text");
  const one = await show(<FilePreview name="notes.md" src="data:text/markdown,Line%20one" />);
  expect(await screen.findByText("Line one")).toBeTruthy();
  await one.unmount();
  const down = jest.fn();
  await show(
    <FilePreview name="parts.zip" src="file:///parts.zip" size={96_000} onDownload={down} />,
  );
  expect(screen.getByText("There is no preview for this kind of file.")).toBeTruthy();
  await fireEvent.press(screen.getAllByRole("button", { name: "Download" })[0]!);
  expect(down).toHaveBeenCalled();
});

test("colour picker: hex, swatches and brightness", async () => {
  expect(normalHex("AbC")).toBe("#aabbcc");
  expect(hsvToHex(hexToHsv("#1565c0"))).toBe("#1565c0");
  function Held() {
    const [c, set] = React.useState("#1565c0");
    return (
      <>
        <ColorPicker
          value={c}
          onValueChange={set}
          swatches={[{ value: "#c62828", label: "Red" }]}
        />
        <Text>now {c}</Text>
      </>
    );
  }
  await show(<Held />);
  await fireEvent.press(screen.getByRole("radio", { name: "Red" }));
  expect(screen.getByText("now #c62828")).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Red" })).toBeChecked();
  await fireEvent.changeText(screen.getByDisplayValue("#c62828"), "#00ff00");
  expect(screen.getByText("now #00ff00")).toBeTruthy();
  await fireEvent(screen.getByRole("adjustable", { name: "Brightness" }), "accessibilityAction", {
    nativeEvent: { actionName: "decrement" },
  });
  expect(screen.getByText("now #00fc00")).toBeTruthy();
});
