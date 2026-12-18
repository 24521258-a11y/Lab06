import { test, expect } from "@playwright/test";
test("demo keyboard and validation", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Đăng nhập" });
  await open.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  if (process.env.SHOTS)
    await page.screenshot({ path: "docs/screenshots/ex-0.1-login.png" });
  await dialog.getByText("Đăng ký").press("Enter");
  await dialog.getByLabel("Email").fill("sai");
  await dialog.getByLabel("Mật khẩu").press("Enter");
  await expect(dialog.getByRole("alert")).toContainText("Email");
  if (process.env.SHOTS)
    await page.screenshot({ path: "docs/screenshots/ex-0.1-register.png" });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

// SYNTHETIC TEST FIXTURE: replace public SDK module in Vite dev only.
test("StrictMode balances observers and typing does not resubscribe", async ({
  page,
}) => {
  await page.route("**/lib/auth.ts*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export const auth = {}",
    }),
  );
  await page.route("**/*firebase_auth.js*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
 export function onAuthStateChanged(_,callback){
 const d=document.documentElement.dataset
 d.setup=String(Number(d.setup||0)+1)
 callback(null)
 return ()=>{d.closed=String(Number(d.closed||0)+1)}
 }
 export const createUserWithEmailAndPassword=null, signOut=null, signInWithEmailAndPassword=null
 `,
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.getByLabel("Email").pressSequentially("test@example.org");
  await expect(page.locator("html")).toHaveAttribute("data-setup", "2");
  await expect(page.locator("html")).toHaveAttribute("data-closed", "1");
});
