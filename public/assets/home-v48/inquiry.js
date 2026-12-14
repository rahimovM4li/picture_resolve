(() => {
  const form = document.getElementById("anfrage-formular");
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById("inquiry-status");
  let id;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "";
    try {
      // Reuse the request ID on retries, including after a lost response.
      id ??= crypto.randomUUID();
      const fields = new FormData(form);
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(fields),
          privacy: fields.has("privacy"),
          form: "home-v48",
          id,
        }),
      });
      const result = await response.json();
      if (response.ok && ["accepted", "demo"].includes(result.status)) {
        form.hidden = true;
        status.textContent =
          result.status === "demo"
            ? "Ihre Testanfrage wurde geprüft. In der Kundenvorschau erfolgt kein Versand."
            : "Ihre Anfrage wurde gesendet. Vielen Dank für Ihr Filmbriefing.";
      } else if (result.status === "invalid") {
        status.textContent = Object.values(result.errors).join(" ");
        form.elements.namedItem(Object.keys(result.errors)[0])?.focus?.();
      } else if (result.message) {
        status.textContent = result.message;
      } else {
        throw new Error();
      }
    } catch {
      status.textContent =
        "Der Versandstatus konnte nicht abgerufen werden. Ihre Angaben sind erhalten. Prüfen Sie die Verbindung und versuchen Sie es erneut.";
    } finally {
      button.disabled = form.hidden;
    }
  });
  button.disabled = false;
})();
