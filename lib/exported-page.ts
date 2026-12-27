import { indexable, origin } from "@/lib/seo";

// The exported documents include their own header, footer, fonts and styles.
export function exportedPage(template: string) {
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
