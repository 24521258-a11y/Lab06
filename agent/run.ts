import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { scan } from "../packages/mcp-audit-server/scan";
import { browserAudit } from "./browser";
import { review, reviewer, scripted } from "./loop";

const path = new URL("../qa-review.diff", import.meta.url);
const diff = `--- a/tests/fixtures/bad.fixture
+++ b/tests/fixtures/bad.fixture
@@ -4 +4 @@
-<button><Icon /></button>;
+<button aria-label="Open"><Icon /></button>;
`;
async function ask() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (
      (await rl.question("Save only qa-review.diff? Type APPROVE: ")) ===
      "APPROVE"
    );
  } finally {
    rl.close();
  }
}
const { snapshot, ...stats } = await browserAudit();
const fixture = await scan("audit_wcag_buttons", "tests/fixtures/bad.fixture");
const report = {
  ...stats,
  ariaLines: snapshot.split("\n").length,
  source: (await scan("audit_wcag_buttons")).findings,
  risks: (await scan("check_env_leaks")).findings.length,
  fixture: fixture.findings,
};
console.log(JSON.stringify(report, null, 2));
if (!fixture.findings.some((x) => x.line === 4 && x.rule === "missing-name"))
  throw Error("Fixture changed");
const result = await reviewer(scripted(), async () => report).generate({
  prompt: "Check feed and synthetic unnamed icon button.",
});
const requested = result.content.some(
  (c) =>
    c.type === "tool-approval-request" &&
    c.toolCall.toolName === "saveProposal",
);
console.log(
  "Test adapter · steps",
  result.steps.length,
  "\nSYNTHETIC TEST FIXTURE · icon lacks an accessible name\n" + diff,
);
const decision = await review(requested, ask, () =>
  writeFile(path, diff, { flag: "wx" }),
);
console.log({ decision });
if (decision === "saved" && (await readFile(path, "utf8")) !== diff)
  throw Error("Review artifact mismatch");
const after = await scan("audit_wcag_buttons", "tests/fixtures/bad.fixture");
if (JSON.stringify(after) !== JSON.stringify(fixture))
  throw Error("Unexpected source change");
console.log("Verified fixture unchanged");
if (
  !requested ||
  stats.errors ||
  stats.unnamed ||
  report.risks ||
  report.source.length
)
  process.exitCode = 1;
