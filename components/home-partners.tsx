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

function AddedLogos({ decorative = false }: { decorative?: boolean }) {
  return additionalPartners.map(({ name, logo }) => (
    <Image
      key={name}
      className="partner-logo"
      src={logo}
      alt={decorative ? "" : name}
      unoptimized
    />
  ));
}

export function HomePartners({
  home,
}: {
  home: Pick<typeof homePage, "partnersImage" | "partnersStill" | "partnersAlt">;
}) {
  return (
    <section className="studio-partners" aria-label="Zusammenarbeit">
      <p className="home-kicker">Zusammenarbeit</p>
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
              <Image
                className="partner-original"
                src={home.partnersImage}
                width={2295}
                height={122}
                alt=""
                unoptimized
              />
              <AddedLogos decorative />
            </div>
          ))}
        </div>
      </div>
      <div className="partner-static">
        <Image
          className="partner-still"
          src={home.partnersStill}
          width={1191}
          height={280}
          alt={home.partnersAlt}
          unoptimized
        />
        <div className="partner-static-additions">
          <AddedLogos />
        </div>
      </div>
    </section>
  );
}
