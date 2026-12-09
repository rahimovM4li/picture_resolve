import { fieldLabel } from "./field-labels";
import { statSync } from "node:fs";
import { resolve } from "node:path";
import { database } from "./accounts.mjs";
import { legalSeedDocuments, seedDocuments } from "./seed";
import { homeV3, type HomeV3 } from "@/content/home-v3";
import { updateHomepageCopy } from "./homepage-copy";
import { validateHomeV3 } from "./validate-home-v3";
import { customerDemo } from "../demo";
import {
  CmsError,
  type CmsDoc,
  type Collection,
  type Fields,
  type Value,
  previewPath,
} from "./types";

export const projectTemplate: Fields = {
  slug: "",
  title: "",
  titleAccent: "",
  kind: "",
  attribution: "Picture Resolve",
  type: "archive",
  meta: "",
  review: "draft",
  summary: "",
  description: "",
  cover: { src: "", alt: "", caption: "" },
  stills: [{ src: "", alt: "", caption: "" }],
  source: "",
  services: ["imagefilme"],
  seoTitle: "",
  seoDescription: "",
};
export const videoTemplate: Fields = {
  src: "",
  compactSrc: "",
  duration: "00:00",
  captions: "",
};
export function template(collection: Collection, id: string): Fields {
  const sample =
    seedDocuments.find((d) => d.collection === collection && d.id === id) ??
    seedDocuments.find((d) => d.collection === collection);
  if (collection === "projects") {
    const known = Object.assign(
      {},
      ...seedDocuments
        .filter((d) => d.collection === "projects")
        .map((d) => d.data),
    );
    return {
      ...projectTemplate,
      ...known,
      video: { ...videoTemplate, ...known.video },
    };
  }
  if (!sample) throw new CmsError("Vorlage fehlt.");
  return sample.data as Fields;
}

export function initStore() {
  const db = database();
  const initialized = db
    .prepare("SELECT 1 FROM cms_state WHERE key='initialized'")
    .get();
  if (
    initialized &&
    (process.env.CMS_PILOT === "1" ||
      db
        .prepare("SELECT COUNT(*) AS count FROM cms_state WHERE key IN ('home-v3:process-outcome','home-v3:short-copy-with-eyebrow','home-v3:short-cta','legal:source-import')")
        .get()?.count === 4)
  )
    return db;
  db.exec("BEGIN IMMEDIATE");
  try {
    if (!db.prepare("SELECT 1 FROM cms_state WHERE key='initialized'").get()) {
      const insert = db.prepare(
        "INSERT INTO docs (collection,id,draft,live,revision,liveRevision) VALUES(?,?,?,?,1,1)",
      );
      const seeds =
        process.env.CMS_PILOT === "1"
          ? seedDocuments.filter(
              (d) =>
                d.collection === "settings" ||
                d.collection === "services" ||
                (d.collection === "projects" && d.id === "kamerastudie"),
            )
          : seedDocuments;
      for (const { collection, id, data } of seeds) {
        const json = JSON.stringify(data);
        insert.run(collection, id, json, json);
      }
      db.prepare("INSERT INTO cms_state VALUES('initialized','1')").run();
    }
    if (process.env.CMS_PILOT !== "1") {
      // Take one transaction-consistent copy of both versions and their revision
      // numbers. The old document stays available to the project archive.
      const legacy = db
        .prepare("SELECT * FROM docs WHERE collection='pages' AND id='home'")
        .get();
      if (legacy)
        db.prepare(
          "INSERT OR IGNORE INTO cms_state(key,value) VALUES('home-v3:legacy-backup',?)",
        ).run(JSON.stringify(legacy));
      const json = JSON.stringify(homeV3);
      db.prepare(
        "INSERT OR IGNORE INTO docs(collection,id,draft,live,revision,liveRevision) VALUES('pages','home-v3',?,?,1,1)",
      ).run(json, json);
      // Some local V3 drafts predate the optional customer archive link.
      // json_insert leaves existing properties, rows and arrangements intact.
      const archive = JSON.stringify(homeV3.clients.archive);
      db.prepare(
        `UPDATE docs SET
        draft=json_insert(draft,'$.clients.archive',json(?)),
        live=json_insert(live,'$.clients.archive',json(?))
        WHERE collection='pages' AND id='home-v3' AND (
          json_type(draft,'$.clients.archive') IS NULL OR
          (live IS NOT NULL AND json_type(live,'$.clients.archive') IS NULL)
        )`,
      ).run(archive, archive);
      db.prepare(
        "INSERT OR IGNORE INTO cms_state(key,value) VALUES('home-v3:archive-link','1')",
      ).run();
      const outcome = homeV3.person.steps[3];
      for (const [version, revision] of [["draft", "revision"], ["live", "liveRevision"]]) {
        db.prepare(`
          UPDATE docs SET ${version}=json_set(${version},
            '$.person.steps[3].title', ?,
            '$.person.steps[3].text', CASE json_extract(${version}, '$.person.steps[3].text')
              WHEN ? THEN ? ELSE json_extract(${version}, '$.person.steps[3].text') END),
            ${revision}=${revision}+1
          WHERE collection='pages' AND id='home-v3'
            AND json_extract(${version}, '$.person.steps[3].title')='FILM FERTIGSTELLEN'
        `).run(outcome.title, "Schnitt, Ton, Musik, Farbgestaltung und abgestimmte Freigaben.", outcome.text);
      }
      db.prepare("INSERT OR IGNORE INTO cms_state(key,value) VALUES('home-v3:process-outcome','1')").run();

      const current = db.prepare("SELECT draft, live FROM docs WHERE collection='pages' AND id='home-v3'").get();
      for (const [version, revision] of [["draft", "revision"], ["live", "liveRevision"]] as const) {
        const body = current?.[version];
        if (typeof body !== "string") continue;
        const page = JSON.parse(body) as HomeV3;
        const updated = updateHomepageCopy(page);
        if (updated === page) continue;
        db.prepare(`UPDATE docs SET ${version}=?, ${revision}=${revision}+1 WHERE collection='pages' AND id='home-v3'`)
          .run(JSON.stringify(updated));
      }
      db.prepare("INSERT OR IGNORE INTO cms_state(key,value) VALUES('home-v3:short-copy-with-eyebrow','1'),('home-v3:short-cta','1')").run();

      // Upgrade the original seed independently for the draft and the published version.
      for (const { id, data } of legalSeedDocuments) {
        const legal = JSON.stringify(data);
        db.prepare("INSERT OR IGNORE INTO docs(collection,id,draft,live,revision,liveRevision) VALUES('pages',?,?,?,1,1)")
          .run(id, legal, legal);
        for (const [version, revision] of [["draft", "revision"], ["live", "liveRevision"]] as const) {
          db.prepare(`UPDATE docs SET ${version}=?, ${revision}=${revision}+1
            WHERE collection='pages' AND id=? AND ${revision}=1
              AND json_extract(${version}, '$.reviewStatus')='needs-legal-review'`)
            .run(legal, id);
        }
      }
      db.prepare("INSERT OR IGNORE INTO cms_state(key,value) VALUES('legal:source-import','1')").run();
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return db;
}
export function documents(): CmsDoc[] {
  return initStore()
    .prepare("SELECT * FROM docs ORDER BY rowid")
    .all()
    .map((r) => ({
      collection: r.collection as Collection,
      id: String(r.id),
      data: JSON.parse(String(r.draft)),
      revision: Number(r.revision),
      liveRevision: Number(r.liveRevision),
      error: String(r.error),
    }));
}

function publicDocs(): CmsDoc[] {
  return initStore()
    .prepare("SELECT * FROM docs WHERE live IS NOT NULL ORDER BY rowid")
    .all()
    .map((r) => ({
      collection: r.collection as Collection,
      id: String(r.id),
      data: JSON.parse(String(r.live)),
      revision: Number(r.liveRevision),
      liveRevision: Number(r.liveRevision),
      error: "",
    }));
}
export function snapshot(preview?: string): CmsDoc[] {
  const db = initStore();
  const rows = db
    .prepare(
      "SELECT collection,id, CASE WHEN collection||'/'||id=? THEN draft ELSE live END AS body FROM docs ORDER BY rowid",
    )
    .all(preview ?? "");
  return rows
    .filter((r) => r.body != null)
    .map((r) => ({
      collection: r.collection as Collection,
      id: String(r.id),
      data: JSON.parse(String(r.body)),
      revision: 0,
      liveRevision: 0,
      error: "",
    }));
}

const optional = new Set([
  "titleAccent",
  "video",
  "projectSlug",
  "compactSrc",
  "captions",
  "poster",
  "source",
  "meta",
  "caption",
  "review",
  "reviewStatus",
  "concept",
  "isConcept",
]);
function shape(
  value: Value,
  sample: Value,
  field: string,
  path: string,
  strict = false,
) {
  const fail = () => {
    throw new CmsError("Ungültiger Feldaufbau: " + path);
  };
  if (Array.isArray(sample)) {
    if (!Array.isArray(value) || value.length > 100) return fail();
    if (["headline", "title"].includes(field) && value.length !== sample.length)
      return fail();
    for (const [i, v] of value.entries())
      if (sample.length)
        shape(
          v,
          sample[i] ?? sample[0],
          String(i),
          path + " / " + (i + 1),
          strict,
        );
  } else if (sample !== null && typeof sample === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value))
      return fail();
    for (const key of Object.keys(value))
      if (!Object.hasOwn(sample, key)) return fail();
    for (const [key, expected] of Object.entries(sample)) {
      if (!strict && value[key] === undefined && optional.has(key)) continue;
      shape(value[key], expected, key, path + " / " + key, strict);
    }
  } else if (
    typeof value !== typeof sample ||
    value === null ||
    (typeof value === "string" && value.length > 20000)
  )
    fail();
}

function safeLocal(value: string) {
  return (
    /^\/(?!\/)/.test(value) &&
    !/[\\\s\x00-\x1f]/.test(value) &&
    !/%(?:2f|5c|2e)/i.test(value) &&
    !value.split(/[/?#]/).includes("..")
  );
}
// Vercel serves the public directory from the CDN, outside function bundles.
const demoAssets = new Set<string>();
if (customerDemo)
  JSON.stringify(seedDocuments, (_key, value) => {
    if (typeof value === "string" && value.startsWith("/assets/"))
      demoAssets.add(value);
    return value;
  });
function mediaUrl(value: string, kind: "video" | "image" | "captions") {
  const ext = {
    video: /\.(?:mp4|webm)$/i,
    image: /\.(?:webp|jpe?g|png|avif)$/i,
    captions: /\.vtt$/i,
  }[kind];
  if (
    safeLocal(value) &&
    /^\/assets\/[\w./-]+$/.test(value) &&
    ext.test(value) &&
    (customerDemo
      ? demoAssets.has(value)
      : statSync(resolve("public", "." + value), {
          throwIfNoEntry: false,
        })?.isFile())
  )
    return;
  if (
    safeLocal(value) &&
    /^\/medien\/[a-f0-9-]{36}\/(?:image\.webp|film\.(?:mp4|webm))$/.test(
      value,
    ) &&
    ext.test(value) &&
    database()
      .prepare("SELECT 1 FROM media WHERE json_extract(json,'$.src')=?")
      .get(value)
  )
    return;
  if (
    kind === "video" &&
    allowedExternal(value) &&
    ext.test(new URL(value).pathname)
  )
    return;
  throw new CmsError(
    "Das Medium ist nicht erreichbar oder nicht zulässig: " +
      value.slice(0, 120),
  );
}
function allowedExternal(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !/[\\\s]/.test(value)
    );
  } catch {
    return false;
  }
}
function inspectFields(
  value: Value,
  key: string,
  path: string,
  urls: Set<string>,
  projects: Set<string>,
  services: Set<string>,
) {
  if (Array.isArray(value)) {
    for (const child of value)
      inspectFields(child, key, path, urls, projects, services);
    return;
  }
  if (typeof value === "object" && value !== null) {
    for (const [field, child] of Object.entries(value))
      inspectFields(child, field, path + "." + field, urls, projects, services);
    return;
  }
  if (typeof value !== "string") return;
  if (
    ["featuredSlugs", "showreelSlug", "projectSlug"].includes(key) &&
    value &&
    !projects.has(value)
  )
    throw new CmsError("Verknüpftes Projekt fehlt: " + value);
  if (["services", "serviceSlugs"].includes(key) && !services.has(value))
    throw new CmsError("Verknüpfte Leistung fehlt: " + value);
  if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    throw new CmsError("Bitte die Kontaktadresse prüfen.");
  if (key === "href" || key === "url" || /Href$/.test(key)) {
    if (path === "home-v3.hero.secondary.href" && value === "") return;
    if (path.startsWith("home-v3.") && /^\/?#/.test(value)) {
      if (
        /^\/?#(?:start|zusammenarbeit|wettbewerb|leistungen|projekte|google-bewertungen|vergleich|unterschied|investition|prozess|faq|kontakt|anfrage-formular)$/.test(
          value,
        )
      )
        return;
      throw new CmsError("Unbekannter Abschnitt auf der Startseite: " + value);
    }
    if (allowedExternal(value)) return;
    if (
      /^mailto:[^?\s@]+@[^?\s@]+$/.test(value) ||
      /^tel:\+?[\d()-]{5,22}$/.test(value)
    )
      return;
    if (
      !safeLocal(value) ||
      !urls.has(
        new URL(value, "https://preview.invalid").pathname.replace(/\/?$/, "/"),
      )
    )
      throw new CmsError("Unbekanntes Linkziel: " + value);
  }
  if (/Url$/.test(key) && value && !allowedExternal(value))
    throw new CmsError("Für Quellen eine vollständige HTTPS-Adresse angeben.");
  if (
    key === "source" &&
    !path.startsWith("home-v3.") &&
    value &&
    !allowedExternal(value) &&
    !safeLocal(value)
  )
    throw new CmsError("Quellenangabe prüfen.");
  if (
    /^(image|src|portrait|video|poster|logo|compactSrc|captions|partnersStill|partnersImage|regionalImage)$/i.test(
      key,
    ) &&
    value
  )
    mediaUrl(
      value,
      key === "captions"
        ? "captions"
        : key === "video" ||
            (path.includes(".video.") && ["src", "compactSrc"].includes(key))
          ? "video"
          : "image",
    );
}
function validate(doc: CmsDoc, all: CmsDoc[]) {
  const { collection, id, data } = doc;
  const homepage = collection === "pages" && id === "home-v3";
  shape(data, template(collection, id), collection, collection, homepage);
  const required =
    collection === "projects"
      ? [
          "slug",
          "title",
          "description",
          "summary",
          "seoTitle",
          "seoDescription",
          "kind",
        ]
      : collection === "cities"
        ? [
            "slug",
            "city",
            "lead",
            "image",
            "alt",
            "chapter",
            "seoTitle",
            "seoDescription",
          ]
        : collection === "services"
          ? [
              "slug",
              "name",
              "headline",
              "intro",
              "image",
              "alt",
              "seoTitle",
              "seoDescription",
            ]
          : homepage
            ? []
            : collection === "pages"
              ? ["title", "seoTitle", "seoDescription"]
              : ["name", "email", "logo"];
  for (const field of required)
    if (typeof data[field] !== "string" || !data[field].trim())
      throw new CmsError("Pflichtfeld fehlt: " + fieldLabel(field));
  if (["projects", "cities", "services"].includes(collection)) {
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(data.slug)) ||
      String(data.slug).length > 100
    )
      throw new CmsError(
        "Der URL-Name muss aus Kleinbuchstaben, Zahlen und Bindestrichen bestehen.",
      );
    if (
      all.some(
        (d) =>
          d.collection === collection &&
          d.id !== id &&
          d.data.slug === data.slug,
      )
    )
      throw new CmsError("Dieser URL-Name wird bereits verwendet.", 409);
  }
  if (collection === "projects") {
    const cover = data.cover as Fields;
    if (
      !cover?.src ||
      !cover.alt ||
      !Array.isArray(data.services) ||
      !data.services.length ||
      !Array.isArray(data.stills) ||
      data.stills.some((s) => !(s as Fields)?.src || !(s as Fields)?.alt)
    )
      throw new CmsError(
        "Leistung, Titelmotiv und Alternativtexte für alle Bilder angeben.",
      );
    if (
      !["film", "archive"].includes(String(data.type)) ||
      Boolean(data.video) !== (data.type === "film")
    )
      throw new CmsError(
        "Filmprojekte brauchen eine Videodatei oder einen HTTPS-Filmlink.",
      );
    if (data.video && !(data.video as Fields).src)
      throw new CmsError("Videodatei oder Filmlink fehlt.");
  }
  if (
    collection === "cities" &&
    (!(data.title as string[]).some((s) => s.trim()) ||
      !(data.paragraphs as string[]).some((s) => s.trim()) ||
      !(data.contact as Fields).label)
  )
    throw new CmsError(
      "Standorte brauchen eine Überschrift, lokalen Text und eine Kontaktbeschriftung.",
    );
  if (collection === "services" && data.slug !== id)
    throw new CmsError("Die Leistungsadresse ist für die Kampagne festgelegt.");
  if (
    collection === "cities" &&
    (!(data.detail as Fields).image || !(data.detail as Fields).alt)
  )
    throw new CmsError("Das Detailmotiv und sein Alternativtext fehlen.");
  const requiredFilm =
    collection === "services"
      ? (data.feature as Fields).projectSlug
      : collection === "pages" && id === "home"
        ? data.showreelSlug
        : undefined;
  if (
    (collection === "services" || (collection === "pages" && id === "home")) &&
    !all.some(
      (d) =>
        d.collection === "projects" &&
        d.data.slug === requiredFilm &&
        d.data.video &&
        (d.data.video as Fields).src,
    )
  ) {
    throw new CmsError(
      "Für das Filmbeispiel ein veröffentlichtes Projekt mit abspielbarem Film wählen.",
    );
  }
  const projects = new Set(
    all
      .filter((d) => d.collection === "projects")
      .map((d) => String(d.data.slug)),
  );
  const services = new Set(
    all
      .filter((d) => d.collection === "services")
      .map((d) => String(d.data.slug)),
  );
  const urls = new Set([
    "/",
    "/imagefilm/",
    "/recruitingfilm/",
    "/kontakt/",
    "/ueber-uns/",
    "/projekte/",
    "/impressum/",
    "/datenschutz/",
    ...all.map((d) => previewPath(d.collection, d.id, d.data) ?? ""),
  ]);
  inspectFields(data, "", homepage ? id : collection, urls, projects, services);
  if (homepage) validateHomeV3(data as typeof homeV3, all);
}
function entry(collection: Collection, id: string, revision: number) {
  const doc = documents().find(
    (d) => d.collection === collection && d.id === id,
  );
  if (!doc) throw new CmsError("Eintrag nicht gefunden.", 404);
  if (doc.revision !== revision)
    throw new CmsError(
      "Der Entwurf wurde inzwischen geändert. Bitte neu laden.",
      409,
    );
  return doc;
}
function protectPublicReferences(doc: CmsDoc, others: CmsDoc[]) {
  const row = database()
    .prepare("SELECT live FROM docs WHERE collection=? AND id=?")
    .get(doc.collection, doc.id);
  if (!row?.live) return;
  const previous = JSON.parse(String(row.live)) as Fields;
  const path = previewPath(doc.collection, doc.id, previous);
  const linked = (value: Value, key: string): boolean => {
    if (Array.isArray(value)) return value.some((v) => linked(v, key));
    if (typeof value === "object" && value)
      return Object.entries(value).some(([k, v]) => linked(v, k));
    if (typeof value !== "string") return false;
    if (
      doc.collection === "projects" &&
      ["featuredSlugs", "projectSlug", "showreelSlug"].includes(key) &&
      value === previous.slug
    )
      return true;
    return (
      (key === "href" || key === "url" || /Href$/.test(key)) &&
      safeLocal(value) &&
      new URL(value, "https://preview.invalid").pathname.replace(
        /\/?$/,
        "/",
      ) === path
    );
  };
  const refs = others.filter(
    (d) =>
      linked(d.data, "") ||
      (d.collection === "pages" &&
        d.id === "home-v3" &&
        doc.collection === "projects" &&
        (d.data as typeof homeV3).projects.featured.some(
          (item) => item.slug === previous.slug,
        )),
  );
  if (refs.length)
    throw new CmsError(
      "Zuerst die veröffentlichten Verweise ersetzen: " +
        refs.map((d) => d.collection + "/" + d.id).join(", "),
      409,
    );
}
export function checkPreview(collection: Collection, id: string) {
  const doc = documents().find(
    (d) => d.collection === collection && d.id === id,
  );
  if (!doc) throw new CmsError("Eintrag nicht gefunden.", 404);
  validate(doc, [
    ...publicDocs().filter((d) => d.collection !== collection || d.id !== id),
    doc,
  ]);
  return doc;
}
export function mutate(
  operation: "save" | "publish" | "delete" | "create",
  collection: Collection,
  id: string,
  revision: number,
  data?: Fields,
) {
  const db = initStore();
  db.exec("BEGIN IMMEDIATE");
  try {
    if (operation === "create") {
      if (
        !["projects", "cities"].includes(collection) ||
        !/^[\w-]{1,100}$/.test(id) ||
        !data
      )
        throw new CmsError("Eintrag kann so nicht angelegt werden.");
      if (
        db
          .prepare("SELECT 1 FROM docs WHERE collection=? AND id=?")
          .get(collection, id)
      )
        throw new CmsError("Der Eintrag existiert bereits.", 409);
      shape(data, template(collection, id), collection, collection);
      db.prepare(
        "INSERT INTO docs(collection,id,draft,revision) VALUES(?,?,?,1)",
      ).run(collection, id, JSON.stringify(data));
    } else {
      const doc = entry(collection, id, revision);
      if (operation === "save") {
        if (!data) throw new CmsError("Inhalte fehlen.");
        shape(
          data,
          template(collection, id),
          collection,
          collection,
          collection === "pages" && id === "home-v3",
        );
        db.prepare(
          "UPDATE docs SET draft=?,revision=revision+1,error='' WHERE collection=? AND id=?",
        ).run(JSON.stringify(data), collection, id);
      } else {
        const others = publicDocs().filter(
          (d) => !(d.collection === collection && d.id === id),
        );
        if (operation === "publish") {
          const next = [...others, doc];
          validate(doc, next);
          // Recheck all inbound links when renaming an existing public URL.
          const old = db
            .prepare("SELECT live FROM docs WHERE collection=? AND id=?")
            .get(collection, id);
          if (
            collection === "projects" &&
            old?.live &&
            JSON.parse(String(old.live)).video &&
            !doc.data.video &&
            others.some(
              (other) =>
                other.data.showreelSlug === doc.data.slug ||
                (other.collection === "pages" &&
                  other.id === "home-v3" &&
                  (other.data as typeof homeV3).hero.showreelSlug ===
                    doc.data.slug) ||
                (other.collection === "services" &&
                  (other.data.feature as Fields)?.projectSlug ===
                    doc.data.slug),
            )
          ) {
            throw new CmsError(
              "Vor dem Entfernen des Films das Showreel oder verknüpfte Leistungsbeispiel ersetzen.",
              409,
            );
          }
          if (old?.live && JSON.parse(String(old.live)).slug !== doc.data.slug)
            protectPublicReferences(doc, others);
          db.prepare(
            "UPDATE docs SET live=draft,liveRevision=revision,error='' WHERE collection=? AND id=?",
          ).run(collection, id);
        } else {
          if (!["projects", "cities"].includes(collection))
            throw new CmsError("Feste Seiten können nicht entfernt werden.");
          if (doc.liveRevision) protectPublicReferences(doc, others);
          db.prepare("DELETE FROM docs WHERE collection=? AND id=?").run(
            collection,
            id,
          );
        }
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    if (operation === "publish" && error instanceof CmsError)
      db.prepare(
        "UPDATE docs SET error=? WHERE collection=? AND id=? AND revision=?",
      ).run(error.message, collection, id, revision);
    throw error;
  }
}
