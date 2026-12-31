import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test } from "vite-plus/test";
import { ToolProvider } from "@/app/code";
import { Look } from "@/app/look";
import ComponentPage from "@/app/pages/component";
import Licence from "@/app/pages/licence";
import Start from "@/app/pages/start";
import { FRAMEWORKS } from "@/cli/frameworks";
import { STYLE_IDS } from "@/themes/colours";
import { STYLES } from "@/themes/shape";

beforeEach(() => localStorage.clear());
afterEach(cleanup);
const page = (what: React.ReactNode) =>
  render(
    <Look>
      <ToolProvider>{what}</ToolProvider>
    </Look>,
  );
const lines = () =>
  [...document.querySelectorAll("[data-way=command] [data-command]")].map(
    (e) => (e as HTMLElement).dataset.command ?? "",
  );
const prompt = () =>
  document.querySelector<HTMLElement>("[data-way=prompt] [data-copy]")?.dataset.copy ?? "";

test("the command and the prompt hold what was chosen", async () => {
  const user = userEvent.setup();
  page(<Start />);
  expect(screen.getAllByRole("radio").filter((r) => r.getAttribute("name") === "style")).toHaveLength(
    STYLE_IDS.length,
  );
  await user.click(screen.getByRole("radio", { name: "Steel" }));
  await user.click(screen.getByRole("radio", { name: "Navy" }));
  expect(document.documentElement.dataset.style).toBe("steel");
  await user.clear(screen.getByRole("textbox", { name: "Name of the folder" }));
  await user.type(screen.getByRole("textbox", { name: "Name of the folder" }), "yard");
  expect(lines()[0]).toMatch(
    /^pnpm dlx https:\S+\/r\/paradise-ui\.tgz new yard --framework vite --style steel --accent navy --yes$/,
  );
  expect(lines()[1]).toBe("cd yard && pnpm dev");
  expect(prompt()).toMatch(/^# Start a new app/);
  expect(prompt()).toContain("--style steel --accent navy");
  expect(prompt()).toContain(STYLES.steel.about);
});
test("an app that is there is audited, looked at and only then moved", async () => {
  const user = userEvent.setup();
  page(<Start />);
  await user.click(screen.getByRole("radio", { name: "Existing app" }));
  expect(lines().map((l) => l.split(".tgz ")[1]?.split(" ")[0])).toEqual([
    "audit",
    "migrate",
    "migrate",
    "audit",
  ]);
  expect(lines()[1]).toContain("--dry-run");
  expect(lines()[2]).not.toContain("--dry-run");
  expect(prompt()).toMatch(/^# Move an existing app/);
  await user.click(screen.getByRole("radio", { name: "Only audit it" }));
  expect(prompt()).toMatch(/^# Audit an app/);
});
test("npm and bun get a command they can run", async () => {
  const user = userEvent.setup();
  page(<Start />);
  const way = within(document.querySelector<HTMLElement>("[data-way=command]") ?? document.body);
  await user.click(way.getByRole("radio", { name: "npm" }));
  expect(lines()[0]).toMatch(/^npx --yes https:/);
  await user.click(way.getByRole("radio", { name: "bun" }));
  expect(lines()[0]).toMatch(/^npx --yes https:.* --pm bun --yes$/);
  expect(lines()[1]).toBe("cd my-app && bun run dev");
});
test("every framework can be chosen, and the command and the prompt follow", async () => {
  const user = userEvent.setup();
  page(<Start />);
  for (const f of FRAMEWORKS.filter((f) => f.group === "react")) {
    await user.click(screen.getByRole("radio", { name: f.name }));
    expect(lines()[0]).toContain(` --framework ${f.id} `);
    expect(prompt()).toContain(`--framework ${f.id}`);
    expect(screen.getByRole("region", { name: "What you get" }).textContent).toContain(f.about);
  }
});
test("the licence page says what may and may not be done", () => {
  page(<Licence />);
  expect(screen.getByRole("heading", { name: "You may" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "You may not" })).toBeTruthy();
  expect(document.body.textContent).toContain("not open source");
  expect(screen.getByRole("link", { name: "The whole licence" }).getAttribute("href")).toMatch(/LICENSE\.txt$/);
});
test("a component has a prompt of its own", () => {
  page(<ComponentPage id="dialog" />);
  const text = document.querySelector<HTMLElement>("[data-copy]")?.dataset.copy ?? "";
  expect(text).toContain("add dialog");
  expect(text).toContain("DialogBody");
  expect(text).not.toContain("@/registry/");
});
