import { notFound } from "next/navigation";
import { previewSelection, readCollection, readEntry } from "./cms/read";
import { updateHomepageCopy } from "./cms/homepage-copy";
import { homeV3, type HomeV3 } from "@/content/home-v3";
import { customerDemo } from "./demo";
import type { Project } from "@/content/projects";
import type { ServicePageContent } from "@/content/services";
import type { CityPage, settings } from "@/content/editorial";

export const getProjects = () => readCollection<Project>("projects");
export const getCities = () => readCollection<CityPage>("cities");
export const getServices = () => readCollection<ServicePageContent>("services");
export async function getHomeV3(): Promise<HomeV3> {
  // An older private demo snapshot can predate the V3 document.
  const saved =
    (await readEntry<HomeV3>("pages", "home-v3")) ??
    (customerDemo ? homeV3 : notFound());
  const page = customerDemo ? updateHomepageCopy(saved) : saved;
  if (!page.clients.archive)
    return {
      ...page,
      clients: { ...page.clients, archive: homeV3.clients.archive },
    };
  return page;
}
export async function isHomeV3Preview() {
  return (await previewSelection()) === "pages/home-v3";
}
export async function getSettings() {
  const entry = await readEntry<typeof settings>("settings", "site");
  if (!entry) throw new Error("Website-Einstellungen fehlen.");
  return entry;
}
export async function getPage<T>(id: string) {
  return (await readEntry<T>("pages", id)) ?? notFound();
}
