import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type BrowserContext, type Page } from "playwright";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const home = "http://127.0.0.1:4173/";
export function allowed(url: string) {
  return url === home;
}
export async function inspect(page: Page) {
  const snapshot = await page.locator("body").ariaSnapshot();
  const unnamed = await page
    .getByRole("button", { name: "", exact: true })
    .count();
  const controls = [
    "textbox",
    "combobox",
    "checkbox",
    "radio",
    "spinbutton",
    "searchbox",
  ] as const;
  const missingLabels = (
    await Promise.all(
      controls.map((role) =>
        page.getByRole(role, { name: "", exact: true }).count(),
      ),
    )
  ).reduce((a, b) => a + b, 0);
  const levels = await page
    .getByRole("heading")
    .evaluateAll((nodes) =>
      nodes.map((el) =>
        Number(el.getAttribute("aria-level") ?? el.tagName.slice(1)),
      ),
    );
  const headings =
    Number(levels.filter((n) => n === 1).length !== 1) +
    levels.filter((n, i) => !n || n > (levels[i - 1] ?? 0) + 1).length;
  return { snapshot, unnamed, missingLabels, headings };
}
export async function withBrowser<T>(
  fn: (ctx: BrowserContext, dir: string) => Promise<T>,
) {
  const dir = await mkdtemp(join(tmpdir(), "lab06-"));
  try {
    const ctx = await chromium.launchPersistentContext(dir, {
      headless: true,
      channel: process.env.LOCAL_CHROME ? "chrome" : "chromium",
      serviceWorkers: "block",
      args: [
        "--remote-debugging-port=0",
        "--remote-debugging-address=127.0.0.1",
      ],
    });
    try {
      return await fn(ctx, dir);
    } finally {
      await ctx.close();
    }
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}
async function bridge(endpoint: string, devtools: boolean) {
  const client = new Client({ name: "qa", version: "1.0.0" });
  const args = devtools
    ? [
        "node_modules/.bin/chrome-devtools-mcp",
        "--browserUrl",
        endpoint,
        "--no-usage-statistics",
        "--no-performance-crux",
      ]
    : [
        "node_modules/@playwright/mcp/cli.js",
        "--cdp-endpoint",
        endpoint,
        "--allowed-origins",
        new URL(home).origin,
      ];
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args,
        env: {
          PATH: process.env.PATH ?? "",
          CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: "1",
          CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS: "1",
        },
      }),
    );
    let pageId: number | undefined;
    if (devtools) {
      const pages = await client.callTool({
        name: "list_pages",
        arguments: {},
      });
      const line = pages.content
        .map((c) => (c.type === "text" ? c.text : ""))
        .join("\n")
        .split("\n")
        .find((line) => line.includes("(" + home + ")"));
      pageId = Number(line?.match(/^(\d+):/)?.[1]);
      if (!Number.isInteger(pageId)) throw Error("No local tab");
    }
    const r = await client.callTool({
      name: devtools ? "list_console_messages" : "browser_snapshot",
      arguments: devtools ? { pageId, types: ["error"] } : {},
    });
    const text = r.content
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("\n");

    if (r.isError || !text) throw Error("MCP read failed");
    if (!devtools && !text.includes("Nhật ký thi đấu"))
      throw Error("MCP did not see feed");
    return devtools
      ? { errors: (text.match(/\[error\]/gi) ?? []).length }
      : { snapshotLines: text.split("\n").length };
  } finally {
    await client.close();
  }
}
export async function browserAudit(url = home) {
  if (!allowed(url)) throw Error("Origin denied");
  return withBrowser(async (ctx, dir) => {
    const { result, errors } = await readPage(ctx, url);
    const port = Number(
      (await readFile(join(dir, "DevToolsActivePort"), "utf8")).split("\n")[0],
    );
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw Error("Invalid port");
    const endpoint = "http://127.0.0.1:" + port;
    const playwright = await bridge(endpoint, false);
    const devtools = await bridge(endpoint, true);
    return { ...result, errors, playwright, devtools };
  });
}

async function readPage(ctx: BrowserContext, url: string) {
  await ctx.routeWebSocket("**/*", (ws) => ws.close());
  await ctx.route("**/*", async (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (
      u.origin !== new URL(home).origin ||
      req.method() !== "GET" ||
      (req.isNavigationRequest() && req.url() !== url) ||
      u.pathname.startsWith("/api/")
    )
      return route.abort();
    const res = await route.fetch({ maxRedirects: 0, timeout: 8000 });
    if (res.status() >= 300 && res.status() < 400) return route.abort();
    return route.fulfill({ response: res });
  });
  const page = ctx.pages()[0];
  let errors = 0;
  page.on("console", (m) => {
    if (m.type() === "error") errors++;
  });
  page.on("pageerror", () => errors++);
  const response = await page.goto(url, { timeout: 12000 });
  if (!response?.ok() || page.url() !== url) throw Error("Preview failed");
  await page
    .getByRole("heading", { level: 1 })
    .first()
    .waitFor({ timeout: 10000 });
  const result = await inspect(page);

  return { result, errors };
}
export const routes = [home, home + "?view=table"] as const;
export async function routeAudit(url: (typeof routes)[number]) {
  if (!routes.includes(url)) throw Error("Origin denied");
  return withBrowser(async (ctx) => {
    const {
      result: { snapshot, unnamed, headings, missingLabels },
      errors,
    } = await readPage(ctx, url);
    const violations = [
      ["button-name", unnamed],
      ["form-label", missingLabels],
      ["heading-order", headings],
    ]
      .filter(([, count]) => count)
      .map(([rule, count]) => ({ rule, count }));
    return {
      url,
      ariaLines: snapshot.split("\n").length,
      errors,
      violationCount: unnamed + headings + missingLabels,
      violations,
    };
  });
}
