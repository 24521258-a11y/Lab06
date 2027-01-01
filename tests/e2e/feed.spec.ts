import { test, expect } from "@playwright/test";
test("keyboard, sharing and narrow screens", async ({ page, context }) => {
  const issues: string[] = [];
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) issues.push(m.text());
  });
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/");
  const card = page.getByRole("article").first();
  await expect(page.getByRole("article")).toHaveCount(2);
  for (const name of [/Thích/, /Đánh dấu/, /Chia sẻ/]) {
    const button = card.getByRole("button", { name });
    await button.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "true");
  }
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "#demo-0",
  );
  if (process.env.SHOTS)
    await page.screenshot({
      path: "docs/screenshots/ex-0.2-feed.png",
      fullPage: true,
    });
  await page.setViewportSize({ width: 375, height: 810 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  expect(issues).toEqual([]);
});
test("stories cycle in both directions using keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mốc trước" }).press("Enter");
  await expect(
    page.getByRole("button", { name: /Thu vòng bo/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Mốc sau" }).press("Space");
  await expect(page.getByRole("button", { name: /Vào trận/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
