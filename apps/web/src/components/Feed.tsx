import { auth } from "../lib/auth";
import { Sign } from "../../../../packages/shared/media";
import { publish } from "../lib/upload";
import { useState, useId, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  CheckCheck,
  Share2,
  ImagePlus,
  ArrowUpRight,
  Map,
  Flag,
  Timer,
  Crosshair,
} from "lucide-react";
import type { Post } from "../../../../packages/shared/post";
import { live, useSocialFeed } from "../hooks/useSocialFeed";
const demo: Post[] = ["Đội Lam", "Đội Cam"].map((username, i) => ({
  _id: "demo-" + i,
  username,
  authorUid: "player-" + i,
  createdAt: "2026-12-18T0" + (6 - i) + ":12:00Z",
  mediaUrl: new URL(import.meta.env.BASE_URL + "ridge.svg", location.href).href,
  caption: i
    ? "Góc nhìn thứ hai từ khu vực tháp quan sát."
    : "Phút 12:40 · Đội Lam đổi hướng qua sườn núi phía đông, ngay trước khi vòng bo thu hẹp.",
}));
export interface StoryProps {
  title: string;
  time: string;
  icon: typeof Flag;
  note: string;
}
const stories: StoryProps[] = [
  {
    title: "Vào trận",
    time: "00:00",
    icon: Flag,
    note: "Hai đội xuất phát tại hai đầu bản đồ Ridge.",
  },
  {
    title: "Chọn vị trí",
    time: "03:15",
    icon: Map,
    note: "Đội Cam giữ tháp quan sát ở phía tây.",
  },
  {
    title: "Giao tranh",
    time: "08:02",
    icon: Crosshair,
    note: "Hai đội gặp nhau ở chân cầu phía bắc.",
  },
  {
    title: "Thu vòng bo",
    time: "12:40",
    icon: Timer,
    note: "Đội Lam đổi hướng sang sườn núi phía đông.",
  },
];
export function StoriesStrip() {
  const [index, select] = useState(0);
  function step(n: number) {
    select((i) => (i + n + stories.length) % stories.length);
  }
  return (
    <section
      aria-label="Mốc trận đấu minh họa"
      aria-roledescription="băng chuyền"
    >
      <div className="stories">
        {stories.map(({ title, time, icon: Icon }, i) => (
          <button
            key={time}
            aria-label={`${time} · ${title}`}
            type="button"
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            <Icon />
            <span>
              <small>{time}</small>
              <b>{title}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="story-reader">
        <button aria-label="Mốc trước" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <p aria-live="polite">
          {stories[index].time} · {stories[index].note}
        </p>
        <button aria-label="Mốc sau" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
export interface PostProps {
  post: Post;
}
export function EvidencePostCard({ post }: PostProps) {
  const [liked, like] = useState(false),
    [marked, mark] = useState(false),
    [shared, share] = useState(false);
  const [message, say] = useState("");
  async function copy() {
    if (shared) {
      share(false);
      say("");
      return;
    }
    const url = new URL(location.href);
    url.hash = post._id;
    try {
      await navigator.clipboard.writeText(url.href);
      share(true);
      say("Đã sao chép liên kết.");
    } catch {
      say("Trình duyệt không cho phép sao chép.");
    }
  }
  return (
    <article id={post._id}>
      <div className="by">
        <span>{post.username[0]}</span>
        <div>
          <b>{post.username}</b>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
              dateStyle: "short",
              timeStyle: "short",
            })}
          </time>
        </div>
        {!live && <small>Minh họa</small>}
      </div>
      <p>{post.caption}</p>
      <img src={post.mediaUrl} alt={post.caption} loading="lazy" />
      <footer>
        <button
          aria-label={"Thích bài của " + post.username}
          aria-pressed={liked}
          onClick={() => like((v) => !v)}
        >
          <Heart fill={liked ? "currentColor" : "none"} />
          Thích
        </button>
        <button
          aria-label={
            "Đánh dấu đã xem bài của " + post.username + " trên máy này"
          }
          aria-pressed={marked}
          onClick={() => mark((v) => !v)}
        >
          <CheckCheck />
          Đã xem
        </button>
        <button
          aria-label={"Chia sẻ bài của " + post.username}
          aria-pressed={shared}
          onClick={copy}
        >
          <Share2 />
          Chia sẻ
        </button>
      </footer>
      {marked && (
        <small>
          Chỉ đánh dấu trên máy này, chưa có xác minh của quản trị viên.
        </small>
      )}
      <small role="status">{message}</small>
    </article>
  );
}
export function PostStream({ posts }: { posts: Post[] }) {
  return (
    <section aria-label="Bảng tin">
      {posts.map((post) => (
        <EvidencePostCard key={post._id} post={post} />
      ))}
    </section>
  );
}
type Pending = { file: File; caption: string; id?: string; percent: number };
function PendingCard({ item }: { item: Pending }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(item.file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [item.file]);
  return (
    <article aria-label="Đang đăng" aria-busy="true">
      <b>
        {item.percent === 100
          ? "Đang xác nhận bài đăng"
          : "Đang tải ảnh · " + item.percent + "%"}
      </b>
      <p>{item.caption}</p>
      {src && <img src={src} alt={item.caption} />}
    </article>
  );
}
export function EvidenceUploadForm({
  insert,
  preview,
}: {
  insert: (p: Post) => void;
  preview: (p: Pending | null) => void;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [filename, name] = useState("");
  const [progress, report] = useState(0);
  const [success, done] = useState(false);
  const [notice, say] = useState("");
  return (
    <aside>
      <h2>Đăng ảnh trận đấu</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const form = e.currentTarget;
          const data = new FormData(form),
            file = data.get("media"),
            caption = String(data.get("caption") ?? "").trim();
          done(false);
          if (
            !(file instanceof File) ||
            !Sign.safeParse({ size: file.size, mimeType: file.type }).success
          )
            return say("Chọn ảnh JPEG, PNG hoặc WebP từ 1 byte đến 5 MB.");
          if (!caption) return say("Nhập chú thích.");
          if (!live || !auth)
            return say("Demo · Chưa kết nối dịch vụ đăng bài.");
          if (!auth.currentUser) return say("Vui lòng đăng nhập.");
          const draft: Pending = { file, caption, percent: 0 };
          preview(draft);
          setBusy(true);
          report(0);
          say("");
          try {
            const post = await publish(
              await auth.currentUser.getIdToken(),
              file,
              caption,
              (percent) => {
                report(percent);
                preview({ ...draft, percent });
              },
              undefined,
              (id) => {
                draft.id = id;
                preview({ ...draft });
              },
            );
            insert(post);
            form.reset();
            name("");
            done(true);
            say("Đã đăng bài.");
          } catch {
            say(
              "Chưa xác nhận được bài đăng. Kiểm tra bảng tin trước khi thử lại.",
            );
          } finally {
            preview(null);
            setBusy(false);
          }
        }}
      >
        <label className="drop" htmlFor={id}>
          <ImagePlus />
          <b>{filename || "Chọn ảnh"}</b>
          <small>JPEG, PNG, WebP · Tối đa 5 MB</small>
          <input
            id={id}
            type="file"
            disabled={busy}
            onChange={(e) => {
              name(e.target.files?.[0]?.name ?? "");
              say("");
            }}
            name="media"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <label htmlFor={id + "c"}>Chú thích</label>
        <textarea
          disabled={busy}
          name="caption"
          id={id + "c"}
          maxLength={500}
          rows={3}
          placeholder="Điều gì xảy ra trong trận?"
        />
        {busy && (
          <progress aria-label="Đã tải lên" value={progress} max={100} />
        )}
        <button disabled={busy} className="primary">
          Đăng bài <ArrowUpRight size={18} />
        </button>
        {notice && <p role={success ? "status" : "alert"}>{notice}</p>}
      </form>
    </aside>
  );
}
export function Feed() {
  const [pending, setPending] = useState<Pending | null>(null);
  const { posts, error, insert } = useSocialFeed(demo);
  return (
    <>
      <h1>Nhật ký thi đấu</h1>
      <p className="intro">
        Các mốc trận đấu minh họa ·{" "}
        {live ? "Bảng tin cộng đồng" : "Dữ liệu esports giả lập"}
      </p>
      <StoriesStrip />
      {error && <p role="alert">{error}</p>}
      <div className="layout">
        <div>
          {pending && !posts.some((p) => p._id === pending.id) && (
            <PendingCard item={pending} />
          )}
          {live && !pending && !posts.length && !error && (
            <p>Chưa có bài đăng.</p>
          )}
          <PostStream posts={posts} />
        </div>
        <EvidenceUploadForm insert={insert} preview={setPending} />
      </div>
    </>
  );
}
