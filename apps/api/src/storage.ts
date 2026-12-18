import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import type { Meta } from "../../../packages/shared/media";

export function issue(uid: string, meta: Meta) {
  const uploadId = randomUUID();
  return {
    ...meta,
    uid,
    uploadId,
    key: "evidence/" + uploadId,
    expires: new Date(Date.now() + 10 * 60_000),
  };
}
export type Ticket = ReturnType<typeof issue>;
export function signature(bytes: Uint8Array, mime: Meta["mimeType"]) {
  const hex = Buffer.from(bytes).toString("hex");
  if (mime === "image/png") return hex.startsWith("89504e470d0a1a0a");
  if (mime === "image/jpeg") return hex.startsWith("ffd8ff");
  return hex.startsWith("52494646") && hex.slice(16, 24) === "57454250";
}
export function storage(client: S3Client, Bucket: string) {
  return {
    sign(t: Ticket) {
      const command = new PutObjectCommand({
        Bucket,
        Key: t.key,
        ContentType: t.mimeType,
        ContentLength: t.size,
        IfNoneMatch: "*",
      });
      return getSignedUrl(client, command, {
        expiresIn: 120,
        signableHeaders: new Set([
          "content-type",
          "content-length",
          "if-none-match",
        ]),
      });
    },
    async verified(t: Ticket) {
      const params = { Bucket, Key: t.key };
      try {
        const info = await client.send(new HeadObjectCommand(params));
        if (
          info.ContentLength !== t.size ||
          info.ContentType !== t.mimeType ||
          !info.ETag
        )
          return false;
        const result = await client.send(
          new GetObjectCommand({
            ...params,
            Range: "bytes=0-11",
            IfMatch: info.ETag,
          }),
        );
        if (!result.Body || result.$metadata.httpStatusCode !== 206) {
          await result.Body?.transformToWebStream().cancel();
          return false;
        }
        return signature(await result.Body.transformToByteArray(), t.mimeType);
      } catch (error) {
        if (
          error instanceof Error &&
          ["NotFound", "NoSuchKey", "PreconditionFailed"].includes(error.name)
        )
          return false;
        throw error;
      }
    },
  };
}
