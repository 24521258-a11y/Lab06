import { Signed, Sign } from "../../../../packages/shared/media";
import { PostSchema } from "../../../../packages/shared/post";
type Report = (n: number) => void;
export function put(url: string, file: File, report: Report) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.timeout = 60000;
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("If-None-Match", "*");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total)
        report(Math.floor((100 * e.loaded) / e.total));
    };
    xhr.onerror =
      xhr.ontimeout =
      xhr.onabort =
        () => reject(Error("Storage unavailable"));
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(Error("PUT failed"));
    xhr.send(file);
  });
}
export async function publish(
  token: string,
  file: File,
  caption: string,
  report: Report,
  send = put,
  onSigned?: (id: string) => void,
) {
  async function post(path: string, data: unknown) {
    const res = await fetch("/api/v2/" + path, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw Error("API failed");
    return res.json();
  }
  const meta = Sign.parse({ mimeType: file.type, size: file.size });
  const signed = Signed.parse(await post("media/sign", meta));
  onSigned?.(signed.uploadId);
  await send(signed.uploadUrl, file, report);
  return PostSchema.parse(
    await post("posts", { uploadId: signed.uploadId, caption }),
  );
}
