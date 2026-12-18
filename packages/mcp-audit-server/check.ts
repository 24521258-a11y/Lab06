import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { names } from "./scan";
const client = new Client({ name: "lab-check", version: "1.0.0" });
try {
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["--import", "tsx", "packages/mcp-audit-server/index.ts"],
    }),
  );
  for (const name of names) {
    const result = await client.callTool({
      name,
      arguments: process.argv[2] ? { path: process.argv[2] } : {},
    });
    console.log(
      name,
      JSON.stringify(
        { isError: result.isError, result: result.structuredContent },
        null,
        2,
      ),
    );
    if (result.isError) process.exitCode = 1;
  }
} finally {
  await client.close();
}
