import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { POST } from "../app/api/inquiry/route";

test("Homepage prüft Firma und Filmart zusätzlich zum bestehenden Anfrageformular", async () => {
  const values = {
    id: randomUUID(),
    form: "homepage",
    website: "",
    company: "",
    name: "Filmtest",
    email: "qa@example.test",
    budget: "",
    phone: "",
    description: "Bewerbenden den Arbeitsplatz zeigen.",
    privacy: true,
    service: "beratung",
  };
  const response = await POST(
    new Request("http://localhost/api/inquiry/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  );
  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({
    status: "invalid",
    errors: { company: expect.any(String), service: expect.any(String) },
  });
});

test("Die kurzen Leistungs-URLs öffnen die existierende kanonische Seite", async ({
  request,
}) => {
  for (const [alias, canonical] of [
    ["/imagefilm/", "/leistungen/imagefilme/"],
    ["/recruitingfilm/", "/leistungen/recruitingfilme/"],
  ]) {
    const response = await request.get(alias, { maxRedirects: 0 });
    expect(response.status(), alias).toBe(200);
    expect(await response.text()).toContain(
      `rel="canonical" href="https://pictureresolve.com${canonical}"`,
    );
  }
});

test("FAQ lässt sich per Tastatur öffnen; die Startseite meldet Pflichtfelder und Versandstatus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const question = page.locator("#faq summary").first();
  await expect(page.locator("#faq details")).toHaveCount(6);
  await question.focus();
  await question.press("Enter");
  await expect(page.locator("#faq details").first()).toHaveAttribute(
    "open",
    "",
  );
  await expect(page.locator("#faq details p").first()).toBeVisible();
  await question.press("Space");
  await expect(page.locator("#faq details p").first()).toBeHidden();

  const form = page.locator("#anfrage-formular");
  const submit = form.getByRole("button", {
    name: /Projekt anfragen|Testanfrage prüfen/i,
  });
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(form.locator('[name="name"]')).toBeFocused();
  await expect(form.locator("#company-error")).toBeVisible();
  await form.getByLabel("Name", { exact: true }).fill("Lea Beispiel");
  await form.getByLabel("Firma", { exact: true }).fill("QA Musterfirma");
  await form.getByLabel("E-Mail", { exact: true }).fill("qa@example.test");
  await form
    .getByLabel("Projektziel", { exact: true })
    .fill("Unseren Ausbildungsalltag zeigen.");
  await form.getByRole("checkbox").check();
  await form
    .getByRole("radio", { name: "Recruitingfilm", exact: true })
    .check();
  const reply = "Lokale Testunterbrechung.";
  await page.route("**/api/inquiry/", (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      form: "homepage",
      company: "QA Musterfirma",
      service: "recruitingfilme",
    });
    return route.fulfill({
      status: 503,
      json: { status: "failed", message: reply },
    });
  });
  await submit.click();
  await expect(form.getByText(reply)).toBeVisible();
  await expect(form.getByLabel("Projektziel", { exact: true })).toHaveValue(
    "Unseren Ausbildungsalltag zeigen.",
  );
});

test("Beide kurzen Leistungs-URLs wählen im mobilen Anfrageweg die passende Filmart", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [alias, slug, label] of [
    ["/imagefilm/", "imagefilme", "Imagefilm"],
    ["/recruitingfilm/", "recruitingfilme", "Recruitingfilm"],
  ]) {
    await page.goto(alias);
    const button = page.locator(".pr-campaign-bar a");
    await expect(button).toHaveAttribute("href", "/kontakt/?leistung=" + slug);
    await button.click();
    await expect(page.getByRole("radio", { name: label, exact: true })).toBeChecked();
  }
});
