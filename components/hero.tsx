import { CineTitle } from "./cine-title";
import { ReelTrigger } from "./reel-trigger";
import { MobileReadingDetails } from "./mobile-reading-details";
import { Frame } from "./ui";
import type { Project } from "@/content/projects";
import type { ReactNode } from "react";

export function HeroFrame({ poster, alt, children }: { poster: string; alt: string; children?: ReactNode }) {
  return (
    <div className="premiere-frame" data-hero-parallax>
      <div className="premiere-atmosphere" data-cine-parallax="12" aria-hidden="true" />
      <div className="premiere-plate">
        <Frame src={poster} alt={alt} portraitCover priority sizes="max(100vw, 166svh)" />
        {children}
      </div>
      <div className="premiere-shade" aria-hidden="true" />
    </div>
  );
}

export function Hero({
  home,
  project,
  editorial,
}: {
  home: { image: string; alt: string; eyebrow: string; headline: string[]; intro: string };
  project?: Project;
  editorial?: { video: string; paragraphs: string[]; actions: ReactNode };
}) {
  return (
    <section id="start" className={"hero premiere" + (editorial ? " proof-hero" : "")} data-v3-theme={editorial && "dark"} aria-label="Filmproduktion Düsseldorf">
      <HeroFrame poster={home.image} alt={home.alt}>
        {editorial?.video && <video id="v3-camera-film" src={editorial.video} muted loop playsInline preload="none" hidden aria-hidden="true" />}
      </HeroFrame>
      <div className="wrap premiere-layout">
        <div className="premiere-copy">
          {home.eyebrow && <p className="eyebrow">
            <i />
            {home.eyebrow}
          </p>}
          <CineTitle
            lead={home.headline[0]}
            accent={home.headline[1]}
            className="premiere-title"
          />
          {home.intro && (
            <p className="premiere-intro" data-reveal={!editorial || undefined} data-delay={!editorial ? "0.8" : undefined}>
              {home.intro}
            </p>
          )}
          {editorial && editorial.paragraphs.length > 0 && (
            <MobileReadingDetails label="Imagefilme & Recruitingfilme">
              <div className="proof-hero-body">
                {editorial.paragraphs.map((text, index) => <p key={index}>{text}</p>)}
              </div>
            </MobileReadingDetails>
          )}
          {(editorial || project) && (
            <div className="proof-hero-actions">
              {editorial?.actions}
              {project && <ReelTrigger project={project} />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
