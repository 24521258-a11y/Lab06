import { localLab } from "../lib/mode";
import { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { PostSchema, type Post } from "../../../../packages/shared/post";
export const live = localLab || import.meta.env.VITE_LIVE_FEED === "true";
export function merge(rows: Post[], raw: unknown, append = false) {
  const p = PostSchema.safeParse(raw);
  if (!p.success || rows.some((x) => x._id === p.data._id)) return rows;
  return append ? [...rows, p.data] : [p.data, ...rows];
}
type Client = Pick<
  Pusher,
  "subscribe" | "unsubscribe" | "disconnect" | "connection"
>;
export function listen(
  p: Client,
  receive: (value: unknown) => void,
  error: () => void,
) {
  const channel = p.subscribe("posts");
  channel.bind("inserted", receive);
  channel.bind("pusher:subscription_error", error);
  p.connection.bind("error", error);
  return () => {
    channel.unbind_all();
    p.connection.unbind("error", error);
    p.unsubscribe("posts");
    p.disconnect();
  };
}
export function useSocialFeed(sample: Post[]) {
  const [posts, set] = useState(live ? [] : sample);
  const [error, fail] = useState("");
  function insert(raw: unknown) {
    if (!PostSchema.safeParse(raw).success)
      return fail("Đã bỏ qua một sự kiện sai định dạng.");
    set((old) => merge(old, raw));
  }
  useEffect(() => {
    if (!live) return;
    const controller = new AbortController();
    const key = import.meta.env.VITE_PUSHER_KEY,
      cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    const bus = localLab
      ? new BroadcastChannel("lab06-local-posts")
      : undefined;
    if (bus) bus.onmessage = (event) => insert(event.data);
    const off =
      key && cluster
        ? listen(new Pusher(key, { cluster }), insert, () =>
            fail("Gián đoạn cập nhật trực tiếp."),
          )
        : undefined;
    fetch("/api/v2/posts", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const list = PostSchema.array().parse(await r.json());
        if (!controller.signal.aborted)
          set((old) => list.reduce((a, x) => merge(a, x, true), old));
      })
      .catch(() => {
        if (!controller.signal.aborted)
          fail("Không tải được bảng tin. Hãy tải lại trang.");
      });
    return () => {
      controller.abort();
      bus?.close();
      off?.();
    };
  }, []);
  function publishConfirmed(post: Post) {
    insert(post);
    if (localLab) {
      const bus = new BroadcastChannel("lab06-local-posts");
      bus.postMessage(post);
      bus.close();
    }
  }
  return { posts, error, insert: publishConfirmed };
}
