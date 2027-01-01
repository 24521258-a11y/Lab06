import { supportedUri } from "./database";
import mongoose, { Schema, model } from "mongoose";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { S3Client } from "@aws-sdk/client-s3";
import Pusher from "pusher";
import { z } from "zod";
import { api } from "./app";
import { storage, type Ticket } from "./storage";
import { PostSchema } from "../../../packages/shared/post";

const local = process.env.LAB_LOCAL === "true";
if (
  local &&
  (process.env.NODE_ENV === "production" ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099" ||
    process.env.MONGO_URI !== "mongodb://127.0.0.1:27066/lab06" ||
    process.env.S3_BUCKET !== "lab06")
)
  throw Error("Local services must use the isolated lab configuration");
if (!local && process.env.FIREBASE_AUTH_EMULATOR_HOST)
  throw Error("Refusing emulator tokens outside local mode");
const required = z.string().trim().min(1);
const env = z
  .object({
    MONGO_URI: required.refine(supportedUri),
    S3_BUCKET: required,
    AWS_REGION: required,
    CDN_BASE_URL: local
      ? z.literal("http://127.0.0.1:9060")
      : z.url({ protocol: /^https$/ }),
  })
  .parse(process.env);
const cdn = new URL(env.CDN_BASE_URL);
if (
  cdn.pathname !== "/" ||
  cdn.search ||
  cdn.hash ||
  cdn.username ||
  cdn.password
)
  throw Error("Use a bare HTTPS CDN origin");
const p = process.env;
const realtime = p.PUSHER_APP_ID
  ? new Pusher({
      appId: p.PUSHER_APP_ID,
      key: required.parse(p.PUSHER_KEY),
      secret: required.parse(p.PUSHER_SECRET),
      cluster: required.parse(p.PUSHER_CLUSTER),
      useTLS: true,
      timeout: 3000,
    })
  : null;
const auth = getAuth(
  local ? initializeApp({ projectId: "demo-lab06" }) : initializeApp(),
);
const client = new S3Client({
  region: env.AWS_REGION,
  ...(local
    ? {
        endpoint: cdn.origin,
        forcePathStyle: true,
        credentials: {
          accessKeyId: required.parse(p.LAB_ACCESS_ID),
          secretAccessKey: required.parse(p.LAB_STORAGE_KEY),
        },
      }
    : {}),
  requestChecksumCalculation: "WHEN_REQUIRED",
});
const postSchema = new Schema(
  {
    _id: { type: String, required: true },
    authorUid: { type: String, required: true },
    username: { type: String, required: true },
    caption: { type: String, required: true },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true, strict: "throw" },
);
postSchema.index({ createdAt: -1, _id: -1 });
const Post = model("Post", postSchema);
const Upload = model(
  "Upload",
  new Schema<Ticket>({
    uid: String,
    key: String,
    mimeType: String,
    size: Number,
    uploadId: { type: String, unique: true },
    expires: { type: Date, expires: 0 },
  }),
);
function serialize(row: unknown) {
  return PostSchema.parse(JSON.parse(JSON.stringify(row)));
}
const app = api({
  cdn: local ? cdn.origin + "/lab06" : cdn.origin,
  ...storage(client, env.S3_BUCKET),
  verify: async (token) => (await auth.verifyIdToken(token)).uid,
  save: (t) => Upload.create(t),
  find: async (uploadId) => Upload.findOne({ uploadId }).lean(),
  list: async () =>
    (await Post.find().sort({ createdAt: -1, _id: -1 }).limit(20).lean()).map(
      serialize,
    ),
  create: async (row) => serialize(await Post.create(row)),
  broadcast: async (post) => realtime?.trigger("posts", "inserted", post),
});
try {
  await mongoose.connect(env.MONGO_URI);
  await Promise.all([Post.init(), Upload.init()]);
  app.listen(3000, "127.0.0.1", () => console.log("API 127.0.0.1:3000"));
} catch {
  console.error("Database unavailable");
  process.exitCode = 1;
  await mongoose.disconnect();
}
