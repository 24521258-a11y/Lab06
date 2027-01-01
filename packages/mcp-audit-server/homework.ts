import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { routeAudit, routes } from "../../agent/browser";
import { scan } from "./scan";
import { patchTool } from "./patch";
const server = new McpServer({ name: "lab06-homework", version: "1.0.0" });
const empty = z.strictObject({});
const read = { readOnlyHint: true, openWorldHint: false };
async function run(work: () => Promise<Record<string, unknown>>) {
  try {
    const data = await work();
    return {
      structuredContent: data,
      content: [{ type: "text" as const, text: JSON.stringify(data) }],
    };
  } catch {
    console.error("QA request failed");
    return {
      isError: true,
      content: [
        { type: "text" as const, text: "Check scope, preview and files" },
      ],
    };
  }
}
server.registerTool(
  "scan_env_secrets",
  {
    description:
      "Scan project source and local env files, returning masked locations only",
    inputSchema: empty,
    annotations: read,
  },
  () => run(() => scan("check_env_leaks", undefined, true)),
);
server.registerTool(
  "audit_wcag_route",
  {
    description:
      "Check names, labels and heading order on the local production preview",
    inputSchema: z.strictObject({ url: z.enum(routes) }),
    annotations: read,
  },
  ({ url }) => run(() => routeAudit(url)),
);
const propose = patchTool(process.env.REVIEWED_DIFF_SHA256);
server.registerTool(
  "propose_a11y_patch",
  {
    description:
      "Propose a unified diff for the unnamed icon fixture. Only the interactive host can authorize creating qa-review.diff.",
    inputSchema: empty,
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
  () => run(propose),
);
await server.connect(new StdioServerTransport());
