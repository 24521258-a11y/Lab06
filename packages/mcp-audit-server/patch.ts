import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { scan } from "./scan";

const fixture = "tests/fixtures/bad.fixture";
const original = "<button><Icon /></button>;";
export async function proposal() {
  const { findings } = await scan("audit_wcag_buttons", fixture);
  const issue = findings.find((x) => x.rule === "missing-name");
  if (!issue) throw Error("No supported finding");
  const source = await readFile(
    new URL("../../" + fixture, import.meta.url),
    "utf8",
  );
  const n = issue.line;
  if (source.split("\n")[n - 1] !== original) throw Error("Unsupported JSX");
  const before = "<div onClick={run}>Open</div>;";
  const after = "<button onClick={toggleLike}>Like</button>;";
  if (source.split("\n")[n - 2] !== before || source.split("\n")[n] !== after)
    throw Error("Unsupported context");
  const diff = `--- a/${fixture}
+++ b/${fixture}
@@ -${n - 1},3 +${n - 1},3 @@
 ${before}
-${original}
+${original.replace("<button>", '<button aria-label="Open">')}
 ${after}
`;
  return {
    diff,
    digest: createHash("sha256").update(source).update(diff).digest("hex"),
  };
}
// The host passes one approval for an exact source and diff via a fresh child.
// The model has no shell, environment control or write destination argument.
export function patchTool(
  grant: string | undefined,
  save = (diff: string) =>
    writeFile(new URL("../../qa-review.diff", import.meta.url), diff, {
      flag: "wx",
    }),
) {
  return async () => {
    const { diff, digest } = await proposal();
    const approved = grant === digest;
    grant = undefined;
    if (approved) await save(diff);
    return { diff, status: approved ? "saved" : "review-required" };
  };
}
