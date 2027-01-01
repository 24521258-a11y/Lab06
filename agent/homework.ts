import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { tool, ToolLoopAgent, isStepCount } from "ai";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
import { routes } from "./browser";
import { limit, review, scripted } from "./loop";
import { proposal } from "../packages/mcp-audit-server/patch";

async function connect(grant?: string) {
  const client = new Client({ name: "homework-qa", version: "1.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["--import", "tsx", "packages/mcp-audit-server/homework.ts"],
      env: { PATH: process.env.PATH ?? "", REVIEWED_DIFF_SHA256: grant ?? "" },
    }),
  );
  return client;
}
async function ask() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return false;
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return (
      (await terminal.question(
        "Create qa-review.diff? Type APPROVE to save: ",
      )) === "APPROVE"
    );
  } finally {
    terminal.close();
  }
}
const client = await connect();
const empty = z.strictObject({});
async function call(name: string, args: Record<string, string> = {}) {
  const r = await client.callTool({ name, arguments: args });
  if (r.isError || !r.structuredContent) throw Error(name + " failed");
  console.log(name, JSON.stringify(r.structuredContent));
  return r.structuredContent;
}
try {
  const agent = new ToolLoopAgent({
    model: scripted(false, [
      "scan_env_secrets",
      "audit_wcag_route",
      "propose_a11y_patch",
    ]),
    stopWhen: isStepCount(limit),
    maxRetries: 0,
    tools: {
      scan_env_secrets: tool({
        inputSchema: empty,
        execute: () => call("scan_env_secrets"),
      }),
      audit_wcag_route: tool({
        inputSchema: empty,
        execute: () => call("audit_wcag_route", { url: routes[0] }),
      }),
      propose_a11y_patch: tool({ inputSchema: empty, needsApproval: true }),
    },
  });
  const result = await agent.generate({
    prompt:
      "Scan project, audit preview, request a review for the unnamed fixture icon.",
  });
  const requested = result.content.some(
    (c) =>
      c.type === "tool-approval-request" &&
      c.toolCall.toolName === "propose_a11y_patch",
  );
  const reads = result.steps.flatMap((s) => s.toolResults).map((t) => t.output);
  if (
    !requested ||
    reads.length !== 2 ||
    result.steps.some((s) => s.content.some((c) => c.type === "tool-error"))
  )
    throw Error("Incomplete audit");
  if (
    reads.some(
      (r) =>
        r.violationCount ||
        r.errors ||
        (Array.isArray(r.findings) && r.findings.length),
    )
  )
    process.exitCode = 1;
  const { diff, digest } = await proposal();
  console.log(
    "Test provider · SDK steps",
    result.steps.length,
    "/",
    limit,
    "· synthetic JSX fixture\n" + diff,
  );
  const decision = await review(requested, ask, async () => {
    const approved = await connect(digest);
    try {
      const r = await approved.callTool({
        name: "propose_a11y_patch",
        arguments: {},
      });
      if (
        r.isError ||
        !z.object({ status: z.literal("saved") }).safeParse(r.structuredContent)
          .success
      )
        throw Error("No patch saved");
    } finally {
      await approved.close();
    }
  });
  console.log("propose_a11y_patch ·", decision);
} finally {
  await client.close();
}
