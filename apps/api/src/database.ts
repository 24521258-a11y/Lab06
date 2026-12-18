// Keep the Mongoose 8 lab off SRV, experimental CSOT and OIDC paths.
export function supportedUri(value: string) {
  if (!value.startsWith("mongodb://")) return false;
  const options = new URLSearchParams(value.slice(value.indexOf("?") + 1));
  for (const key of options.keys()) {
    if (
      ["timeoutms", "authmechanism", "authmechanismproperties"].includes(
        key.toLowerCase(),
      )
    )
      return false;
  }
  return true;
}
