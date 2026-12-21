(() => {
  const guide = document.querySelector(".wear-guide[data-model]");
  if (!guide) return;
  const draft = guide.querySelector("#wear-request");
  const quantities = [...guide.querySelectorAll(".quantity input")];
  const notice = guide.querySelector(".wear-notice");
  const rebuild = guide.querySelector(".wear-rebuild");
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const model = guide.dataset.model;
  const placeholder = "[Part number, description and quantity]";
  let lastLines = "";
  let prepared = "";

  function lines() {
    return quantities.filter(input => input.validity.valid && input.valueAsNumber > 0)
      .map(input => {
        const cells = input.closest("tr").cells;
        return cells[0].textContent.trim() + " — " + cells[1].textContent.trim() + " × " + input.valueAsNumber;
      }).join("\n") || placeholder;
  }

  function resetDraft() {
    lastLines = lines();
    draft.value = [
      "Please quote the following parts for " + model + ".",
      "Fluid end ID / revision [   ]",
      "Drawing number [   ]",
      "", lastLines, "",
      "Please confirm the contents and unit of sale for each line, unit prices and lead time.",
      "Delivery to [city, country]",
      canonical
    ].join("\n");
    rebuild.hidden = true;
    notice.textContent = "";
  }

  function update() {
    notice.textContent = "";
    const invalid = quantities.find(input => !input.validity.valid);
    if (invalid) {
      notice.textContent = "Enter a whole quantity from 1 to 99,999 or leave the field empty.";
      return;
    }
    const next = lines();
    if (next === lastLines) {
      rebuild.hidden = true;
      return;
    }
    // Keep manual changes outside the generated lines, including drawing details.
    if (!draft.value.includes(lastLines)) {
      notice.textContent = "The parts list was edited. Table changes are paused. Copy your edited draft or rebuild it to restore the table quantities.";
      rebuild.hidden = false;
      return;
    }
    draft.value = draft.value.replace(lastLines, () => next);
    lastLines = next;
    rebuild.hidden = true;
  }

  async function useDraft(method) {
    const invalid = quantities.find(input => !input.validity.valid);
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    const message = draft.value.trim();
    if (!message) {
      notice.textContent = "Enter a request or rebuild it from the table.";
      rebuild.hidden = false;
      draft.focus();
      return;
    }
    if (method === "copy") {
      try {
        await navigator.clipboard.writeText(message);
        notice.textContent = "Request copied.";
      } catch {
        draft.select();
        notice.textContent = "Select Copy on your device or press Ctrl+C.";
      }
      return;
    }
    if (!rebuild.hidden) {
      notice.textContent = "The table and draft differ. Copy the edited draft or replace it with the current quantities.";
      return;
    }
    // Only open an external draft on a deliberate click. Keep its contents out of the DOM links and analytics.
    const email = method === "email";
    const destination = email
      ? "mailto:2000@pratt-oil.com?subject=" + encodeURIComponent(model + " parts inquiry") + "&body=" + encodeURIComponent(message.replace(/\n/g, "\r\n"))
      : "https://api.whatsapp.com/send?phone=8615908080040&text=" + encodeURIComponent(message);
    window.open(destination, email ? "_self" : "_blank", "noopener,noreferrer");
    notice.textContent = "Review the draft in your app before sending. If it did not open, use Copy request.";
    if (prepared !== method + message) {
      prepared = method + message;
      document.dispatchEvent(new CustomEvent("pratt:inquiry-draft-prepared", {
        detail: {form_kind: "other", contact_method: method}
      }));
    }
  }

  quantities.forEach(input => input.addEventListener("input", update));
  draft.addEventListener("input", () => { notice.textContent = ""; });
  rebuild.addEventListener("click", resetDraft);
  guide.querySelectorAll("button[data-method]").forEach(button => {
    button.addEventListener("click", () => useDraft(button.dataset.method));
  });
  resetDraft();
  guide.querySelector(".wear-tool").hidden = false;
  guide.querySelector(".wear-contact").hidden = true;
  guide.classList.add("is-interactive");
})();
