"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "@/app/project-timeline.css";

function followThread(grid: HTMLDivElement, track: HTMLSpanElement, cards: HTMLElement[], animate: boolean) {
  const light = track.firstElementChild as HTMLElement;
  let stops: { card: HTMLElement; position: number }[] = [];
  let current: HTMLElement | undefined;
  let end = 0;
  let length = 0;
  let previous = -1;
  let frame = 0;

  function paint() {
    frame = 0;
    const position = innerHeight * 0.58 - track.getBoundingClientRect().top;
    let next: HTMLElement | undefined;
    if (position < end) {
      for (const stop of stops) {
        if (stop.position > position) break;
        next = stop.card;
      }
    }
    if (next !== current) {
      current?.removeAttribute("data-current-stop");
      next?.setAttribute("data-current-stop", "");
      current = next;
    }
    if (!animate) return;
    const travelled = Math.max(0, Math.min(length, position));
    const offset = travelled - length;
    if (offset !== previous) {
      light.style.transform = `translateY(${offset}px)`;
      previous = offset;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function measure() {
    stops = cards.filter((card) => card.offsetHeight).map((card) => ({ card, position: card.offsetTop }));
    length = stops.at(-1)?.position ?? 0;
    end = grid.offsetHeight - track.offsetTop;
    track.style.height = `${length}px`;
    schedule();
  }

  const resize = new ResizeObserver(measure);
  resize.observe(grid);
  cards.forEach((card) => resize.observe(card));
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    resize.disconnect();
    current?.removeAttribute("data-current-stop");
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
  };
}

export function ProjectTimeline({ className, children }: { className: string; children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = grid.current!;
    const thread = track.current!;
    const cards = Array.from(container.querySelectorAll<HTMLElement>(":scope > article"));
    let stopThread: (() => void) | undefined;
    const mobile = matchMedia("(max-width: 767px)");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-project-entry", "revealed");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -48px" });

    function synchronize() {
      observer.disconnect();
      stopThread?.();
      stopThread = mobile.matches ? followThread(container, thread, cards, motion.matches) : undefined;
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        card.removeAttribute("data-project-entry");
        if (!mobile.matches || !motion.matches || (rect.height && rect.bottom <= 0)) continue;
        if (!rect.height || rect.top >= innerHeight) {
          card.setAttribute("data-project-entry", "waiting");
        }
        observer.observe(card);
      }
    }

    synchronize();
    mobile.addEventListener("change", synchronize);
    motion.addEventListener("change", synchronize);
    return () => {
      observer.disconnect();
      stopThread?.();
      mobile.removeEventListener("change", synchronize);
      motion.removeEventListener("change", synchronize);
    };
  }, [children]);

  return (
    <div className={className + " project-timeline"} ref={grid}>
      {children}
      <span className="project-thread" ref={track} aria-hidden="true"><span /></span>
    </div>
  );
}
