import { CineTitle } from "./cine-title";
import { CtaLabel } from "./cta-label";
import Link from "@/components/site-link";
import { mediaSizes } from "@/content/asset-sizes";
import type { CSSProperties, ReactNode } from "react";
import { UploadedImage } from "./uploaded-image";
import { preload } from "react-dom";

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {diagonal ? (
        <path d="M5 19 19 5M6 5h13v13" />
      ) : (
        <path d="M3 12h17m-7-7 7 7-7 7" />
      )}
    </svg>
  );
}
export function Play() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="currentColor"
    >
      <path d="M3 1.8 14 8 3 14.2z" />
    </svg>
  );
}
export function Frame({
  src,
  alt,
  className,
  sizes = "(max-width: 760px) 100vw, 60vw",
  priority = false,
  portraitCover = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  portraitCover?: boolean;
}) {
  if (src.startsWith("/medien/"))
    return (
      <UploadedImage
        {...{ src, alt, sizes, priority, className }}
        portrait={portraitCover}
      />
    );
  const image = mediaSizes[src];
  const stem = src.replace(/\.webp$/, "");
  const srcSet = image?.widths
    .map((width) => {
      const url = width === image.width ? src : `${stem}-${width}.webp`;
      return `${url} ${width}w`;
    })
    .join(", ");
  const photo = (
    // eslint-disable-next-line @next/next/no-img-element -- Native sources are pre-encoded for static hosting.
    <img
      width={image?.width}
      height={image?.height}
      className={["frame-photo", className].filter(Boolean).join(" ")}
      style={
        image &&
        ({
          "--frame-preview": `url("data:image/webp;base64,${image.preview}")`,
          "--frame-portrait-preview":
            portraitCover && image.portraitPreview
              ? `url("data:image/webp;base64,${image.portraitPreview}")`
              : undefined,
        } as CSSProperties)
      }
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
  if (!portraitCover || !image?.portraitAvif) return photo;
  const media = image.portrait
    ? "(max-width: 600px) and (orientation: portrait)"
    : "(max-width: 600px) and (max-aspect-ratio: 3/4)";
  const portraitSizes = image.portrait
    ? "max(100vw, 60svh)"
    : "max(100vw, 75svh)";
  const avifSet = image.portraitAvif
    .map((width) => `${stem}-portrait-${width}.avif ${width}w`)
    .join(", ");
  if (priority) {
    preload(`${stem}-portrait-${image.portraitAvif[0]}.avif`, {
      as: "image",
      type: "image/avif",
      media,
      imageSrcSet: avifSet,
      imageSizes: portraitSizes,
      fetchPriority: "high",
    });
    preload(src, {
      as: "image",
      media: `not all and ${media}`,
      imageSrcSet: srcSet,
      imageSizes: sizes,
      fetchPriority: "high",
    });
  }
  return (
    <picture style={{ display: "contents" }}>
      <source
        type="image/avif"
        media={media}
        sizes={portraitSizes}
        srcSet={avifSet}
      />
      {image.portrait && (
        <source
          media={media}
          sizes={portraitSizes}
          srcSet={image.portrait
            .map((width) => `${stem}-portrait-${width}.webp ${width}w`)
            .join(", ")}
        />
      )}
      {photo}
    </picture>
  );
}
export function InquiryLink({
  children = "Projekt anfragen",
  href = "/kontakt/",
}: {
  children?: ReactNode;
  href?: string;
}) {
  return (
    <Link className="button gold-cta" href={href} data-cta="inquiry" data-cine-magnetic>
      {typeof children === "string" ? <CtaLabel>{children}</CtaLabel> : children}
      <Arrow diagonal />
    </Link>
  );
}
export function ContactBand({
  id,
  contact,
  lead,
  accent,
}: {
  id?: string;
  contact: { href: string; label: string };
  lead: string;
  accent: string;
}) {
  return (
    <section id={id} className="contact-band">
      <div className="wrap contact-inside">
        <div>
          <p className="eyebrow">
            <i />
            Kontakt
          </p>
          <CineTitle as="h2" lead={lead} accent={accent} />
        </div>
        <InquiryLink href={contact.href}>{contact.label}</InquiryLink>
      </div>
    </section>
  );
}
