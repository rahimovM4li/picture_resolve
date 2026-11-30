"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { homeSectionStart } from "./home-scroll-progress";

const sceneViewport =
  "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

const entranceTargets = [
  ".cine-title",
  ".proof-clients h2",
  ".client-logo-card",
  ".v3-opening > *",
  ".v3-pair article",
  ".v3-chart-story > div",
  ".v3-intro",
  ".v3-ring-head > div",
  ".v3-pull",
  ".v3-difference blockquote",
  ".v3-ending > *",
  ".v3-stat-grid > div",
  ".proof-split-heading > :not(.cine-title)",
  ".home-service-body",
  ".project-showcase-card",
  ".proof-person-lead",
  ".proof-person-bio",
  ".v3-faq-item",
  ".v3-contact-copy",
  ".v3-contact-panel",
].join(",");

function observeEntrances(root: HTMLElement) {
  const preference = matchMedia("(prefers-reduced-motion: no-preference)");
  const played = new WeakSet<Element>();
  const effects = new Set<Animation>();
  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    let logoOrder = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      played.add(target);
      if (target.contains(document.activeElement) || boundingClientRect.top < 72) continue;
      const isLogo = target.classList.contains("client-logo-card");
      const effect = target.animate(
        isLogo ? [
          { opacity: 0, transform: "perspective(850px) translateY(48px) rotateX(-9deg) scale(.96)" },
          { opacity: 1, transform: "perspective(850px) translateY(0) rotateX(0) scale(1)" },
        ] : [
          { opacity: 0.62, transform: "translateY(17px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: isLogo ? 780 : 540,
          delay: isLogo ? Math.min(logoOrder++ * 75, 750) : Math.min(order++ * 55, 110),
          easing: "cubic-bezier(.16, 1, .3, 1)",
          fill: "backwards",
        },
      );
      target.setAttribute("data-v3-entered", "");
      effects.add(effect);
      effect.onfinish = () => effects.delete(effect);
    }
  }, { rootMargin: "0px 0px -24px", threshold: 0.08 });

  function synchronize() {
    observer.disconnect();
    effects.forEach((effect) => effect.cancel());
    effects.clear();
    if (!preference.matches) return;
    root.querySelectorAll(entranceTargets).forEach((target) => {
      if (!played.has(target)) observer.observe(target);
    });
  }

  synchronize();
  preference.addEventListener("change", synchronize);
  return () => {
    preference.removeEventListener("change", synchronize);
    observer.disconnect();
    effects.forEach((effect) => effect.cancel());
  };
}

export function HomeEditorialMotion({ children }: { children: ReactNode }) {
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const stopEntrances = observeEntrances(root);
    const logos = root.querySelector(".client-logo-grid");
    const hoverMotion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    function moveLogoLight(event: Event) {
      if (!(event instanceof PointerEvent) || event.pointerType === "touch" || !hoverMotion.matches) return;
      const card = event.target;
      if (!(card instanceof HTMLElement) || !card.classList.contains("client-logo-card")) return;
      card.style.setProperty("--light-x", event.offsetX + "px");
      card.style.setProperty("--light-y", event.offsetY + "px");
    }
    logos?.addEventListener("pointermove", moveLogoLight, { passive: true });
    const viewport = window.matchMedia(sceneViewport);
    const initialHash = window.location.hash;
    const initialTarget = initialHash && document.getElementById(initialHash.slice(1));
    const userInput = new AbortController();
    let restoreFrame = 0;
    let shouldRestore = Boolean(initialTarget);
    if (shouldRestore) {
      const cancelRestore = () => {
        shouldRestore = false;
        userInput.abort();
      };
      for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
        window.addEventListener(event, cancelRestore, { passive: true, signal: userInput.signal });
      }
    }
    let revision = 0;
    let dispose: (() => void) | undefined;

    function restoreInitialSection(current: number, afterScroll?: () => void) {
      if (!shouldRestore || !initialTarget) return;
      void document.fonts.ready.then(() => {
        if (current !== revision || !shouldRestore) return;
        restoreFrame = requestAnimationFrame(() => {
          if (current !== revision) return;
          if (shouldRestore && window.location.hash === initialHash) {
            window.scrollTo({ top: homeSectionStart(initialTarget), behavior: "instant" });
            afterScroll?.();
          }
          shouldRestore = false;
          userInput.abort();
        });
      });
    }

    async function synchronize() {
      const current = ++revision;
      dispose?.();
      dispose = undefined;
      if (!root || !viewport.matches) {
        restoreInitialSection(current);
        return;
      }

      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (current !== revision) return;
      gsap.registerPlugin(ScrollTrigger);

      const process = root.querySelector<HTMLElement>(".home-process")!;
      const stages = Array.from(
        process.querySelectorAll<HTMLElement>(".home-process-list li"),
      );
      const copies = stages.map((stage) =>
        stage.querySelector<HTMLElement>(".home-stage-copy")!,
      );
      const layers = stages.map((stage) =>
        stage.querySelector<HTMLElement>(".home-stage-frame")!,
      );
      const bar = process.querySelector(".home-process-progress > span");
      process.dataset.processPin = "";

      const context = gsap.context(() => {
        const paragraph = root.querySelector<HTMLElement>(".home-manifesto");
        if (paragraph) gsap.fromTo(
          paragraph.children,
          { opacity: 0.46 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: paragraph,
              start: "top 75%",
              end: "bottom 45%",
              scrub: true,
            },
          },
        );

        animateProcess();
      }, root);

      function animateProcess() {
        const markStage = (index: number) => {
          stages.forEach((stage, i) =>
            stage.toggleAttribute("data-active", index === i),
          );
        };
        markStage(0);
        gsap.set(copies.slice(1), { opacity: 0, y: 16 });
        gsap.set(layers.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(bar, { scaleY: 1 / stages.length });
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: process,
            start: "top top",
            end: () => "+=" + Math.round(innerHeight * (stages.length - 1) * 0.58),
            scrub: 0.42,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
          onUpdate() {
            markStage(Math.round(this.progress() * (stages.length - 1)));
          },
        });
        for (let i = 1; i < stages.length; i++) {
          timeline
            .to(
              layers[i],
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1,
                ease: "power2.inOut",
              },
              i - 1,
            )
            .fromTo(
              layers[i].querySelector("img"),
              { scale: 1.3 },
              { scale: 1, duration: 1, ease: "power2.out" },
              i - 1,
            )
            .to(copies[i - 1], { opacity: 0, y: -12, duration: 0.38 }, i - 1)
            .to(copies[i], { opacity: 1, y: 0, duration: 0.44 }, i - 0.61)
            .to(
              bar,
              { scaleY: (i + 1) / stages.length, duration: 1, ease: "none" },
              i - 1,
            );
        }
      }
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      const reviewDisclosure = root.querySelector(".home-review-more");
      const refreshReviewLayout = () => ScrollTrigger.refresh();
      reviewDisclosure?.addEventListener("toggle", refreshReviewLayout);
      restoreInitialSection(current, () => ScrollTrigger.update());
      dispose = () => {
        reviewDisclosure?.removeEventListener("toggle", refreshReviewLayout);
        context.revert();
        delete process.dataset.processPin;
        stages.forEach((stage) => stage.removeAttribute("data-active"));
        ScrollTrigger.refresh();
      };
    }

    const update = () => {
      void synchronize();
    };
    update();
    viewport.addEventListener("change", update);
    return () => {
      revision++;
      userInput.abort();
      cancelAnimationFrame(restoreFrame);
      stopEntrances();
      logos?.removeEventListener("pointermove", moveLogoLight);
      viewport.removeEventListener("change", update);
      dispose?.();
    };
  }, []);
  return (
    <div className="home-editorial" data-home-entrances="" ref={section}>
      {children}
    </div>
  );
}
