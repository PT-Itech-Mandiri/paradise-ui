import { expect, test } from "vite-plus/test";
import { onePiece } from "../registry/paradise/ui/table";

test("numbers, dates and codes stay on one line, sentences do not", () => {
  for (const one of ["SO-1034", 1034, "30 Dec 2026", ["SO-", 1034], <b key="b">PO-2210/A</b>])
    expect(onePiece(one)).toBe(true);
  for (const more of ["Open", null, "Elbow 90 degrees, 4 inch, schedule 40"])
    expect(onePiece(more)).toBe(false);
});
