import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { indexable, origin } from "@/lib/seo";

// Serve the exported document without the shared header, footer or global CSS.
export async function GET() {
  const template = await readFile(
    join(process.cwd(), "content/home-v48.html"),
    "utf8",
  );
  const html = template
    .replaceAll("{{origin}}", origin.origin + "/")
    .replace(
      "{{robots}}",
      indexable
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow",
    );
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
