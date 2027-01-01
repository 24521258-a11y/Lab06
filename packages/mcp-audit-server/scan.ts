import { literalLines } from "./secrets";
import { lstat, readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import ignore from "ignore";
import ts from "typescript";
import { z } from "zod/v4";

const root = fileURLToPath(new URL("../../", import.meta.url));
export const input = z.strictObject({
  path: z.string().min(1).max(240).optional(),
});
export const output = z.object({
  scanned: z.number().int(),
  findings: z.array(
    z.object({ file: z.string(), line: z.number().int(), rule: z.string() }),
  ),
});
export const names = ["check_env_leaks", "audit_wcag_buttons"] as const;

// Enumerate from a fixed root. User input is only compared to existing names.
export async function scan(
  name: (typeof names)[number],
  target?: string,
  includeEnv = false,
) {
  const findings: z.infer<typeof output>["findings"] = [];
  const files: string[] = [],
    envs = [".env", ".env.local", "apps/web/.env.production"];
  let count = 0;
  async function walk(dir: string) {
    for (const item of await readdir(join(root, dir), {
      withFileTypes: true,
    })) {
      if (++count > 5000) throw Error();
      const f = dir ? dir + "/" + item.name : item.name;
      if (/^\.env($|\.)/.test(item.name) && item.name !== ".env.example")
        envs.push(f);
      if (item.isSymbolicLink()) continue;
      if (
        item.isDirectory() &&
        (dir ||
          ["apps", "packages", "agent", "tests", "config", ".github"].includes(
            f,
          )) &&
        !["node_modules", "dist", "coverage"].includes(item.name)
      )
        await walk(f);
      if (
        item.isFile() &&
        (f === ".env.example" ||
          (includeEnv &&
            (/^\.env($|\.)/.test(item.name) ||
              (/\.(json|ya?ml)$/.test(f) && !f.endsWith("lock.json")))) ||
          /\.[cm]?[jt]sx?$/.test(f) ||
          (target && /^tests\/fixtures\/[\w-]+\.fixture$/.test(f))) &&
        (!target || f === target)
      )
        files.push(f);
    }
  }
  await walk("");
  if (!files.length) throw Error();
  async function read(f: string) {
    const path = join(root, f);
    const stat = await lstat(path);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > 512000) throw Error();
    return readFile(path, "utf8");
  }
  if (name === names[0]) {
    let rules = ignore();
    try {
      rules = rules.add(await read(".gitignore"));
    } catch {
      findings.push({
        file: ".gitignore",
        line: 1,
        rule: "missing-or-unsafe-ignore",
      });
    }
    for (const file of new Set(envs))
      if (!rules.ignores(file))
        findings.push({ file, line: 1, rule: "environment-not-ignored" });
  }
  for (const file of files) {
    const text = await read(file);
    const add = (line: number, rule: string) =>
      findings.push({ file, line, rule });
    if (name === names[0]) {
      const env = /(^|\/)\.env($|\.)/.test(file);
      const lines = env ? new Set<number>() : literalLines(file, text);
      text.split("\n").forEach((s, i) => {
        if (
          lines.has(i + 1) ||
          (env &&
            /^\s*(?:export\s+)?[\w-]*(?:key|secret|token|password|uri|dsn)\s*=\s*[^#\s]/i.test(
              s,
            )) ||
          /(?:^|[^a-z0-9-])(?:api[_-]?key|secret(?:accesskey)?|token|password|private[_-]?key)["']?\s*[:=]\s*["'`][^"'`]{8,}["'`]|-----BEGIN (?:RSA )?PRIVATE KEY-----|AKIA[A-Z0-9]{16}|gh[pousr]_[a-zA-Z0-9]{30,}|VITE_\w*(?:SECRET|PRIVATE|PASSWORD)/i.test(
            s,
          )
        )
          add(i + 1, "credential-risk [masked]");
      });
      continue;
    }
    if (!/\.(tsx|jsx|fixture)$/.test(file)) continue;
    const src = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function visit(node: ts.Node) {
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = ts.isJsxElement(node) ? node.openingElement : node;
        const kind = tag.tagName.getText(src);
        const attrs = new Map(
          tag.attributes.properties
            .filter(ts.isJsxAttribute)
            .map((a) => [
              a.name.getText(src),
              a.initializer?.getText(src) ?? "",
            ]),
        );
        const line =
          src.getLineAndCharacterOfPosition(node.getStart(src)).line + 1;
        if (kind === "div" && attrs.has("onClick")) add(line, "clickable-div");
        if (kind === "button") {
          const label = ["aria-label", "aria-labelledby"].some((key) =>
            attrs.get(key)?.replace(/["'{}\s]/g, ""),
          );
          function named(c: ts.JsxChild): boolean {
            if (ts.isJsxText(c)) return Boolean(c.text.trim());
            if (ts.isJsxExpression(c))
              return (
                !!c.expression &&
                (!ts.isStringLiteral(c.expression) ||
                  !!c.expression.text.trim())
              );
            if (!ts.isJsxElement(c)) return false;
            return (
              !c.openingElement.attributes.properties.some(
                (a) =>
                  ts.isJsxAttribute(a) && a.name.getText(src) === "aria-hidden",
              ) && c.children.some(named)
            );
          }
          const textChild = ts.isJsxElement(node) && node.children.some(named);
          if (!label && !textChild) add(line, "missing-name");
          if (
            /toggle|like|verify|thích/i.test(node.getText(src)) &&
            !attrs.has("aria-pressed")
          )
            add(line, "missing-pressed");
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(src);
  }
  return { scanned: files.length, findings };
}
