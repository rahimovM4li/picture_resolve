"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { scrollToPagePosition } from "./motion";

type SectionLink = { id: string; label: string };

function fraction(value: number, distance: number) {
  return Math.min(1, Math.max(0, value / Math.max(1, distance)));
}

function observePageScroll(
  viewport: string,
  update: (top: number, distance: number, layoutChanged: boolean) => void,
) {
  const media = matchMedia(viewport);
  let frame = 0;
  let layoutChanged = true;

  function schedule() {
    if (!media.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!media.matches) return;
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      update(scrollTop, scrollHeight - clientHeight, layoutChanged);
      layoutChanged = false;
    });
  }

  function invalidate() {
    layoutChanged = true;
    schedule();
  }

  const resize = new ResizeObserver(invalidate);
  resize.observe(document.body);
  media.addEventListener("change", invalidate);
  window.addEventListener("resize", invalidate);
  window.addEventListener("scroll", schedule, { passive: true });
  schedule();

  return () => {
    resize.disconnect();
    media.removeEventListener("change", invalidate);
    window.removeEventListener("resize", invalidate);
    window.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
  };
}

export function homeSectionStart(section: HTMLElement) {
  const spacer = section.parentElement?.closest(".pin-spacer");
  const top = (spacer ?? section).getBoundingClientRect().top + window.scrollY;
  const padding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return Math.max(0, spacer ? top : top - padding);
}

export function HomeScrollProgress({
  sections,
  glow,
}: {
  sections: SectionLink[];
  glow: boolean;
}) {
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const links = Array.from(navigation.current?.querySelectorAll("a") ?? []);
    let starts: number[] = [];
    let current = -1;

    return observePageScroll("(min-width: 1024px)", (top, distance, layoutChanged) => {
      if (layoutChanged) {
        starts = sections.map(({ id }) => {
          const section = document.getElementById(id);
          return section ? Math.min(distance, homeSectionStart(section)) : distance;
        });
      }
      const active = Math.max(0, starts.findLastIndex((start) => start <= top + 1));
      if (active !== current) {
        links.forEach((link, index) => {
          link.style.setProperty("--section-progress", index < active ? "1" : "0");
          if (index === active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
        current = active;
      }
      const end = starts[active + 1] ?? distance;
      links[active]?.style.setProperty(
        "--section-progress",
        String(top >= distance - 1 ? 1 : fraction(top - starts[active], end - starts[active])),
      );
    });
  }, [sections]);

  function jump(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.currentTarget.hash;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    if (event.detail === 0) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
    scrollToPagePosition(homeSectionStart(section));
  }

  return (
    <nav
      className="home-section-nav"
      data-thread-glow={glow ? "" : undefined}
      aria-label="Abschnitte der Startseite"
      ref={navigation}
    >
      <ul>
        {sections.map(({ id, label }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={index === 0 ? "location" : undefined}
              onClick={jump}
            >
              <span className="home-section-name">{label}</span>
              <span className="home-section-stroke" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function HomeHeaderProgress() {
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const indicator = progress.current;
    if (!indicator) return;
    return observePageScroll("(width < 1024px)", (top, distance) => {
      const value = fraction(top, distance);
      indicator.style.setProperty("--page-progress", String(value));
      indicator.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    });
  }, []);

  return (
    <div
      className="pr-home-progress"
      role="progressbar"
      aria-label="Scrollfortschritt der Startseite"
      aria-valuenow={0}
      ref={progress}
    />
  );
}
