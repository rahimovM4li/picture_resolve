import { Frame } from "./ui";
import Image from "next/image";
import type { homePage } from "@/content/editorial";
import bmw from "@/public/assets/brand/partners/bmw.webp";
import douglas from "@/public/assets/brand/partners/douglas.webp";
import pommesFreunde from "@/public/assets/brand/partners/pommes-freunde.webp";
import steigenberger from "@/public/assets/brand/partners/steigenberger.webp";

const additionalPartners = [
  { name: "BMW", logo: bmw },
  { name: "Steigenberger Hotels & Resorts", logo: steigenberger },
  { name: "Douglas", logo: douglas },
  { name: "Pommes Freunde", logo: pommesFreunde },
];

type Montage = Pick<
  typeof homePage,
  "partnersImage" | "partnersAlt" | "partnersStill"
>;
type Logo = { image: string; alt: string };

export function PartnerStrip({
  logos,
  montage,
}: {
  logos: Logo[];
  montage?: Montage;
}) {
  function marks(decorative: boolean) {
    return logos.map((logo, i) => (
      <Frame
        key={i}
        className="partner-logo"
        src={logo.image}
        alt={decorative ? "" : logo.alt}
        sizes="148px"
      />
    ));
  }

  return (
    <>
      <input
        className="partner-pause"
        id="pause-partner-strip"
        type="checkbox"
        aria-label="Logo-Animation pausieren"
      />
      <label className="partner-pause-control" htmlFor="pause-partner-strip">
        <span aria-hidden="true" />
      </label>
      <div className="partner-window" aria-hidden="true">
        <div className="partner-strip">
          {[0, 1].map((copy) => (
            <div className="partner-set" key={copy}>
              {montage && (
                <Image
                  className="partner-original"
                  src={montage.partnersImage}
                  width={3442}
                  height={183}
                  alt=""
                  unoptimized
                />
              )}
              {marks(true)}
            </div>
          ))}
        </div>
      </div>
      <div className="partner-static">
        {montage && (
          <Image
            className="partner-still"
            src={montage.partnersStill}
            width={1786}
            height={420}
            alt={montage.partnersAlt}
            unoptimized
          />
        )}
        <div className="partner-static-additions">{marks(false)}</div>
      </div>
    </>
  );
}

export function HomePartners({ home }: { home: Montage }) {
  return (
    <section
      id="zusammenarbeit"
      className="studio-partners"
      aria-label="Zusammenarbeit"
    >
      <p className="home-kicker">Zusammenarbeit</p>
      <PartnerStrip
        montage={home}
        logos={additionalPartners.map((p) => ({
          image: p.logo.src,
          alt: p.name,
        }))}
      />
    </section>
  );
}
