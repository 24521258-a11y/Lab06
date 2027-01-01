import { test, expect } from "@playwright/test";
test("rounds update streak, standings, stories and reset on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByRole("link", { name: "Man Dan FC" }).click();
  const strip = page.getByRole("region", { name: /Tình hình/ });
  await expect(strip).toContainText("3 trận");
  const next = page.getByRole("button", { name: "Vòng tiếp" });
  await next.press("Enter");
  await expect(strip).toContainText("4 trận");
  await expect(strip).toContainText("-2 điểm");
  await expect(page.getByRole("row", { name: /Man Dan/ })).toContainText(
    "6Man Dan FC",
  );
  await expect(page.getByText("Minh Quân")).toBeVisible();
  await next.click();
  await expect(strip).toContainText("0 trận");
  await page.getByRole("button", { name: "Vòng 4", exact: true }).click();
  await expect(page.getByText("Bảo An")).toBeVisible();
  await expect(strip).toContainText("0 trận");
  await next.click();
  await expect(next).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("button", { name: /Đặt lại/ }).click();
  await expect(strip).toContainText("3 trận");
  await page.getByRole("link", { name: "Bảng tin" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Nhật ký thi đấu",
  );
});
test("automatic updates stop on pause", async ({ page }) => {
  await page.clock.install();
  await page.goto("/?view=table");
  await page.getByRole("button", { name: /Tự chạy/ }).click();
  await page.clock.fastForward(8100);
  await expect(page.getByText("4 trận")).toBeVisible();
  await page.getByRole("button", { name: /Tạm dừng/ }).click();
  await page.clock.fastForward(9000);
  await expect(page.getByText("4 trận")).toBeVisible();
});
