import { it, expect, vi } from "vitest";
import request from "supertest";
import { api, type Services } from "../../apps/api/src/app";
import { issue } from "../../apps/api/src/storage";
const meta = { mimeType: "image/png", size: 300 } as const;
const ticket = issue("u", meta);
const body = { uploadId: ticket.uploadId, caption: "test" };
const paths = ["/api/v2/media/sign", "/api/v2/posts"];
function fixture(overrides: Partial<Services> = {}) {
  const services: Services = {
    verify: async (t) => {
      if (t !== "valid") throw Error();
      return "u";
    },
    save: async () => {},
    sign: async () => "https://example.org/put",
    verified: async () => true,
    find: async () => ticket,
    create: async (post) => ({ ...post, createdAt: new Date().toISOString() }),
    list: async () => [],
    broadcast: async () => {},
    cdn: "https://example.org",
    ...overrides,
  };
  return request(api(services));
}
it.each(paths)("rejects absent and bad tokens %s", async (path) => {
  await fixture().post(path).expect(401);
  await fixture().post(path).auth("bad", { type: "bearer" }).expect(401);
});
it.each([
  {},
  { ...meta, mimeType: "image/svg+xml" },
  ...[-1, 0, 0.1, 5242881, "1"].map((size) => ({ ...meta, size })),
])("invalid %j", async (data) => {
  await fixture()
    .post(paths[0])
    .auth("valid", { type: "bearer" })
    .send(data)
    .expect(400);
});
it("accepts metadata then creates only from server ticket", async () => {
  const save = vi.fn();
  const r = await fixture({ save })
    .post(paths[0])
    .auth("valid", { type: "bearer" })
    .send(meta)
    .expect(200);
  const t = save.mock.calls[0][0];
  expect(t.uid).toBe("u");
  const pub = await fixture({ find: async () => t })
    .post(paths[1])
    .auth("valid", { type: "bearer" })
    .send({ ...body, uploadId: r.body.uploadId })
    .expect(201);
  expect(pub.body.mediaUrl).toBe("https://example.org/" + t.key);
  expect(pub.body.authorUid).toBe("u");
  await fixture().get(paths[1]).expect(200, []);
});
it("rejects forged origin, ownership, missing object and expiry", async () => {
  const post = (s: Partial<Services> = {}) =>
    fixture(s).post(paths[1]).auth("valid", { type: "bearer" });
  await post()
    .send({ ...body, mediaUrl: "https://example.org", authorUid: "spoof" })
    .expect(400);
  await post({ find: async () => ({ ...ticket, uid: "other" }) })
    .send(body)
    .expect(403);
  await post({ verified: async () => false })
    .send(body)
    .expect(409);
  await post({ find: async () => ({ ...ticket, expires: new Date(0) }) })
    .send(body)
    .expect(409);
  await post({
    create: async () => {
      throw Error("internal detail");
    },
  })
    .send(body)
    .expect(500, { error: "Service failure" });
});
import { supportedUri } from "../../apps/api/src/database";
it("blocks unsupported MongoDB driver configurations", () => {
  const db = "mongodb://127.0.0.1/lab06";
  expect(supportedUri(db)).toBe(true);
  expect(supportedUri("mongodb+srv://example.org/db")).toBe(false);
  for (const arg of [
    "TIMEOUTMS=1",
    "authMechanism=MONGODB-OIDC",
    "timeout%4DS=5",
  ])
    expect(supportedUri(db + "?tls=true&" + arg)).toBe(false);
});
