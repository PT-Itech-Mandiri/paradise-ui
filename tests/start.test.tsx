import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { ToolProvider } from "@/app/code";
import { Look } from "@/app/look";
import ComponentPage from "@/app/pages/component";
import Html from "@/app/pages/html";
import Licence from "@/app/pages/licence";
import Start from "@/app/pages/start";
import { FRAMEWORKS } from "@/cli/frameworks";
import { HTML_PARTS } from "@/html/items";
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
  expect(
    screen.getAllByRole("radio").filter((r) => r.getAttribute("name") === "style"),
  ).toHaveLength(STYLE_IDS.length);
  await user.click(screen.getByRole("radio", { name: "Steel" }));
  await user.click(screen.getByRole("radio", { name: "Navy" }));
  expect(document.documentElement.dataset.style).toBe("steel");
  await user.clear(screen.getByRole("textbox", { name: "Name of the folder" }));
  await user.type(screen.getByRole("textbox", { name: "Name of the folder" }), "yard");
  expect(lines()[0]).toMatch(
    /^vp dlx https:\S+\/r\/paradise-ui\.tgz new yard --framework viteplus --style steel --accent navy --yes$/,
  );
  expect(lines()[1]).toBe("cd yard && vp dev");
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
test("every command follows the tool that was chosen", async () => {
  const user = userEvent.setup();
  page(<Start />);
  const way = within(document.querySelector<HTMLElement>("[data-way=command]") ?? document.body);
  for (const [tool, first, second] of [
    ["pnpm", /^pnpm dlx https:.* --pm pnpm --yes$/, "cd my-app && pnpm dev"],
    ["npm", /^npx --yes https:(?!.*--pm).* --yes$/, "cd my-app && npm run dev"],
    ["yarn", /^npx --yes https:.* --pm yarn --yes$/, "cd my-app && yarn dev"],
    ["bun", /^npx --yes https:.* --pm bun --yes$/, "cd my-app && bun run dev"],
    ["vp", /^vp dlx https:(?!.*--pm).* --yes$/, "cd my-app && vp dev"],
  ] as const) {
    await user.click(way.getByRole("radio", { name: tool }));
    expect(lines()[0], tool).toMatch(first);
    expect(lines()[1], tool).toBe(second);
    expect(prompt(), tool).toContain(lines()[0]?.split(" new ")[0]);
  }
  await user.click(screen.getByRole("radio", { name: "Vite" }));
  expect(lines()[1]).toBe("cd my-app && vp run dev");
  await user.click(way.getByRole("radio", { name: "yarn" }));
  await user.click(screen.getByRole("button", { name: "Use the shadcn command" }));
  expect(document.querySelector('[data-command^="yarn dlx shadcn@latest "]')).not.toBeNull();
  expect(document.querySelector('[data-command^="pnpm "]')).toBeNull();
});
test("every framework can be chosen, and the command and the prompt follow", async () => {
  const user = userEvent.setup();
  page(<Start />);
  for (const f of FRAMEWORKS.filter((f) => f.group === "react")) {
    await user.click(screen.getByRole("radio", { name: f.name }));
    expect(lines()[0]).toContain(` --framework ${f.id} `);
    expect(prompt()).toContain(`--framework ${f.id}`);
    expect(document.querySelector("[data-shown]")?.textContent).toContain(f.about);
  }
});
test("the licence page says what may and may not be done", () => {
  page(<Licence />);
  expect(screen.getByRole("heading", { name: "You may" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "You may not" })).toBeTruthy();
  expect(document.body.textContent).toContain("not open source");
  expect(screen.getByRole("link", { name: "The whole licence" }).getAttribute("href")).toMatch(
    /LICENSE\.txt$/,
  );
});
test("a component has a prompt of its own", () => {
  page(<ComponentPage id="dialog" />);
  const text = document.querySelector<HTMLElement>("[data-copy]")?.dataset.copy ?? "";
  expect(text).toContain("add dialog");
  expect(text).toContain("DialogBody");
  expect(text).not.toContain("@/registry/");
});
test("the page without React has every part with its three ways to write it", async () => {
  const user = userEvent.setup();
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(new Response(null, { status: 404 }))),
  );
  page(<Html id="" />);
  for (const [id, p] of Object.entries(HTML_PARTS))
    expect(document.querySelector(`a[href="#/html/${id}"]`)?.textContent, id).toContain(p.title);
  for (const f of FRAMEWORKS.filter((x) => x.parts === "css"))
    expect(
      document.querySelector(`[data-command$="new my-app --framework ${f.id}"]`),
      f.id,
    ).not.toBeNull();
  cleanup();
  page(<Html id="loader" />);
  await screen.findByText("No preview in this copy");
  const code = () => document.querySelector("pre")?.textContent ?? "";
  await waitFor(() => expect(code()).toContain("Paste what is in paradise/loaders/ring.html"));
  await user.click(screen.getByRole("radio", { name: "PHP" }));
  await waitFor(() => expect(code()).toContain("pd\\loader("));
  await user.click(screen.getByRole("radio", { name: "Blade" }));
  await waitFor(() => expect(code()).toContain("<x-pd.loader"));
  expect(document.querySelector('[data-command$="add loader"]')).not.toBeNull();
  vi.unstubAllGlobals();
});
