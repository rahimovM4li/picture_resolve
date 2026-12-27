import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { exportedPage } from "@/lib/exported-page";

export async function GET() {
  const template = await readFile(
    join(process.cwd(), "content/datenschutz.html"),
    "utf8",
  );
  return exportedPage(template);
}
