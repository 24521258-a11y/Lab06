import { test, expect } from "@playwright/test";
test("invalid upload", async ({ page }) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "demo.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("demo"),
  });
  await page.getByText("Đăng bài").click();
  await expect(page.getByRole("alert")).toContainText("JPEG");
  if (process.env.SHOTS)
    await page.screenshot({ path: "docs/screenshots/ex-1.2-validation.png" });
});
test("SYNTHETIC TEST FIXTURE: failed storage PUT releases submit", async ({
  page,
}) => {
  await page.route("**/lib/auth.ts*", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: 'export const auth={currentUser:{getIdToken:async()=>"fixture"}}',
    }),
  );
  await page.route("**/*firebase_auth.js*", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: "export const onAuthStateChanged=()=>()=>{},signOut=null,signInWithEmailAndPassword=null,createUserWithEmailAndPassword=null",
    }),
  );
  await page.route("**/hooks/useSocialFeed.ts*", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: "export const live=true,useSocialFeed=()=>({posts:[]})",
    }),
  );
  await page.route("**/api/v2/media/sign", (r) =>
    r.fulfill({
      json: {
        uploadId: crypto.randomUUID(),
        uploadUrl: "https://example.org/put",
      },
    }),
  );
  let release!: () => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  let size = 0;
  await page.route("https://example.org/put", async (r) => {
    await wait;
    size = r.request().postDataBuffer()?.length ?? 0;
    return r.fulfill({
      status: 503,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "demo.png",
    mimeType: "image/png",
    buffer: Buffer.from("abc"),
  });
  await page.getByLabel("Chú thích").fill("test");
  const send = page.getByText("Đăng bài");
  await send.click();
  const pending = page.getByRole("article", { name: "Đang đăng" });
  await expect(pending).toBeVisible();
  await expect(send).toBeDisabled();
  release();
  await expect(pending).toHaveCount(0);
  await expect(page.getByRole("alert")).toContainText("Chưa xác nhận");
  expect(size).toBe(3);
  await expect(send).toBeEnabled();
});
