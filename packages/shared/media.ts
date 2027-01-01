import { z } from "zod";
export const Sign = z.strictObject({
  mimeType: z.enum(["image/png", "image/jpeg", "image/webp"]),
  size: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024),
});
export type Meta = z.infer<typeof Sign>;
export const Publish = z.strictObject({
  uploadId: z.uuid(),
  caption: z.string().trim().min(1).max(500),
});
// The only HTTP exception is the isolated local S3 bucket in development.
const local =
  typeof window === "undefined"
    ? process.env.LAB_LOCAL === "true" && process.env.NODE_ENV !== "production"
    : import.meta.env.DEV &&
      import.meta.env.VITE_LAB_LOCAL === "true" &&
      location.hostname === "127.0.0.1";
export const MediaUrl = z.url().refine((value) => {
  const url = new URL(value);
  return (
    !url.username &&
    !url.password &&
    (url.protocol === "https:" ||
      (local &&
        url.origin === "http://127.0.0.1:9060" &&
        url.pathname.startsWith("/lab06/evidence/")))
  );
});
export const Signed = z.object({
  uploadId: z.uuid(),
  uploadUrl: MediaUrl,
});
