"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const autoplayIdleDelay = 180;

function playLoop(video: HTMLVideoElement, src: string) {
  if (!video.hasAttribute("src")) video.src = src;
  void video.play().catch(() => undefined);
}

export function ProjectLoop({
  src,
  poster,
  title,
  caption,
}: {
  src: string;
  poster: string;
  title: string;
  caption: ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPlayback = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let lastScroll = 0;
    let autoplayTimer: number | undefined;

    function canAutoplay() {
      return visible && !document.hidden && !reduced.matches && userPlayback.current === null;
    }

    function cancelAutoplay() {
      window.clearTimeout(autoplayTimer);
      autoplayTimer = undefined;
    }

    function resumeAutoplay() {
      autoplayTimer = undefined;
      if (!canAutoplay()) return;
      const remaining = autoplayIdleDelay - (performance.now() - lastScroll);
      if (remaining > 0) {
        autoplayTimer = window.setTimeout(resumeAutoplay, remaining);
      } else {
        playLoop(video, src);
      }
    }

    function onScroll() {
      if (!canAutoplay()) return;
      lastScroll = performance.now();
      if (!video.paused) video.pause();
      autoplayTimer ??= window.setTimeout(resumeAutoplay, autoplayIdleDelay);
    }

    function sync() {
      cancelAutoplay();
      const manualPlayback = userPlayback.current;
      if (!visible || document.hidden || !(manualPlayback ?? !reduced.matches)) {
        video.pause();
      } else if (manualPlayback) {
        playLoop(video, src);
      } else {
        resumeAutoplay();
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.intersectionRatio >= 0.25;
        if (inView && !visible) lastScroll = performance.now();
        visible = inView;
        sync();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", onScroll);
      cancelAutoplay();
      video.pause();
    };
  }, [src]);

  return (
    <>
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
      </div>
      <footer className="project-showcase-caption">
        {caption}
        <button
          className="project-media-button project-playback"
          type="button"
          aria-label={title + (playing ? " pausieren" : " abspielen")}
          onClick={() => {
            const video = ref.current!;
            userPlayback.current = video.paused;
            if (video.paused) playLoop(video, src);
            else video.pause();
          }}
        >
          <span
            className={playing ? "project-pause-icon" : "project-play-icon"}
            aria-hidden="true"
          />
        </button>
      </footer>
    </>
  );
}

// Each gallery owns one beat on the same clock, including after scrolling back into view.
const galleryBeatMs = 300;

export function ProjectStills({
  label,
  slot,
  galleryCount,
  slides,
  caption,
}: {
  label: string;
  slot: number;
  galleryCount: number;
  slides: ReactNode[];
  caption: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const holdUntil = useRef(0);
  const [{ index, previous, direction }, setSlide] = useState({
    index: 0,
    previous: -1,
    direction: 1,
  });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const frame = track.current!;
    const container = card.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    let timer: number | undefined;
    let lastScroll = 0;

    const cycle = galleryBeatMs * galleryCount;
    function schedule() {
      const now = performance.now();
      const untilBeat = cycle - ((now - slot * galleryBeatMs + cycle) % cycle);
      const due = now + untilBeat;
      timer = window.setTimeout(() => {
        // Skip a missed beat if the main thread was busy.
        if (performance.now() - due < 50) advance();
        schedule();
      }, Math.ceil(untilBeat));
    }

    function advance() {
      const now = performance.now();
      if (
        now - lastScroll < 220 ||
        now < holdUntil.current ||
        hovered.current ||
        touchStart.current ||
        (container.contains(document.activeElement) &&
          document.activeElement?.matches(":focus-visible"))
      )
        return;
      setSlide(({ index }) => ({ previous: index, index: (index + 1) % slides.length, direction: 1 }));
    }

    function sync() {
      window.clearTimeout(timer);
      if (visible && motion.matches && !document.hidden) schedule();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: 0.35 },
    );
    observer.observe(frame);
    function recordScroll() {
      lastScroll = performance.now();
    }

    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("scroll", recordScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("scroll", recordScroll);
    };
  }, [paused, slides.length, slot, galleryCount]);

  function move(direction: number) {
    holdUntil.current = performance.now() + 2200;
    setSlide(({ index }) => ({
      previous: index,
      index: (index + direction + slides.length) % slides.length,
      direction,
    }));
  }

  return (
    <div
      className="project-stills"
      ref={card}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
      }}
    >
      <div
        className="project-preview-frame project-still-track"
        data-direction={direction < 0 ? "back" : "forward"}
        data-paging={previous >= 0 || undefined}
        ref={track}
        role="group"
        aria-label={"Projektbilder: " + label}
        tabIndex={0}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current =
            event.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY }
              : null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.25)
            move(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {slides.map((slide, position) => (
          <div
            className="project-still-slide"
            key={position}
            data-current={position === index || undefined}
            data-outgoing={position === previous || undefined}
            aria-hidden={position !== index}
          >
            {slide}
          </div>
        ))}
      </div>
      <footer className="project-showcase-caption">
        {caption}
        <div className="project-still-controls">
          <span role="status" aria-live={paused ? "polite" : "off"}>
            {index + 1} / {slides.length}
          </span>
          <div className="project-still-buttons">
            <button
              className="project-media-button"
              type="button"
              aria-label="Vorheriges Bild"
              onClick={() => move(-1)}
            >
              <span
                className="project-chevron project-chevron-back"
                aria-hidden="true"
              />
            </button>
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
              <span
                className={paused ? "project-play-icon" : "project-pause-icon"}
                aria-hidden="true"
              />
            </button>
            <button
              className="project-media-button"
              type="button"
              aria-label="Nächstes Bild"
              onClick={() => move(1)}
            >
              <span className="project-chevron" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
