import { it, expect, vi, afterEach } from "vitest";
import { publish } from "../../apps/web/src/lib/upload";
afterEach(() => {
  vi.unstubAllGlobals();
});
it.each(["sign", "upload", "post", "success"])(
  "handles stage %s",
  async (stage) => {
    const uploadId = crypto.randomUUID();
    const file = new File(["abc"], "demo.png", { type: "image/png" });
    const send = vi.fn(async () => {
      if (stage === "upload") throw Error();
    });
    const post = {
      _id: uploadId,
      authorUid: "a",
      username: "a",
      caption: "test",
      mediaUrl: "https://example.org/a",
      createdAt: new Date().toISOString(),
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json(
          { uploadId, uploadUrl: "https://example.org/put" },
          { status: stage === "sign" ? 401 : 200 },
        ),
      )
      .mockResolvedValueOnce(
        Response.json(post, { status: stage === "post" ? 500 : 201 }),
      );
    vi.stubGlobal("fetch", fetch);
    const result = publish("test", file, "test", vi.fn(), send);
    if (stage === "success") await expect(result).resolves.toEqual(post);
    else await expect(result).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(
      ["sign", "upload"].includes(stage) ? 1 : 2,
    );
  },
);
it("rejects arbitrary insecure upload targets", async () => {
  const { Signed } = await import("../../packages/shared/media");
  for (const uploadUrl of [
    "http://example.org/put",
    "http://127.0.0.1:9060/lab06/evidence/test",
    "https://user@example.org/put",
  ]) {
    expect(
      Signed.safeParse({ uploadId: crypto.randomUUID(), uploadUrl }).success,
    ).toBe(false);
  }
});
