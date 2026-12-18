import { it, expect, vi } from "vitest";
import { merge, listen } from "../../apps/web/src/hooks/useSocialFeed";
const post = {
  _id: "a",
  authorUid: "a",
  username: "test",
  mediaUrl: "https://example.org/demo",
  caption: "a",
  createdAt: new Date().toISOString(),
};
it("deduplicates local, burst and delayed GET, rejects invalid events", () => {
  const first = merge([], post);
  expect(merge(first, post)).toBe(first);
  expect(merge(first, {})).toBe(first);
  const burst = ["b", "c", "b"].reduce(
    (rows, _id) => merge(rows, { ...post, _id }),
    first,
  );
  const delayed = merge(merge(burst, post, true), { ...post, _id: "d" }, true);
  expect(delayed.map((x) => x._id)).toEqual(["c", "b", "a", "d"]);
});
it("removes listeners and disconnects", () => {
  const channel = { bind: vi.fn(), unbind_all: vi.fn() };
  const client = {
    subscribe: () => channel,
    unsubscribe: vi.fn(),
    disconnect: vi.fn(),
    connection: { bind: vi.fn(), unbind: vi.fn() },
  };
  const off = listen(
    client as unknown as Parameters<typeof listen>[0],
    vi.fn(),
    vi.fn(),
  );
  off();
  for (const fn of [
    client.disconnect,
    client.unsubscribe,
    channel.unbind_all,
    client.connection.unbind,
  ])
    expect(fn).toHaveBeenCalledOnce();
});
