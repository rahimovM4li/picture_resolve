(() => {
  const form = document.getElementById("anfrage-formular");
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById("inquiry-status");
  const isPrivacy = form.classList.contains("ds-form");
  const topics = [...form.querySelectorAll("button[data-service]")];
  let id;

  function chooseTopic(active) {
    for (const topic of topics) {
      const selected = topic === active;
      topic.classList.toggle("on", selected);
      topic.setAttribute("aria-checked", String(selected));
      topic.tabIndex = selected ? 0 : -1;
    }
  }
  if (isPrivacy) {
    chooseTopic(topics[0]);
    topics.forEach((topic, index) => {
      topic.addEventListener("click", () => chooseTopic(topic));
      topic.addEventListener("keydown", (event) => {
        const step = {
          ArrowRight: 1,
          ArrowDown: 1,
          ArrowLeft: -1,
          ArrowUp: -1,
        }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = topics[(index + step + topics.length) % topics.length];
        chooseTopic(next);
        next.focus();
      });
    });
  }

  function validatePrivacy() {
    let firstInvalid;
    for (const field of form.querySelectorAll("[required]")) {
      const invalid = !field.validity.valid || !field.value.trim();
      (field.closest(".ds-consent") ?? field).classList.toggle("err", invalid);
      field.setAttribute("aria-invalid", String(invalid));
      if (invalid) firstInvalid ??= field;
    }
    firstInvalid?.focus();
    return !firstInvalid;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    status.textContent = "";
    if (isPrivacy && !validatePrivacy()) return;
    button.disabled = true;
    let sent = false;
    try {
      // Reuse the request ID on retries, including after a lost response.
      id ??= crypto.randomUUID();
      const fields = new FormData(form);
      if (isPrivacy)
        fields.set(
          "service",
          form.querySelector("[data-service].on").dataset.service,
        );
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(fields),
          privacy: fields.has("privacy"),
          form: isPrivacy ? "privacy" : "home-v48",
          id,
        }),
      });
      const result = await response.json();
      if (response.ok && ["accepted", "demo"].includes(result.status)) {
        sent = true;
        if (!isPrivacy) form.hidden = true;
        if (result.status === "demo")
          status.textContent =
            "Ihre Testanfrage wurde geprüft. In der Kundenvorschau erfolgt kein Versand.";
        else if (isPrivacy) form.querySelector(".ds-thanks").hidden = false;
        else
          status.textContent =
            "Ihre Anfrage wurde gesendet. Vielen Dank für Ihr Filmbriefing.";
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
      button.disabled = sent;
    }
  });
  button.disabled = false;
})();
