"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { homeSectionStart } from "./home-scroll-progress";

const sceneViewport =
  "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";
const logoStagger = 110;
const phoneViewport = "(max-width: 700px)";

const entranceTargets = [
  ".cine-title",
  ".proof-clients h2",
  ".client-logo-card",
  ".v3-opening > :not(.v3-investment-copy)",
  ".v3-investment-copy > *",
  ".v3-pair article",
  ".v3-chart-story > div",
  ".v3-chart",
  ".v3-intro",
  ".v3-ring-head > div",
  ".v3-pull:not(.v3-investment *)",
  ".v3-difference blockquote",
  ".v3-ending:not(.v3-investment *) > *",
  ".v3-investment .v3-ending",
  ".v3-investment .v3-data > h3",
  ".v3-stat",
  ".proof-split-heading > :not(.cine-title)",
  ".home-service-body",
  ".project-showcase-heading .proof-intro",
  ".proof-person-lead",
  ".proof-person-bio",
  ".v3-faq-item",
  ".v3-contact-copy",
  ".v3-contact-panel",
].join(",");

function animateStat(card: Element, delay: number, duration: number, easing: string) {
  const value = card.querySelector<HTMLElement>("[data-stat-percent]");
  const meter = card.querySelector(".v3-stat-meter span");
  if (!value || !meter) return () => {};
  const percent = Number(value.dataset.statPercent);
  const decimals = String(percent).split(".")[1]?.length ?? 0;
  const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: decimals });
  let frame = 0;
  const fill = meter.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
    duration, delay, easing, fill: "backwards",
  });
  function draw() {
    const progress = fill.effect?.getComputedTiming().progress ?? 0;
    value!.dataset.counting = format.format(percent * progress) + " %";
    frame = requestAnimationFrame(draw);
  }
  function clear() {
    cancelAnimationFrame(frame);
    value!.removeAttribute("data-counting");
  }
  draw();
  fill.onfinish = clear;
  return () => {
    fill.cancel();
    clear();
  };
}

function observeEntrances(root: HTMLElement) {
  const preference = matchMedia("(prefers-reduced-motion: no-preference)");
  const phone = matchMedia(phoneViewport);
  const played = new WeakSet<Element>();
  const cleanups = new Set<() => void>();
  let observer: IntersectionObserver | undefined;
  let nextLogoStart = 0;

  function enter(entries: IntersectionObserverEntry[], observer: IntersectionObserver, mobile: boolean, easing: string) {
    let order = 0;
    const now = performance.now();
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      played.add(target);
      if (target.contains(document.activeElement) || boundingClientRect.top < 72) continue;
      if (target.matches(".v3-uses, .v3-chart")) {
        target.setAttribute("data-v3-entered", "");
        continue;
      }
      const isLogo = target.classList.contains("client-logo-card");
      const isStat = target.classList.contains("v3-stat");
      let delay;
      if (isLogo) {
        // Keep the stagger when successive rows enter in separate observer callbacks.
        delay = Math.max(0, nextLogoStart - now);
        if (mobile) delay = Math.min(delay, 220);
        nextLogoStart = now + delay + logoStagger;
      } else {
        delay = Math.min(order++, 2) * (mobile ? 76 : 55);
      }
      const duration = mobile
        ? (isLogo ? 720 : isStat ? 960 : 880)
        : (isLogo ? 320 : isStat ? 620 : 540);
      const desktopLogo = isLogo && !mobile;
      const startOpacity = isStat ? .32 : mobile ? .52 : .62;
      const rise = isStat ? 30 : mobile ? 26 : 17;
      const effect = target.animate(
        desktopLogo ? [
          { opacity: 0, transform: "translateY(25px) scale(.93)", easing },
          { offset: .66, opacity: 1, transform: "translateY(-3px) scale(1.015)", easing },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ] : [
          { opacity: startOpacity, transform: `translateY(${rise}px)` },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration,
          delay,
          easing: desktopLogo ? "linear" : easing,
          fill: "backwards",
        },
      );
      target.setAttribute("data-v3-entered", "");
      const stopCount = isStat ? animateStat(target, delay, duration, easing) : undefined;
      function stop() {
        stopCount?.();
        effect.cancel();
      }
      cleanups.add(stop);
      effect.onfinish = () => {
        stopCount?.();
        cleanups.delete(stop);
      };
    }
  }

  function synchronize() {
    observer?.disconnect();
    cleanups.forEach(stop => stop());
    cleanups.clear();
    nextLogoStart = 0;
    if (!preference.matches) return;
    const mobile = phone.matches;
    const styles = getComputedStyle(root);
    const easing = styles.getPropertyValue(mobile ? "--home-entrance-ease" : "--ease").trim() || "ease-out";
    // On phones, start before the unanimated block would be visible at the bottom edge.
    const viewport = new IntersectionObserver(
      (entries, source) => {
        if (source === observer && preference.matches) enter(entries, source, mobile, easing);
      },
      mobile ? { threshold: 0 } : { rootMargin: "0px 0px -24px", threshold: 0.08 },
    );
    observer = viewport;
    root.querySelectorAll(entranceTargets).forEach((target) => {
      if (!played.has(target)) viewport.observe(target);
    });
  }

  synchronize();
  preference.addEventListener("change", synchronize);
  phone.addEventListener("change", synchronize);
  return () => {
    preference.removeEventListener("change", synchronize);
    phone.removeEventListener("change", synchronize);
    observer?.disconnect();
    observer = undefined;
    cleanups.forEach(stop => stop());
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

      }, root);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      const reviewDisclosure = root.querySelector(".home-review-more");
      const refreshReviewLayout = () => ScrollTrigger.refresh();
      reviewDisclosure?.addEventListener("toggle", refreshReviewLayout);
      restoreInitialSection(current, () => ScrollTrigger.update());
      dispose = () => {
        reviewDisclosure?.removeEventListener("toggle", refreshReviewLayout);
        context.revert();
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
