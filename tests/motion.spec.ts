import { expect, test, type Locator, type Page } from "@playwright/test";

async function scrollToY(page: Page, top: number) {
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
}

function transformOf(element: Locator) {
  return element.evaluate((node) => {
    const transform = getComputedStyle(node).transform;
    const matrix = transform === "none" ? new DOMMatrix() : new DOMMatrix(transform);
    return { scale: matrix.m11, x: matrix.m41, y: matrix.m42, tilt: Math.abs(matrix.m13) + Math.abs(matrix.m23) };
  });
}

function insetOf(element: Locator) {
  return element.evaluate((node) => {
    const match = getComputedStyle(node).clipPath.match(/^inset\((-?[\d.]+)/);
    return match ? Number(match[1]) : 0;
  });
}

test("short desktop hero keeps its headline and inquiry action in view", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  const frame = page.locator("[data-hero-parallax]");
  await expect.poll(() => frame.evaluate((node) => (node as HTMLElement).style.transform)).not.toBe("");
  const hero = page.locator("#start");
  await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport();
  const inquiry = hero.getByRole("link", { name: "Jetzt anfragen" });
  await expect(inquiry).toBeInViewport();
  await expect(inquiry).toHaveCSS("background-image", "none");
  await expect(inquiry).toHaveCSS("box-shadow", "none");
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("portrait opening leaves the centre of the hero photograph visible from the first frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const frame = page.locator("[data-hero-parallax]");
  const mattes = await frame.evaluate((node) => {
    const openings = node.getAnimations({ subtree: true }).filter(
      (effect): effect is CSSAnimation => effect instanceof CSSAnimation && effect.animationName === "open-matte",
    );
    const coverage = () => ["::before", "::after"].map((pseudo) => {
      const style = getComputedStyle(node, pseudo);
      const scale = style.transform === "none" ? 1 : new DOMMatrix(style.transform).m22;
      return parseFloat(style.height) * scale / node.getBoundingClientRect().height;
    });
    for (const opening of openings) {
      opening.pause();
      opening.currentTime = 0;
    }
    const first = coverage();
    openings.forEach((opening) => opening.finish());
    return { count: openings.length, first, last: coverage() };
  });
  expect(mattes.count).toBe(2);
  for (const edge of mattes.first) {
    expect(edge).toBeGreaterThan(0.05);
    expect(edge).toBeLessThan(0.2);
  }
  for (const edge of mattes.last) expect(edge).toBeLessThan(0.001);
  await expect(frame.getByRole("img")).toBeInViewport();
});

test("the portrait hero keeps the full photo width as the copy scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const frame = page.locator("[data-hero-parallax]");
  const photo = frame.getByRole("img");
  await photo.evaluate((image: HTMLImageElement) => image.decode());
  const keepFullWidth = async () => {
    const heroWidth = await frame.evaluate(node => node.closest("section")!.clientWidth);
    await expect.poll(() => frame.evaluate(node => node.getBoundingClientRect().width)).toBeCloseTo(heroWidth, 0);
    const bounds = await photo.evaluate((image: HTMLImageElement) => {
      const { left, width, height } = image.getBoundingClientRect();
      return { left, width, aspect: height / width, naturalAspect: image.naturalHeight / image.naturalWidth };
    });
    expect(bounds.left).toBeCloseTo(0, 0);
    expect(bounds.width).toBeCloseTo(heroWidth, 0);
    expect(bounds.aspect).toBeCloseTo(bounds.naturalAspect, 2);
  };
  await keepFullWidth();
  const heroHeight = await frame.evaluate(node => node.closest("section")!.clientHeight);
  await scrollToY(page, heroHeight * .42);
  await expect.poll(() => page.locator(".premiere-copy").evaluate(node => Number(getComputedStyle(node).opacity))).toBeLessThan(.7);
  await keepFullWidth();
});

test("hero frame contracts to its finish scale, fades copy and restores both in reverse", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  const frame = page.locator("[data-hero-parallax]");
  const copy = page.locator(".premiere-copy");
  const lighting = frame.locator(".premiere-atmosphere");
  const bottom = await frame.evaluate((node) => node.closest("section")!.getBoundingClientRect().bottom + scrollY);
  await expect.poll(async () => (await transformOf(frame)).scale).toBeCloseTo(1, 2);
  await expect(frame).toHaveCSS("border-top-left-radius", "0px");
  const initialLighting = (await transformOf(lighting)).y;
  await scrollToY(page, bottom * .25);
  await expect(frame).toHaveCSS("border-top-left-radius", "24px");
  await scrollToY(page, bottom * 0.5);
  await expect.poll(async () => (await transformOf(frame)).scale).toBeCloseTo(0.93, 2);
  await expect(frame).toHaveCSS("border-top-left-radius", "24px");
  await expect.poll(async () => Math.abs((await transformOf(lighting)).y - initialLighting)).toBeGreaterThan(8);
  await expect.poll(() => copy.evaluate((node) => Number(getComputedStyle(node).opacity))).toBeLessThan(0.5);
  await scrollToY(page, bottom + 2);
  await expect.poll(async () => (await transformOf(frame)).scale).toBeCloseTo(0.86, 2);
  await expect.poll(() => frame.evaluate((node) => parseFloat(getComputedStyle(node).borderTopLeftRadius))).toBeGreaterThan(20);
  await scrollToY(page, 0);
  await expect.poll(async () => (await transformOf(frame)).scale).toBeCloseTo(1, 2);
  await expect(frame).toHaveCSS("border-top-left-radius", "0px");
  await expect.poll(async () => Math.abs((await transformOf(lighting)).y - initialLighting)).toBeLessThan(2);
  await expect(copy).toHaveCSS("opacity", "1");
});

test("service image opens from an inset mask, and pointer feedback settles on exit", async ({ page }) => {
  await page.goto("/leistungen/imagefilme/");
  const clip = page.locator("main [data-cine-clip]").last();
  await expect.poll(() => insetOf(clip)).toBeGreaterThan(85);
  await clip.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => insetOf(clip)).toBeLessThan(1);

  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  const target = page.locator(".proof-hero-actions [data-cine-magnetic]");
  await target.scrollIntoViewIfNeeded();
  const bounds = await target.boundingBox();
  expect(bounds).toBeTruthy();
  await page.mouse.move(bounds!.x + bounds!.width * 0.8, bounds!.y + bounds!.height * 0.75);
  await expect.poll(async () => {
    const { x, y } = await transformOf(target);
    return Math.abs(x) + Math.abs(y);
  }).toBeGreaterThan(1);
  await page.mouse.move(1, 1);
  await expect.poll(async () => {
    const { x, y } = await transformOf(target);
    return Math.abs(x) + Math.abs(y);
  }).toBeLessThan(0.5);
});

test("the service card tilts toward the pointer and returns to its neutral plane", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".home-service-card[data-tilt], .home-service-card[data-cine-tilt]").first();
  const image = card.locator(".home-service-image");
  await expect.poll(() => insetOf(image)).toBeGreaterThan(85);
  await card.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => insetOf(image)).toBeLessThan(1);
  const bounds = await card.boundingBox();
  expect(bounds).toBeTruthy();
  await page.mouse.move(bounds!.x + bounds!.width * 0.8, bounds!.y + bounds!.height * 0.65);
  await expect.poll(async () => (await transformOf(card)).tilt).toBeGreaterThan(0.01);
  await page.mouse.move(1, 1);
  await expect.poll(async () => (await transformOf(card)).tilt).toBeLessThan(0.002);
});

test("logo cards enter individually on scroll and respect publication permissions", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Unternehmen, die auf unsere Arbeit setzen." });
  await expect(section.getByRole("heading")).toBeVisible();
  if (process.env.QA_LOCAL_DESIGN === "1" || process.env.PICTURE_RESOLVE_DEMO === "1") {
    await expect(section.getByRole("listitem")).toHaveCount(11);
    await expect(section.getByText("Entwurfsansicht · Logofreigaben ausstehend")).toBeVisible();
    const cards = section.getByRole("listitem");
    await expect(cards.first()).not.toHaveAttribute("data-v3-entered", "");
    await section.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
    await expect.poll(() => cards.evaluateAll(items => {
      const top = (items[0] as HTMLElement).offsetTop;
      const row = items.filter(item => (item as HTMLElement).offsetTop === top);
      const timing = row.map(item => item.getAnimations()[0]?.effect?.getTiming());
      return timing.length > 1 && timing.every((item, index) =>
        item?.duration === 320 && (index === 0 || (item.delay ?? 0) - (timing[index - 1]?.delay ?? 0) >= 100),
      );
    })).toBe(true);
    for (const name of ["BMW", "Pommes Freunde"]) {
      const mark = section.getByRole("img", { name, exact: true });
      await expect(mark).toHaveAttribute("src", /-farbe\.webp$/);
      await expect(mark).toHaveCSS("filter", "none");
      await expect(mark).toHaveCSS("object-fit", "contain");
    }
    const bmw = cards.filter({ has: page.getByRole("img", { name: "BMW", exact: true }) });
    await bmw.hover();
    await expect.poll(() => bmw.evaluate(el => el.style.getPropertyValue("--light-x"))).not.toBe("");
    await expect.poll(() => bmw.evaluate(el => getComputedStyle(el, "::before").opacity)).toBe("1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => cards.evaluateAll(items => items.flatMap(item => item.getAnimations()).length)).toBe(0);
    await expect(bmw).toHaveCSS("translate", "none");
  } else {
    await expect(section.getByRole("img")).toHaveCount(0);
    await expect(section.getByRole("listitem")).toHaveCount(0);
  }
  await expect(section).toHaveAttribute("data-v3-theme", "light");
});

test("case study presents its stills with a reversible masked image and progress rule", async ({ page }) => {
  await page.goto("/projekte/hopp/");
  const book = page.locator(".scene-book");
  await expect(book).toHaveAttribute("data-sequence", "");
  const nextStage = book.locator("figure").nth(1);
  const caption = nextStage.locator("figcaption");
  const frame = nextStage.locator(".scene-frame");
  const rule = nextStage.locator(".scene-rule b");
  const jumpTo = async (readingLine: number) => {
    await caption.evaluate((node, fraction) => {
      scrollTo({ top: scrollY + node.getBoundingClientRect().top - innerHeight * fraction, behavior: "instant" });
    }, readingLine);
  };
  await jumpTo(0.68);
  await expect.poll(() => insetOf(frame)).toBeGreaterThan(97);
  await jumpTo(0.26);
  await expect.poll(() => insetOf(frame)).toBeLessThan(1);
  await expect.poll(async () => (await transformOf(rule)).scale).toBeGreaterThan(0.97);
  await jumpTo(0.68);
  await expect.poll(() => insetOf(frame)).toBeGreaterThan(97);
  await expect.poll(async () => (await transformOf(rule)).scale).toBeLessThan(0.03);
});

test("the three project carousels respond to arrows and independently wrap their stills", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#projekte");
  const section = page.locator("#projekte");
  const galleries = section.locator(".project-gallery-grid article");
  await expect(galleries).toHaveCount(3);
  const first = galleries.first();
  const status = first.getByRole("status");
  await expect(status).toHaveText("1 / 3");
  const slides = first.getByRole("group", { name: /Projektbilder:/ });
  await slides.focus();
  await page.keyboard.press("ArrowRight");
  await expect(status).toHaveText("2 / 3");
  await first.getByRole("button", { name: "Vorheriges Bild" }).click();
  await expect(status).toHaveText("1 / 3");
  await first.getByRole("button", { name: "Vorheriges Bild" }).click();
  await expect(status).toHaveText("3 / 3");
  await expect(galleries.nth(1).getByRole("status")).toHaveText("1 / 3");
});

test("homepage section strokes reveal their labels and navigate to the selected homepage section", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Abschnitte der Startseite" });
  const entry = navigation.getByRole("link", { name: "Projekte", exact: true });
  const label = entry.locator(".home-section-name");
  const { start, distance } = await page.locator("#projekte").evaluate(node => ({
    start: scrollY + node.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    distance: node.getBoundingClientRect().height,
  }));
  await expect(navigation.getByRole("link", { name: "Start", exact: true })).toHaveAttribute("aria-current", "location");
  await expect(label).toHaveCSS("opacity", "0");
  await entry.hover();
  await expect(label).toHaveCSS("opacity", "1");
  await entry.click();
  await expect(page).toHaveURL(/#projekte$/);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(start - 40);
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - start)).toBeLessThan(2);
  await expect(entry).toHaveAttribute("aria-current", "location");
  await page.mouse.wheel(0, Math.round(distance / 2));
  await expect.poll(async () => Number(await entry.evaluate((el) => el.style.getPropertyValue("--section-progress")))).toBeGreaterThan(0.15);
  const contact = navigation.getByRole("link", { name: "Kontakt" });
  await page.keyboard.press("Tab");
  await contact.focus();
  await expect(contact.locator(".home-section-name")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#kontakt$/);
  await expect(page.locator("#kontakt")).toBeFocused();
  await expect(contact).toHaveAttribute("aria-current", "location");
});

test("only the homepage shows its mobile scroll progress in the header", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Abschnitte der Startseite" });
  const progress = page.locator("header.pr-header").getByRole("progressbar", { name: "Scrollfortschritt der Startseite" });
  await expect(navigation).toBeHidden();
  await expect(progress).toBeVisible();
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await scrollToY(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) / 2));
  await expect(progress).toHaveAttribute("aria-valuenow", "50");
  await scrollToY(page, await page.evaluate(() => document.documentElement.scrollHeight));
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
  await page.goto("/projekte/");
  await expect(progress).toHaveCount(0);
});

test("production timeline alternates cards and reveals them with the scroll position", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const steps = page.locator(".home-process-list li");
  await expect(steps).toHaveCount(4);
  await expect(steps.last().getByRole("heading")).toHaveText("KUNDEN GEWINNEN");
  for (const [i, step] of (await steps.all()).entries()) {
    const card = step.locator(".process-card");
    await step.evaluate(el => scrollBy({top: el.getBoundingClientRect().top - innerHeight + 10, behavior: "instant"}));
    await expect.poll(() => card.evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(.65);
    await step.scrollIntoViewIfNeeded();
    await expect(card).toHaveCSS("opacity", "1");
    const box = (await card.boundingBox())!;
    const marker = (await step.locator(".process-marker").boundingBox())!;
    if (i % 2 === 0) expect(box.x).toBeGreaterThan(marker.x + marker.width);
    else expect(box.x + box.width).toBeLessThan(marker.x);
  }
});

for (const mode of ["mobile", "reduced"] as const) {
  test(`portfolio and process remain legible in document order without pins · ${mode}`, async ({ page }) => {
    if (mode === "mobile") await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: mode === "reduced" ? "reduce" : "no-preference" });
    await page.goto("/");
    const portfolio = page.locator("#projekte");
    const process = page.locator(".home-process");
    const finalStep = process.locator(".home-process-list li").last();
    await finalStep.scrollIntoViewIfNeeded();
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(process.locator(".home-process-list li")).toHaveCount(4);
    if (mode === "mobile") {
      const step = process.locator(".home-process-list li").first();
      const card = step.locator(".process-card");
      for (const [position, min, max] of [[.98, .44, .6], [.64, .62, .99], [.18, .99, 1]]) {
        await step.evaluate((row, fraction) => {
          scrollBy({ top: row.getBoundingClientRect().top - innerHeight * fraction, behavior: "instant" });
        }, position);
        await expect.poll(() => card.evaluate((node, [min, max]) => {
          const opacity = Number(getComputedStyle(node).opacity);
          return opacity >= min && opacity <= max;
        }, [min, max])).toBe(true);
      }
    }
    for (const step of await process.locator(".home-process-list li").all()) {
      await step.scrollIntoViewIfNeeded();
      const frame = step.locator(".home-stage-frame");
      await expect(frame).toBeInViewport();
      await expect(step.getByRole("heading")).toBeVisible();
      expect(await insetOf(frame)).toBe(0);
    }
    const projects = portfolio.locator("a[href]");
    await expect(projects).toHaveCount(5);
    for (const link of await projects.all()) {
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  });
}

test("the Leica and Audi previews wait for scrolling to settle and pause when requested", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#projekte");
  const videos = section.locator("video");
  await expect(videos).toHaveCount(2);
  await expect(videos.first()).not.toHaveAttribute("src", /.+/);
  await section.locator(".project-preview-grid").scrollIntoViewIfNeeded();
  await expect(videos.first()).toHaveAttribute("src", /leica-projekte-loop\.mp4$/);
  await expect(videos.last()).toHaveAttribute("src", /banner-final-loop\.mp4$/);
  await expect.poll(() => videos.evaluateAll(items =>
    items.every(node => {
      const video = node as HTMLVideoElement;
      return !video.paused && video.muted && video.loop && video.currentTime > .1;
    })
  )).toBe(true);
  const pausedWhileScrolling = await videos.evaluateAll((items) => new Promise<boolean>((resolve) => {
    const top = scrollY;
    const start = performance.now();
    function move(now: number) {
      if (now - start >= 300) {
        resolve(items.every((video) => (video as HTMLVideoElement).paused));
        return;
      }
      scrollTo({ top: top + Math.floor((now - start) / 9), behavior: "instant" });
      requestAnimationFrame(move);
    }
    requestAnimationFrame(move);
  }));
  expect(pausedWhileScrolling).toBe(true);
  await expect.poll(() => videos.evaluateAll(items =>
    items.every(video => !(video as HTMLVideoElement).paused)
  )).toBe(true);
  await section.getByRole("button", { name: "Leica-Film pausieren" }).click();
  await expect.poll(() => videos.first().evaluate(video => (video as HTMLVideoElement).paused)).toBe(true);
  await scrollToY(page, 0);
  await expect.poll(() => videos.last().evaluate(video => (video as HTMLVideoElement).paused)).toBe(true);
  await section.locator(".project-preview-grid").scrollIntoViewIfNeeded();
  await expect(section.getByRole("button", { name: "Leica-Film abspielen" })).toBeVisible();
  await expect(section.getByRole("button", { name: "Audi-Filmsequenz pausieren" })).toBeVisible();
});
