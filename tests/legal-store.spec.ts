import { expect, test } from "@playwright/test";
import { withTemporaryDatabase } from "@/lib/cms/accounts.mjs";
import { initStore } from "@/lib/cms/model";
import { legalSeedDocuments } from "@/lib/cms/seed";

test("the legal import upgrades stock notices once and preserves edited drafts", async () => {
  await withTemporaryDatabase(() => {
    const db = initStore();
    const imprint = legalSeedDocuments.find((page) => page.id === "impressum")!.data;
    const original = {
      ...imprint,
      reviewStatus: "needs-legal-review",
      status: "Entwurf zur Freigabe",
      groups: [["Anbieter", "Picture Resolve"]],
    };
    const editedDraft = { ...original, status: "Eigener Entwurf" };
    db.prepare(`UPDATE docs SET draft=?,live=?,revision=4,liveRevision=1
      WHERE collection='pages' AND id='impressum'`)
      .run(JSON.stringify(editedDraft), JSON.stringify(original));
    db.prepare("DELETE FROM cms_state WHERE key='legal:source-import'").run();

    initStore();
    initStore();

    const row = db.prepare("SELECT * FROM docs WHERE collection='pages' AND id='impressum'").get()!;
    expect(JSON.parse(String(row.draft))).toEqual(editedDraft);
    expect(JSON.parse(String(row.live))).toEqual(imprint);
    expect([row.revision, row.liveRevision]).toEqual([4, 2]);
  });
});
