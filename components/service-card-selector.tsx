"use client";

import { useEffect, useRef, useState } from "react";

export function ServiceCardSelector({ cards }: { cards: { slug: string; label: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = nav.current?.nextElementSibling;
    if (!rail) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .65) {
          setActive(Array.from(rail.children).indexOf(entry.target));
        }
      }
    }, { root: rail, threshold: .65 });
    for (const card of rail.children) observer.observe(card);
    return () => observer.disconnect();
  }, [cards]);

  if (cards.length < 2) return null;
  return (
    <nav ref={nav} className="service-card-selector" aria-label="Filmleistung auswählen">
      {cards.map(({ slug, label }, index) => (
        <a key={slug} href={`#leistung-${slug}`} aria-current={index === active ? "true" : undefined}
          onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const card = document.getElementById("leistung-" + slug);
            const rail = card?.parentElement;
            if (!rail || !card) return;
            event.preventDefault();
            if (event.detail === 0) card.focus({ preventScroll: true });
            rail.scrollTo({ left: card.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
          }}>
          {label}
        </a>
      ))}
    </nav>
  );
}
