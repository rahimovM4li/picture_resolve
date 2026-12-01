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

test("phone reading controls expand the original copy and switch between film services", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const details = page.locator("#start .mobile-reading");
  await expect(details).not.toHaveAttribute("open", "");
  await details.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(details.locator(".proof-hero-body")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(details.locator(".proof-hero-body")).toBeHidden();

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
  await expect(details.locator(".proof-hero-body")).toBeVisible();
  await expect(details.locator("summary")).toBeHidden();
  await expect(choice).toBeHidden();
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
  await expect(page.locator(".v3-curves")).toHaveCSS("animation-name", "none");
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
  await heading.evaluate((node) => {
    const top = node.getBoundingClientRect().top + scrollY - innerHeight * 0.62;
    scrollTo({ top, behavior: "instant" });
  });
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
});
