import { expect, test } from "@playwright/test";

const screens = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

for (const viewport of screens) {
  test(`homepage visual baseline · ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: /^Film ansehen/ });
    await expect(trigger.locator(".reel-play")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter((image) => image.loading !== "lazy").map((image) => image.decode().catch(() => undefined)));
    });
    await expect(page).toHaveScreenshot(`home-v3-${viewport.width}.png`, { animations: "disabled", maxDiffPixelRatio: 0.015 });
    const panels = page.locator(".v3-ring-panel");
    await expect(panels).toHaveCount(2);
    const left = (await panels.first().boundingBox())!;
    const right = (await panels.last().boundingBox())!;
    expect(Math.abs(left.y - right.y)).toBeLessThan(1);
    expect(right.x).toBeGreaterThan(left.x);
    expect(left.width).toBeGreaterThan(100);
  });
}

test("visitor color preference preserves the intended hero contrast", async ({ page }) => {
  await page.goto("/");
  const headingColor = () => page.getByRole("heading", { level: 1 }).evaluate((element) => getComputedStyle(element).color);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  const light = await headingColor();
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  expect(await headingColor()).toBe(light);
});

