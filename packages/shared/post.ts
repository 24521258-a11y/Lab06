import { MediaUrl } from "./media";
import { z } from "zod";
export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().trim().min(1).max(500),
  mediaUrl: MediaUrl,
  createdAt: z.iso.datetime(),
});
export type Post = z.infer<typeof PostSchema>;
