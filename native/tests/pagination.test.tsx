import { fireEvent, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { pageList, Pagination } from "@/registry/paradise/ui/pagination";
import { show } from "./look";

const names = () =>
  screen.getAllByRole("button").map((b) => b.props.accessibilityLabel ?? b.props["aria-label"]);
const wide = (width: number) =>
  fireEvent(screen.getByLabelText("Pages").parent!, "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width, height: 90 } },
  });

test("always as many places, with the first, the last and the current page", () => {
  expect(pageList(1, 1)).toEqual([1]);
  expect(pageList(2, 5, 5)).toEqual([1, 2, 3, 4, 5]);
  expect(pageList(3, 12, 5)).toEqual([1, 2, 3, "gap-end", 12]);
  expect(pageList(4, 12, 5)).toEqual([1, "gap-start", 4, "gap-end", 12]);
  expect(pageList(10, 12, 5)).toEqual([1, "gap-start", 10, 11, 12]);
  expect(pageList(4, 12)).toEqual([1, 2, 3, 4, 5, "gap-end", 12]);
  expect(pageList(6, 12)).toEqual([1, "gap-start", 5, 6, 7, "gap-end", 12]);
  expect(pageList(9, 12)).toEqual([1, "gap-start", 8, 9, 10, 11, 12]);
  for (const places of [5, 7] as const)
    for (let pages = 8; pages < 20; pages++)
      for (let page = 1; page <= pages; page++) {
        const list = pageList(page, pages, places);
        expect(list).toHaveLength(places);
        expect(list).toContain(page);
        expect(new Set(list).size).toBe(places);
      }
});
test("goes to a number, back and on, and says which are in sight", async () => {
  const go = jest.fn();
  await show(<Pagination page={2} size={10} total={47} noun="orders" onPageChange={go} />);
  expect(screen.getByText("11–20 of 47 orders")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Page 2" })).toBeSelected();
  expect(screen.getByRole("button", { name: "Page 3" })).not.toBeSelected();
  await fireEvent.press(screen.getByRole("button", { name: "Page 5" }));
  await fireEvent.press(screen.getByRole("button", { name: "Previous page" }));
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  // The page somebody is on already does nothing.
  await fireEvent.press(screen.getByRole("button", { name: "Page 2" }));
  expect(go.mock.calls).toEqual([[5], [1], [3]]);
});
test("the arrows stop at the ends", async () => {
  const go = jest.fn();
  await show(<Pagination page={5} size={10} total={47} onPageChange={go} />);
  expect(screen.getByText("41–47 of 47 rows")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Previous page" })).toBeEnabled();
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  expect(go).not.toHaveBeenCalled();
});
test("one, none and thousands", async () => {
  await show(
    <>
      <Pagination page={1} size={10} total={1} noun="orders" onPageChange={() => {}} />
      <Pagination page={1} size={10} total={0} noun="orders" onPageChange={() => {}} />
      <Pagination page={200} size={25} total={12000} noun="orders" onPageChange={() => {}} />
    </>,
  );
  expect(screen.getByText("1–1 of 1 order")).toBeTruthy();
  expect(screen.getByText("No orders")).toBeTruthy();
  expect(screen.getByText("4,976–5,000 of 12,000 orders")).toBeTruthy();
});
test("as many numbers as fit, each 44 points or more", async () => {
  await show(<Pagination page={6} size={10} total={120} onPageChange={() => {}} />);
  await wide(358);
  expect(names()).toEqual(["Previous page", "Page 1", "Page 6", "Page 12", "Next page"]);
  for (const b of screen.getAllByRole("button")) {
    const { width, height, minHeight } = StyleSheet.flatten(b.props.style);
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height ?? minHeight).toBeGreaterThanOrEqual(44);
  }
  await wide(700);
  expect(names()).toHaveLength(7);
  await wide(200);
  expect(names()).toEqual(["Previous page", "Page 6", "Next page"]);
  expect(screen.getByText("of 12")).toBeTruthy();
});
