import { it, expect } from "vitest";
import { S3Client } from "@aws-sdk/client-s3";
import { storage, signature, issue } from "../../apps/api/src/storage";
it("signs locally with SYNTHETIC TEST FIXTURE, without network", async () => {
  const client = new S3Client({
    region: "us-east-1",
    credentials: { accessKeyId: "fixture", secretAccessKey: "fixture" },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  const url = new URL(
    await storage(client, "lab-fixture").sign(
      issue("user", { size: 50, mimeType: "image/png" }),
    ),
  );
  expect(url.searchParams.get("X-Amz-Expires")).toBe("120");
  expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe(
    "content-length;content-type;host;if-none-match",
  );
  expect(url.searchParams.has("x-amz-checksum-crc32")).toBe(false);
});
it("distinguishes three signatures and text", () => {
  expect(signature(Buffer.from("ffd8ff", "hex"), "image/jpeg")).toBe(true);
  expect(signature(Buffer.from("89504e470d0a1a0a", "hex"), "image/png")).toBe(
    true,
  );
  expect(signature(Buffer.from("RIFF1234WEBP"), "image/webp")).toBe(true);
  expect(signature(Buffer.from("fake"), "image/png")).toBe(false);
});
it("cancels a response that ignores Range before reading the body", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    cancel() {
      cancelled = true;
    },
  });
  const replies = [
    { ContentLength: 50, ContentType: "image/png", ETag: "fixture" },
    {
      $metadata: { httpStatusCode: 200 },
      Body: { transformToWebStream: () => stream },
    },
  ];
  const client = { send: async () => replies.shift() } as unknown as S3Client;
  expect(
    await storage(client, "lab-fixture").verified(
      issue("user", { size: 50, mimeType: "image/png" }),
    ),
  ).toBe(false);
  expect(cancelled).toBe(true);
});
