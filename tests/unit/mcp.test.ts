import { it, expect } from "vitest";
import { input, names, scan } from "../../packages/mcp-audit-server/scan";
it("rejects invalid and unknown input", () => {
  for (const arg of [{ path: 0 }, { path: "" }, { dir: ".." }])
    expect(input.safeParse(arg).success).toBe(false);
});
it.each([
  "../README.md",
  "/etc/passwd",
  "apps/missing.ts",
  ".env",
  "https://localhost",
])("rejects %s", async (path) => {
  await expect(scan(names[0], path)).rejects.toThrow();
});
it("reports locations without contents", async () => {
  const file = "tests/fixtures/bad.fixture";
  const result = await scan(names[0], file);
  expect(result.findings[0]).toMatchObject({ file, line: 2 });
  expect(JSON.stringify(result)).not.toContain("SYNTHETIC_TEST_ONLY");
  expect((await scan(names[1], file)).findings.map((x) => x.line)).toEqual([
    3, 4, 5,
  ]);
  for (const name of names)
    expect((await scan(name, "tests/fixtures/good.fixture")).findings).toEqual(
      [],
    );
});
it("does not flag standard autocomplete attributes", async () => {
  expect(
    (await scan(names[0], "apps/web/src/components/Account.tsx")).findings,
  ).toEqual([]);
});
