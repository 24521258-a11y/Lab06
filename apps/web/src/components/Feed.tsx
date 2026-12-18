import { useState, useId } from "react";
import {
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
  mediaUrl: new URL("/ridge.svg", location.href).href,
  caption: i
    ? "Góc nhìn thứ hai từ khu vực tháp quan sát."
    : "Phút 12:40 · Đội Lam đổi hướng qua sườn núi phía đông, ngay trước khi vòng bo thu hẹp.",
}));
export interface StoryProps {
  title: string;
  time: string;
  icon: typeof Flag;
}
const stories: StoryProps[] = [
  { title: "Vào trận", time: "00:00", icon: Flag },
  { title: "Chọn vị trí", time: "03:15", icon: Map },
  { title: "Giao tranh", time: "08:02", icon: Crosshair },
  { title: "Thu vòng bo", time: "12:40", icon: Timer },
];
export function StoriesStrip() {
  return (
    <section aria-label="Mốc trận đấu minh họa" className="stories">
      {stories.map(({ title, time, icon: Icon }) => (
        <div key={time}>
          <Icon />
          <div>
            <small>{time}</small>
            <b>{title}</b>
          </div>
        </div>
      ))}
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
export function EvidenceUploadForm() {
  const id = useId();
  const [notice, say] = useState("");
  return (
    <aside>
      <h2>Đăng ảnh trận đấu</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const file = new FormData(e.currentTarget).get("media");
          say(
            file instanceof File && file.size
              ? "Demo · Chưa kết nối lưu trữ."
              : "Hãy chọn ảnh.",
          );
        }}
      >
        <label className="drop" htmlFor={id}>
          <ImagePlus />
          <b>Chọn ảnh</b>
          <small>JPEG, PNG, WebP · Tối đa 5 MB</small>
          <input
            id={id}
            type="file"
            name="media"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <label htmlFor={id + "c"}>Chú thích</label>
        <textarea
          name="caption"
          id={id + "c"}
          maxLength={500}
          rows={3}
          placeholder="Điều gì xảy ra trong trận?"
        />
        <button className="primary">
          Đăng bài <ArrowUpRight size={18} />
        </button>
        {notice && <p role="alert">{notice}</p>}
      </form>
    </aside>
  );
}
export function Feed() {
  const { posts, error } = useSocialFeed(demo);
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
        <PostStream posts={posts} />
        <EvidenceUploadForm />
      </div>
    </>
  );
}
