import express, { type ErrorRequestHandler } from "express";
import { Publish, Sign } from "../../../packages/shared/media";
import type { Post } from "../../../packages/shared/post";
import { issue, type Ticket } from "./storage";

export interface Services {
  verify(token: string): Promise<string>;
  sign(ticket: Ticket): Promise<string>;
  save(ticket: Ticket): Promise<unknown>;
  find(id: string): Promise<Ticket | null>;
  verified(ticket: Ticket): Promise<boolean>;
  create(post: Omit<Post, "createdAt">): Promise<Post>;
  list(): Promise<Post[]>;
  broadcast(post: Post): Promise<unknown>;
  cdn: string;
}
export function api(s: Services) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/api/v2/posts", async (_req, res) => {
    res.json(await s.list());
  });
  app.use(
    "/api/v2",
    async (req, res, next) => {
      const token = /^Bearer (\S+)$/i.exec(req.get("authorization") ?? "")?.[1];
      const uid = token && (await s.verify(token).catch(() => null));
      if (!uid) return res.status(401).json({ error: "Unauthorized" });
      res.locals.uid = uid;
      next();
    },
    express.json({ limit: "16kb" }),
  );
  app.post("/api/v2/media/sign", async (req, res) => {
    const meta = Sign.safeParse(req.body);
    if (!meta.success)
      return res.status(400).json({ error: "Invalid metadata" });
    const ticket = issue(res.locals.uid, meta.data);
    const uploadUrl = await s.sign(ticket);
    await s.save(ticket);
    res
      .set("Cache-Control", "no-store")
      .json({ uploadId: ticket.uploadId, uploadUrl });
  });
  app.post("/api/v2/posts", async (req, res) => {
    const body = Publish.safeParse(req.body);
    if (!body.success) return res.status(400).json({ error: "Invalid post" });
    const t = await s.find(body.data.uploadId);
    if (!t || t.uid !== res.locals.uid)
      return res.status(403).json({ error: "Forbidden" });
    if (t.expires.getTime() <= Date.now() || !(await s.verified(t)))
      return res.status(409).json({ error: "Unconfirmed upload" });
    const post = await s.create({
      _id: t.uploadId,
      authorUid: t.uid,
      username: "Thành viên",
      caption: body.data.caption,
      mediaUrl: s.cdn + "/" + t.key,
    });
    await s
      .broadcast(post)
      .catch(() => console.error("Realtime publish failed"));
    res.status(201).json(post);
  });
  const errors: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) return next(err);
    const code =
      err?.code === 11000 ? 409 : [400, 413].includes(err?.status) ? 400 : 500;
    res
      .status(code)
      .json({ error: code === 500 ? "Service failure" : "Request rejected" });
  };
  app.use(errors);
  return app;
}
