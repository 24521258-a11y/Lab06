import { it, expect } from "vitest";
import { registration, credentials } from "../../apps/web/src/lib/schema";
it("checks email and stronger registration password", () => {
  const login = { email: "demo@example.org", password: "short" };
  expect(credentials.safeParse(login).success).toBe(true);
  expect(registration.safeParse(login).success).toBe(false);
  expect(credentials.safeParse({ ...login, email: "x" }).success).toBe(false);
  expect(
    registration.safeParse({ ...login, password: "x".repeat(8) }).success,
  ).toBe(true);
});
