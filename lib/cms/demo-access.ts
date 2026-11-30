import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Basic Auth is scoped to the editorial URL. The public homepage verifies
// the short-lived proof issued when that editor opened a private draft.
export function demoPreviewProof(selection: string, expires: number) {
  const secret = process.env.DEMO_AUTH_SHA256;
  if (!secret) return "";
  const signature = createHmac("sha256", secret)
    .update(selection + "|" + expires)
    .digest("hex");
  return expires + "." + signature;
}

export function validDemoPreview(selection: string, proof = "") {
  const expires = Number(proof.split(".")[0]);
  if (!/^\d{13}\.[a-f0-9]{64}$/.test(proof) || expires <= Date.now())
    return false;
  const expected = demoPreviewProof(selection, expires);
  return (
    expected.length === proof.length &&
    timingSafeEqual(Buffer.from(proof), Buffer.from(expected))
  );
}

export function hasDemoAccess(headers: Headers) {
  const expected = process.env.DEMO_AUTH_SHA256;
  const header = headers.get("authorization");
  if (
    !expected ||
    !/^[a-f0-9]{64}$/.test(expected) ||
    !header?.startsWith("Basic ")
  )
    return false;
  const credentials = Buffer.from(header.slice(6), "base64");
  return timingSafeEqual(
    createHash("sha256").update(credentials).digest(),
    Buffer.from(expected, "hex"),
  );
}

export function demoLoginRequired() {
  return new Response("Bitte mit dem Redaktionszugang anmelden.", {
    status: 401,
    headers: {
      "WWW-Authenticate":
        'Basic realm="Picture Resolve Kundenvorschau", charset="UTF-8"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
