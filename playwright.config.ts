import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:5173",
    launchOptions: process.env.LOCAL_CHROME
      ? { channel: "chrome" }
      : { channel: "chromium" },
  },
  webServer: { command: "npm run dev", url: "http://127.0.0.1:5173" },
});
