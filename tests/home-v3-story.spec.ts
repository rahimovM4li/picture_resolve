import { expect, test } from "@playwright/test";

const chapters = [
  ["start", "dark"],
  ["zusammenarbeit", "light"],
  ["wettbewerb", "light"],
  ["leistungen", "dark"],
  ["projekte", "dark"],
  ["google-bewertungen", "dark"],
  ["vergleich", "light"],
  ["unterschied", "dark"],
  ["investition", "light"],
  ["prozess", "dark"],
  ["faq", "light"],
  ["kontakt", "dark"],
];

test("investment percentages count up when scrolled into view and settle at the original values", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const first = page.locator("#investition strong[data-stat-percent]").first();
  await expect(first).not.toHaveAttribute("data-counting");
  await first.evaluate(node => node.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect.poll(async () => Number.parseInt(await first.getAttribute("data-counting") ?? "", 10))
    .toBeGreaterThan(0);
  await expect(first).not.toHaveAttribute("data-counting");
  await expect(first).toHaveText("63 %");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#investition");
  await first.scrollIntoViewIfNeeded();
  await expect(first).not.toHaveAttribute("data-counting");
  await expect(first).toHaveText("63 %");
});

test("phone reading controls and service selection still work with the shorter hero", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator("#start");
  await expect(hero.getByRole("heading", { name: "Ihre Konkurrenz ist nur einen Klick entfernt." })).toBeVisible();
  await expect(hero.getByRole("link", { name: "Jetzt anfragen" })).toBeInViewport();
  await expect(hero.getByRole("button", { name: /Film ansehen/i })).toBeInViewport();
  await expect(hero.locator(".eyebrow")).toHaveText("Filmproduktion");
  await expect(hero.locator(".premiere-intro, .mobile-reading")).toHaveCount(0);

  const details = page.locator("#wettbewerb .mobile-reading");
  await expect(details).not.toHaveAttribute("open", "");
  await details.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(details.getByText(/^Wirtschaftlich anspruchsvolle Zeiten/)).toBeVisible();
  await page.keyboard.press("Space");
  await expect(details.getByText(/^Wirtschaftlich anspruchsvolle Zeiten/)).toBeHidden();

  const choice = page.getByRole("navigation", { name: "Filmleistung auswählen" });
  const recruiting = choice.getByRole("link", { name: /Recruitingfilme/i });
  await recruiting.click();
  await expect(recruiting).toHaveAttribute("aria-current", "true");
  const card = page.locator("#leistung-recruitingfilme");
  await expect.poll(() => card.evaluate(el => {
    const bounds = el.getBoundingClientRect();
    const rail = el.parentElement!.getBoundingClientRect();
    return bounds.left >= rail.left - 1 && bounds.right <= rail.right + 1;
  })).toBe(true);
  await card.click();
  await expect(page).toHaveURL(/recruitingfilme?\/?$/);
  await page.goto("/");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(details.getByText(/^Wirtschaftlich anspruchsvolle Zeiten/)).toBeVisible();
  await expect(details.locator("summary")).toBeHidden();
  await expect(choice).toBeHidden();
});

test("the use case chips show full gradients and sweep in sequence when scrolled into view", async ({ page }) => {
  const list = page.locator("#investition .v3-uses");
  const uses = list.getByRole("listitem");
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(uses).toHaveText([
      "Auf Ihrer Website", "In Verkaufsgesprächen", "Auf Social Media",
      "In Recruitingkampagnen", "Bei Messen und Präsentationen",
    ]);
    await expect(list).not.toHaveAttribute("data-v3-entered");
    await expect(uses.first()).toHaveCSS("animation-name", "none");
    await list.evaluate((element) => {
      scrollTo({ top: scrollY + element.getBoundingClientRect().top - innerHeight * 0.7, behavior: "instant" });
    });
    await expect(list).toHaveAttribute("data-v3-entered", "");
    const chips = await uses.evaluateAll((items) =>
      items.map((item) => {
        const box = item.getBoundingClientRect();
        const style = getComputedStyle(item);
        const sweep = getComputedStyle(item, "::before");
        return {
          gradient: style.backgroundImage,
          entry: style.animationName,
          duration: style.animationDuration,
          delay: style.animationDelay,
          sweep: sweep.animationName,
          fits: box.left >= 0 && box.right <= innerWidth,
        };
      }),
    );
    expect(new Set(chips.map((chip) => chip.gradient)).size).toBe(5);
    expect(chips.every((chip) => chip.gradient.startsWith("linear-gradient(") && chip.fits)).toBe(true);
    expect(chips.every((chip) => chip.entry === "use-chip-enter" && chip.sweep === "use-chip-sweep")).toBe(true);
    expect(new Set(chips.map((chip) => chip.duration))).toEqual(new Set([width <= 700 ? "0.82s" : "0.52s"]));
    expect(chips.map((chip) => chip.delay)).toEqual(["0s", "0.07s", "0.14s", "0.21s", "0.28s"]);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#investition");
  await expect(uses.first()).toHaveCSS("background-image", /^linear-gradient/);
  await expect(uses.first()).toHaveCSS("animation-name", "none");
  expect(await uses.first().evaluate((item) => getComputedStyle(item, "::before").content)).toBe("none");
});

test("Twelve chapters retain the briefing order, themes and editorial evidence", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.locator("#start");
  await expect(hero).not.toContainText("Picture Resolve entwickelt professionelle Imagefilme und Recruitingfilme");
  await expect(hero.getByRole("link", { name: "Unsere Filmprojekte ansehen" })).toHaveCount(0);
  expect(
    await page
      .locator("section[data-v3-theme]")
      .evaluateAll((nodes) =>
        nodes.map((n) => [n.id, n.getAttribute("data-v3-theme")]),
      ),
  ).toEqual(chapters);
  await expect(page).toHaveTitle(
    "Filmproduktion Düsseldorf | Imagefilme & Recruitingfilme – Picture Resolve",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Picture Resolve entwickelt Imagefilme und Recruitingfilme für Unternehmen in Düsseldorf, NRW und deutschlandweit. Filmprojekt jetzt unverbindlich anfragen.",
  );
  await expect(page.locator("#vergleich .v3-chart small")).toContainText(
    "Symbolische Illustration",
  );
  const contact = page.locator("#kontakt");
  await expect(contact.getByRole("link", { name: "Jetzt anfragen", exact: true })).toHaveCount(1);
  await expect(contact.locator(".inquiry-submit")).toHaveAccessibleName(/^(Jetzt anfragen|Testanfrage prüfen)$/);
  await expect(page.locator("#investition .v3-stat-grid strong")).toHaveText([
    "63 %",
    "85 %",
  ]);
  await expect(page.locator("#investition .v3-source a")).toHaveAttribute(
    "href",
    "https://wyzowl.com/video-marketing-statistics/",
  );
  await expect(page.locator("#prozess .home-process-list li")).toHaveCount(4);
  await expect(page.locator("#faq details")).toHaveCount(6);
  await expect(page.locator("main")).not.toContainText("AN ALI");
});

test("the comparison curve and its light sweep follow scroll position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#vergleich");
  await page.evaluate(() => document.fonts.ready);
  const chart = page.locator(".v3-chart");
  const reveal = chart.locator(".v3-chart-reveal");
  const light = chart.locator(".v3-chart-sweep");
  const width = () => reveal.evaluate((node) => {
    const transform = getComputedStyle(node).transform;
    return transform === "none" ? 1 : new DOMMatrixReadOnly(transform).a;
  });
  const placeAt = (fraction: number) => chart.evaluate((node, at) => {
    scrollTo({ top: scrollY + node.getBoundingClientRect().top - innerHeight * at, behavior: "instant" });
  }, fraction);

  await placeAt(.98);
  await expect.poll(width).toBeLessThan(.02);
  await placeAt(.63);
  await expect.poll(width).toBeGreaterThan(.2);
  await expect.poll(width).toBeLessThan(.85);
  await expect(light).toHaveCSS("opacity", "1");
  await placeAt(.21);
  await expect.poll(width).toBeGreaterThan(.99);
  await expect(light).toHaveCSS("opacity", "0");
  await placeAt(.98);
  await expect.poll(width).toBeLessThan(.02);
});

test("Both packaging views remain visible and keyboard adjustable with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#vergleich");
  const slider = page.getByRole("slider", {
    name: "Bildaufteilung des Ringvergleichs",
  });
  await slider.focus();
  await slider.press("End");
  await expect(slider).toHaveValue("82");
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    /Schmuckschatulle 82 %/,
  );
  const panels = page.locator(".v3-ring-panel");
  expect((await panels.first().boundingBox())!.width).toBeGreaterThan(
    (await panels.last().boundingBox())!.width,
  );
  await slider.press("Home");
  await expect(slider).toHaveValue("18");
  await expect(page.locator(".v3-chart-reveal")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".v3-chart-reveal")).toHaveCSS("transform", "none");
  await expect(page.locator(".v3-chart-sweep")).toHaveCSS("opacity", "0");
});

test("A direct chapter link stays aligned after desktop scroll scenes initialize", async ({ page }) => {
  await page.goto("/#faq");
  await expect(page.locator(".home-process-list .process-card")).toHaveCount(4);
  const faq = page.locator("#faq");
  const faqLink = page.getByRole("navigation", { name: "Abschnitte der Startseite" }).getByRole("link", { name: "FAQ" });
  await expect(faqLink).toHaveAttribute("aria-current", "location");
  await expect.poll(() =>
    faq.evaluate((section) => Math.abs(section.getBoundingClientRect().top -
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))),
  ).toBeLessThan(3);
  const title = page.locator(".proof-process-title");
  expect(await title.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(2);
});

test("Mobile chapter entrances animate complete text blocks and settle in their reading position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const heading = page.locator("#wettbewerb h2");
  await expect(heading).not.toHaveAttribute("data-v3-entered");
  const timing = await heading.evaluate((node) => new Promise<EffectTiming | undefined>((resolve) => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      resolve(node.getAnimations()[0]?.effect?.getTiming());
    });
    observer.observe(node, { attributes: true, attributeFilter: ["data-v3-entered"] });
    const top = node.getBoundingClientRect().top + scrollY - innerHeight * 0.62;
    scrollTo({ top, behavior: "instant" });
  }));
  expect(timing).toMatchObject({ duration: 880, easing: "ease-out" });
  await expect(heading).toHaveAttribute("data-v3-entered", "");
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(heading).toHaveCSS("transform", "none");
  const service = page.locator("#leistungen .home-service-card").first();
  const [image, copy] = await service.evaluate((card) =>
    [".home-service-image", ".home-service-body"].map((selector) => {
      const { top, bottom } = card.querySelector(selector)!.getBoundingClientRect();
      return { top, bottom };
    }),
  );
  expect(copy.top).toBeGreaterThanOrEqual(image.bottom - 1);
  await page.goto("/#prozess");
  await page.reload();
  await expect.poll(() =>
    page.locator("#prozess").evaluate((section) => Math.abs(section.getBoundingClientRect().top -
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))),
  ).toBeLessThan(3);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).not.toHaveAttribute("data-v3-entered");
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(heading).toHaveCSS("transform", "none");
});
