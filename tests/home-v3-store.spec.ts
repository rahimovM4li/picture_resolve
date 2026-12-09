import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { database, withTemporaryDatabase } from "@/lib/cms/accounts.mjs";
import { initStore, mutate } from "@/lib/cms/model";
import { mediumResponse, storeMedium } from "@/lib/cms/media";
import { homeV3 } from "@/content/home-v3";

test("V3 initializes existing stores without replacing edited drafts, published data or list order", async () => {
  await withTemporaryDatabase(() => {
    const db = database();
    const insert = db.prepare(
      "INSERT INTO docs(collection,id,draft,live,revision,liveRevision) VALUES('pages',?,?,?,7,4)",
    );
    db.exec("INSERT INTO cms_state VALUES('initialized','1')");
    insert.run(
      "home",
      '{"title":"Eigener Entwurf"}',
      '{"title":"Freigegebene Fassung"}',
    );
    const legacy = db.prepare("SELECT * FROM docs WHERE id='home'").get();
    const oldDraft = structuredClone(homeV3);
    Reflect.deleteProperty(oldDraft.clients, "archive");
    oldDraft.faq.items.pop();
    oldDraft.clients.logos.reverse();
    const published = structuredClone(homeV3);
    published.clients.archive = {
      label: "Eigene Referenzen",
      href: "/projekte/",
    };
    insert.run("home-v3", JSON.stringify(oldDraft), JSON.stringify(published));
    initStore();
    initStore();
    expect(db.prepare("SELECT * FROM docs WHERE id='home'").get()).toEqual(
      legacy,
    );
    const backup = db
      .prepare("SELECT value FROM cms_state WHERE key='home-v3:legacy-backup'")
      .get();
    expect(JSON.parse(String(backup?.value))).toEqual(legacy);
    const row = db.prepare("SELECT * FROM docs WHERE id='home-v3'").get()!;
    expect(JSON.parse(String(row.draft))).toEqual({
      ...oldDraft,
      clients: { ...oldDraft.clients, archive: homeV3.clients.archive },
    });
    expect(JSON.parse(String(row.live))).toEqual(published);
    expect([row.revision, row.liveRevision]).toEqual([7, 4]);
  });
});

test("the homepage copy update changes old defaults once and preserves custom content", async () => {
  await withTemporaryDatabase(() => {
    const db = initStore();
    const draft = structuredClone(homeV3);
    draft.hero.eyebrow = "Filme für Ihr Unternehmen";
    draft.hero.lead = "Ein Film über Ihr Team.";
    draft.hero.paragraphs = ["Ein eigener Absatz."];
    draft.hero.primary.label = "Filmidee besprechen";
    draft.contact.ctaLabel = "Jetzt unverbindlich Projekt anfragen";
    draft.investment.lead = "Ein guter Film arbeitet nicht nur bei der Premiere.";
    const live = structuredClone(homeV3);
    live.hero.eyebrow = "";
    live.hero.lead = "Geben Sie Ihren Kunden einen Grund, sich für Sie zu entscheiden.";
    live.hero.primary.label = "Projekt unverbindlich anfragen";
    live.contact.ctaLabel = "Zur persönlichen Beratung";
    live.investment.paragraphs = ["Ein individuell formulierter Einsatzbereich."];
    db.prepare("UPDATE docs SET draft=?,live=?,revision=7,liveRevision=4 WHERE id='home-v3'")
      .run(JSON.stringify(draft), JSON.stringify(live));
    db.prepare("DELETE FROM cms_state WHERE key='home-v3:short-cta'").run();
    db.prepare("INSERT INTO cms_state(key,value) VALUES('home-v3:short-copy','1')").run();

    initStore();
    initStore();

    const row = db.prepare("SELECT * FROM docs WHERE id='home-v3'").get()!;
    expect(JSON.parse(String(row.draft))).toEqual({
      ...draft,
      contact: { ...draft.contact, ctaLabel: "Jetzt anfragen" },
      investment: { ...draft.investment, lead: homeV3.investment.lead },
    });
    expect(JSON.parse(String(row.live))).toEqual({
      ...live,
      hero: { ...live.hero, eyebrow: "Filmproduktion", lead: "", primary: { ...live.hero.primary, label: "Jetzt anfragen" } },
    });
    expect([row.revision, row.liveRevision]).toEqual([8, 5]);
  });
});

test("Uploaded V3 logos require visibility and approval for public delivery", async () => {
  await withTemporaryDatabase(async () => {
    initStore();
    const bytes = await readFile("public/assets/projects/hopp-portraet.webp");
    const file = new File([new Uint8Array(bytes)], "redaktionsprobe.webp", {
      type: "image/webp",
    });
    const upload = await storeMedium(
      file,
      "Interne Bildprobe",
      "Lokaler Redaktionstest",
      50,
      50,
    );
    const page = structuredClone(homeV3);
    page.clients.logos[0].image = upload.src;
    let revision = 1;
    function publish() {
      mutate("save", "pages", "home-v3", revision, page);
      revision += 1;
      mutate("publish", "pages", "home-v3", revision);
    }
    const readStatus = (privateAccess: boolean) =>
      mediumResponse(upload.id, "image.webp", null, privateAccess, true).status;
    publish();
    expect(readStatus(false)).toBe(404);
    expect(readStatus(true)).toBe(200);
    page.clients.logos[0].approved = true;
    publish();
    expect(readStatus(false)).toBe(200);
    page.clients.logos[0].visible = false;
    publish();
    expect(readStatus(false)).toBe(404);
    page.hero.poster = upload.src;
    publish();
    expect(readStatus(false)).toBe(200);
  });
});
