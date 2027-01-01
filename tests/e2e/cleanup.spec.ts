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
      await page.setContent(
        "<h1>Feed</h1><h3>Post</h3><input><button></button>",
      );
      expect(await inspect(page)).toMatchObject({
        unnamed: 1,
        missingLabels: 1,
        headings: 1,
      });
      throw Error("fixture failure");
    }),
  ).rejects.toThrow("fixture failure");
  expect(closed).toBe(true);
});
