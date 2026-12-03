import { cache } from "react";
import { cookies } from "next/headers";
import { customerDemo } from "../demo";
import { validDemoPreview } from "./demo-access";
import { legalSeedDocuments, seedDocuments } from "./seed";
import type { Collection } from "./types";

export const previewSelection = cache(async () => {
  const jar = await cookies();
  const selected = jar.get("pr_cms_preview")?.value;
  if (!selected) return undefined;
  if (customerDemo)
    return validDemoPreview(selected, jar.get("pr_demo_preview_proof")?.value)
      ? selected
      : undefined;
  const { currentUser } = await import("./auth");
  return selected && (await currentUser()) ? selected : undefined;
});
const readSnapshot = cache(async (published: boolean) => {
  if (customerDemo) {
    const { readDemo } = await import("./demo-store");
    const state = await readDemo();
    if (!state) return seedDocuments;
    const selected = published ? undefined : await previewSelection();
    return state.docs.flatMap((d) => {
      const isDraft = selected === d.collection + "/" + d.id;
      const body = isDraft ? d.draft : d.live;
      if (!body) return [];
      const data = JSON.parse(body);
      const seed = d.collection === "pages" &&
        (isDraft ? d.revision : d.liveRevision) === 1 &&
        data.reviewStatus === "needs-legal-review"
        ? legalSeedDocuments.find((page) => page.id === d.id)
        : undefined;
      return [{ collection: d.collection, id: d.id, data: seed?.data ?? data }];
    });
  }
  const { snapshot } = await import("./model");
  return snapshot(published ? undefined : await previewSelection());
});
export async function readCollection<T>(
  collection: Collection,
  published = false,
): Promise<T[]> {
  return (await readSnapshot(published))
    .filter((d) => d.collection === collection)
    .map((d) => d.data as T);
}
export async function readEntry<T>(
  collection: Collection,
  id: string,
  published = false,
): Promise<T | undefined> {
  return (await readSnapshot(published)).find(
    (d) => d.collection === collection && d.id === id,
  )?.data as T | undefined;
}
