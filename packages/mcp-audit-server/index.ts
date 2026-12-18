import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { names, input, output, scan } from "./scan";
const server = new McpServer({ name: "lab06", version: "1.0.0" });
for (const name of names)
  server.registerTool(
    name,
    {
      description:
        name === names[0]
          ? "Check source and ignore rules without exposing values"
          : "Check JSX button semantics (heuristic)",
      inputSchema: input,
      outputSchema: output,
      annotations: { readOnlyHint: true },
    },
    async ({ path }) => {
      try {
        const data = await scan(name, path);
        return {
          isError: data.findings.length > 0,
          structuredContent: data,
          content: [{ type: "text", text: JSON.stringify(data) }],
        };
      } catch {
        console.error("Scan rejected");
        return {
          isError: true,
          structuredContent: {
            scanned: 0,
            findings: [
              { file: "scope", line: 0, rule: "invalid-or-unavailable" },
            ],
          },
          content: [{ type: "text", text: "Invalid or unavailable source" }],
        };
      }
    },
  );
await server.connect(new StdioServerTransport());
