import { test, expect } from "@playwright/test";
import { inspect, withBrowser } from "../../agent/browser";
test("finds unnamed button and closes on exception", async () => {
  let closed = false;
  await expect(
    withBrowser(async (ctx) => {
      ctx.on("close", () => {
        closed = true;
      });
      const page = ctx.pages()[0];
      await page.setContent("<button></button>");
      expect((await inspect(page)).unnamed).toBe(1);
      throw Error("fixture failure");
    }),
  ).rejects.toThrow("fixture failure");
  expect(closed).toBe(true);
});
