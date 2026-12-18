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
export const Signed = z.object({
  uploadId: z.uuid(),
  uploadUrl: z.url({ protocol: /^https$/ }),
});
