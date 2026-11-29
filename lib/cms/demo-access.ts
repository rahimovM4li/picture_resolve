import { createHash, timingSafeEqual } from "node:crypto";

export function hasDemoAccess(headers: Headers) {
  const expected = process.env.DEMO_AUTH_SHA256;
  const header = headers.get("authorization");
  if (!expected || !/^[a-f0-9]{64}$/.test(expected) || !header?.startsWith("Basic "))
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
      "WWW-Authenticate": 'Basic realm="Picture Resolve Kundenvorschau", charset="UTF-8"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
