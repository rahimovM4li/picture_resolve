import { customerDemo } from "@/lib/demo";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { previewSelection } from "@/lib/cms/read";
import { HomeEditorialMotion } from "@/components/home-editorial-motion";
import { HomeScrollProgress } from "@/components/home-scroll-progress";
import {
  V3Hero,
  V3Clients,
  V3Services,
  V3Projects,
  V3Reviews,
  V3Person,
} from "@/components/home-v3-proof";
import {
  Competition,
  Comparison,
  Difference,
  Investment,
} from "@/components/home-v3-story";
import { FaqSection, ContactSection } from "@/components/home-v3-contact";
import {
  getHomeV3,
  getPage,
  getSettings,
  getProjects,
  getServices,
  isHomeV3Preview,
} from "@/lib/public-content";
import type { homePage } from "@/content/editorial";
import { pageMeta, origin } from "@/lib/seo";

import "@/app/home-editorial.css";
import "@/app/home-v3.css";
import "@/app/home-mobile.css";

const sections = [
  ["start", "Start"],
  ["zusammenarbeit", "Kundenlogos"],
  ["wettbewerb", "Wettbewerb"],
  ["leistungen", "Leistungen"],
  ["projekte", "Projekte"],
  ["google-bewertungen", "Bewertungen"],
  ["vergleich", "Marketingvergleich"],
  ["unterschied", "Unser Unterschied"],
  ["investition", "Investition"],
  ["prozess", "Person & Ablauf"],
  ["faq", "FAQ"],
  ["kontakt", "Kontakt"],
].map(([id, label]) => ({ id, label }));

export async function generateMetadata() {
  const home = await getHomeV3();
  const meta = pageMeta(
    "/",
    home.seo.title,
    home.seo.description,
    home.hero.poster,
  );
  return (await isHomeV3Preview())
    ? { ...meta, robots: { index: false, follow: false } }
    : meta;
}

export default async function HomeV3({
  searchParams,
}: Pick<PageProps<"/redaktion/startseite">, "searchParams">) {
  const selection = await previewSelection();
  if (selection !== "pages/home-v3" && selection !== "pages/home") notFound();
  const [home, archive, projects, services, site, preview, params] =
    await Promise.all([
      getHomeV3(),
      getPage<typeof homePage>("home"),
      getProjects(),
      getServices(),
      getSettings(),
      isHomeV3Preview(),
      searchParams,
    ]);
  const archiveProjects = archive.featuredSlugs.flatMap((slug) =>
    projects.filter((project) => project.slug === slug),
  );
  const study = projects.some(
    (project) => archive.walkthrough.href === "/projekte/" + project.slug + "/",
  )
    ? archive.walkthrough
    : undefined;
  const designReview = customerDemo || (
    process.env.NODE_ENV === "development" &&
    !process.env.VERCEL &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(
      (await headers()).get("host") ?? "",
    )
  );
  const glow = params.linie === "gluehen";
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: origin.href,
    email: site.email,
    logo: new URL(site.logo, origin).href,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
        }}
      />
      <HomeScrollProgress sections={sections} glow={glow} />
      <V3Hero
        section={home.hero}
        project={projects.find(
          (p) => p.slug === home.hero.showreelSlug && p.video,
        )}
      />
      <HomeEditorialMotion>
        <V3Clients
          section={home.clients}
          preview={preview}
          designReview={designReview}
          montageImage={archive.partnersImage}
        />
        <Competition data={home.competition} />
        <V3Services section={home.services} services={services} />
        <V3Projects
          section={home.projects}
          projects={projects}
          archiveProjects={archiveProjects}
          preview={preview}
        />
        <V3Reviews section={home.reviews} />
        <Comparison data={home.comparison} />
        <Difference data={home.difference} study={study} />
        <Investment data={home.investment} />
        <V3Person section={home.person} preview={preview} />
        <FaqSection data={home.faq} />
        <ContactSection data={home.contact} />
      </HomeEditorialMotion>
    </>
  );
}
