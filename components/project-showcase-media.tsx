"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ProjectLoop({
  src,
  poster,
  title,
}: {
  src: string;
  poster: string;
  title: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPlayback = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (
        visible &&
        !document.hidden &&
        (userPlayback.current ?? !reduced.matches)
      ) {
        if (!video.hasAttribute("src")) video.src = src;
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [src]);

  return (
    <div className="project-preview-frame">
      <video
        ref={ref}
        poster={poster}
        preload="none"
        loop
        muted
        playsInline
        aria-label={title}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        className="project-media-button project-playback"
        type="button"
        aria-label={title + (playing ? " pausieren" : " abspielen")}
        onClick={() => {
          const video = ref.current!;
          userPlayback.current = video.paused;
          if (video.paused) {
            if (!video.hasAttribute("src")) video.src = src;
            void video.play().catch(() => undefined);
          } else video.pause();
        }}
      >
        <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
      </button>
    </div>
  );
}

export function ProjectStills({
  label,
  slides,
}: {
  label: string;
  slides: ReactNode[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const holdUntil = useRef(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const rail = track.current!;
    const root = container.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const hover = matchMedia("(hover: hover)");
    let visible = false;
    let timer: number | undefined;

    function advance() {
      if (
        performance.now() < holdUntil.current ||
        (hover.matches && root.matches(":hover")) ||
        root.querySelector(":focus-visible") ||
        !rail.clientWidth
      )
        return;
      const current = Math.round(rail.scrollLeft / rail.clientWidth);
      const next = (current + 1) % slides.length;
      const slide = rail.children[next];
      const image = slide?.querySelector("img");
      if (image && (!image.complete || !image.naturalWidth)) return;
      rail.scrollTo({ left: rail.clientWidth * next, behavior: "instant" });
      image?.animate([{ opacity: 0.79 }, { opacity: 1 }], {
        duration: 170,
        easing: "ease-out",
      });
    }

    function sync() {
      window.clearInterval(timer);
      timer =
        visible && motion.matches && !document.hidden
          ? window.setInterval(advance, 300)
          : undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: 0.25 },
    );
    observer.observe(rail);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused, slides.length]);

  function hold() {
    holdUntil.current = performance.now() + 2200;
  }

  function move(direction: number) {
    hold();
    const rail = track.current!;
    const current = Math.round(rail.scrollLeft / rail.clientWidth);
    const next = (current + direction + slides.length) % slides.length;
    const wrap = Math.abs(next - current) > 1;
    rail.scrollTo({
      left: rail.clientWidth * next,
      behavior:
        wrap || matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
    });
  }

  return (
    <div className="project-stills" ref={container}>
      <div
        className="project-preview-frame project-still-track"
        ref={track}
        role="group"
        aria-label={"Projektbilder: " + label}
        tabIndex={0}
        onPointerDown={hold}
        onPointerUp={hold}
        onPointerCancel={hold}
        onScroll={(event) => {
          const rail = event.currentTarget;
          if (rail.clientWidth)
            setIndex(Math.round(rail.scrollLeft / rail.clientWidth));
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {slides}
      </div>
      <button
        className="project-media-button project-still-pause"
        type="button"
        aria-label={
          paused
            ? "Automatischen Bildwechsel fortsetzen"
            : "Automatischen Bildwechsel pausieren"
        }
        onClick={() => setPaused(!paused)}
      >
        <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
      </button>
      <div className="project-still-controls">
        <span role="status" aria-live={paused ? "polite" : "off"}>
          {index + 1} / {slides.length}
        </span>
        <button
          className="project-media-button"
          type="button"
          aria-label="Vorheriges Bild"
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <button
          className="project-media-button"
          type="button"
          aria-label="Nächstes Bild"
          onClick={() => move(1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}
