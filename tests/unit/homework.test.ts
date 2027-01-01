import { it, expect, vi } from "vitest";
import { spawnSync } from "node:child_process";
import { proposal, patchTool } from "../../packages/mcp-audit-server/patch";
import { literalLines } from "../../packages/mcp-audit-server/secrets";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

it("checks a unified diff and consumes only a matching grant once", async () => {
  const { diff, digest } = await proposal();
  expect(
    spawnSync("git", ["apply", "--check", "-"], { input: diff }).status,
  ).toBe(0);
  const save = vi.fn(async () => {});
  for (const grant of [undefined, "unrelated"]) {
    expect((await patchTool(grant, save)()).status).toBe("review-required");
  }
  expect(save).not.toHaveBeenCalled();
  const approved = patchTool(digest, save);
  await approved();
  await approved();
  expect(save).toHaveBeenCalledExactlyOnceWith(diff);
});
it("finds a multiline literal through the TS syntax tree", () => {
  expect([
    ...literalLines(
      "example.ts",
      ["const accessToken =", "('only-fixture' as const)"].join("\n"),
    ),
  ]).toEqual([1]);
});
it("lists three tools, protects writes even with direct MCP calls and rejects unknown URLs", async () => {
  const c = new Client({ name: "qa-tests", version: "1.0.0" });
  try {
    await c.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "packages/mcp-audit-server/homework.ts"],
      }),
    );
    const { tools } = await c.listTools();
    expect(tools.map((t) => [t.name, t.annotations?.readOnlyHint])).toEqual([
      ["scan_env_secrets", true],
      ["audit_wcag_route", true],
      ["propose_a11y_patch", false],
    ]);
    for (const args of [{ approved: true }, {}]) {
      const r = await c.callTool({
        name: "propose_a11y_patch",
        arguments: args,
      });
      expect(
        r.isError ||
          JSON.stringify(r.structuredContent).includes("review-required"),
      ).toBe(true);
    }
    const r = await c.callTool({
      name: "audit_wcag_route",
      arguments: { url: "https://example.org" },
    });
    expect(r.isError).toBe(true);
  } finally {
    await c.close();
  }
}, 20000);
