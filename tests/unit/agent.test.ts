import { it, expect, vi } from "vitest";
import { review, reviewer, scripted, limit } from "../../agent/loop";
import { allowed, browserAudit } from "../../agent/browser";
it("SDK stops at the limit", async () => {
  const read = vi.fn(async () => ({}));
  const result = await reviewer(scripted(true), read).generate({
    prompt: "test",
  });
  expect(result.steps).toHaveLength(limit);
  expect(read).toHaveBeenCalledTimes(15);
});
it("stops for approval even after tool error", async () => {
  const result = await reviewer(scripted(), async () => {
    throw Error("fixture");
  }).generate({ prompt: "test" });
  expect(result.steps[0].content.some((c) => c.type === "tool-error")).toBe(
    true,
  );
  expect(result.content.some((c) => c.type === "tool-approval-request")).toBe(
    true,
  );
});
it("denies absent or rejected approval", async () => {
  const write = vi.fn(async () => {});
  await review(false, async () => true, write);
  await review(true, async () => false, write);
  expect(write).not.toHaveBeenCalled();
  await review(true, async () => true, write);
  expect(write).toHaveBeenCalledOnce();
});
it("blocks alternate paths and origins before launch", async () => {
  expect(allowed("http://127.0.0.1:4173/")).toBe(true);
  for (const url of [
    "http://127.0.0.1:4173/admin",
    "http://localhost/",
    "file:///tmp",
  ])
    await expect(browserAudit(url)).rejects.toThrow("Origin denied");
});
