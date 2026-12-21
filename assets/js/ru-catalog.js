(() => {
  "use strict";
  const phone = "8615908080040";
  const normalize = text => String(text).toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9]/g, "");
  const wa = text => "https://api.whatsapp.com/send?phone=" + phone + "&text=" + encodeURIComponent(text);
  const link = (href, label) => {
    const element = document.createElement("a");
    element.href = href;
    element.textContent = label;
    return element;
  };
  const form = document.querySelector("[data-ru-lookup]");
  if (form) {
    const field = form.querySelector("input");
    const box = document.querySelector("[data-ru-results]");
    let catalog;
    let request = 0;
    const find = async event => {
      event.preventDefault();
      const seq = ++request;
      const raw = field.value.trim();
      const key = normalize(raw);
      box.replaceChildren();
      if (key.length < 2) {
        box.textContent = "Введите не менее двух букв или цифр.";
        return;
      }
      box.textContent = "Идёт поиск…";
      try {
        if (!catalog) {
          catalog = fetch("/assets/data/ru-catalog.json?v=20261221-1").then(r => {
            if (!r.ok) throw new Error("catalog");
            return r.json();
          });
        }
        const items = await catalog;
        if (seq !== request) return;
        const matches = items.map(item => {
          const title = normalize(item.title);
          const score = title === key ? 5 : title.includes(key) ? 4 :
            item.codes.includes(key) ? 3 : item.codes.some(number => number.includes(key)) ? 2 :
            item.keywords.includes(key) ? 1 : 0;
          return {item, score};
        }).filter(row => row.score > 0).sort((a,b) => b.score-a.score);
        box.textContent = matches.length ? "Найдено: " + matches.length + (matches.length > 15 ? ". Первые 15 результатов" : "") : "Совпадений нет. Проверьте номер или отправьте запрос на подбор.";
        matches.slice(0,15).forEach(({item,score}) => {
          const a = link(item.url, item.title);
          const context = document.createElement("small");
          context.textContent = score === 2 || score === 3 ? "Упоминание в справочной таблице · " + item.family : item.family;
          a.append(context);
          box.append(a);
        });
      } catch {
        catalog = null;
        if (seq !== request) return;
        box.textContent = "Не удалось загрузить каталог. Попробуйте ещё раз или запросите подбор.";
      }
      const quote = link(wa("Здравствуйте! Прошу подобрать деталь по запросу: " + raw), "Запросить подбор в WhatsApp ↗");
      quote.rel = "nofollow noopener noreferrer";
      quote.target = "_blank";
      box.append(quote);
    };
    form.addEventListener("submit", find);
    field.addEventListener("input", () => { ++request; box.replaceChildren(); });
  }
  const rfq = document.querySelector("[data-ru-quote]");
  if (rfq) {
    const refresh = () => {
      const part = rfq.querySelector("[name=part]").value.trim();
      const details = rfq.querySelector("[name=details]").value.trim();
      const body = ["Здравствуйте! Прошу сообщить цену и срок поставки.", part, details, location.origin + location.pathname].filter(Boolean).join("\n");
      rfq.querySelector("[data-wa]").href = wa(body);
      rfq.querySelector("[data-email]").href = "mailto:2000@pratt-oil.com?subject=" + encodeURIComponent("Запрос на поставку " + part) + "&body=" + encodeURIComponent(body);
    };
    rfq.addEventListener("input", refresh);
    rfq.addEventListener("submit", event => { event.preventDefault(); refresh(); });
    refresh();
    document.addEventListener("click", event => {
      const button = event.target.closest("[data-drawing]");
      if (!button) return;
      rfq.querySelector("[name=part]").value = button.textContent.trim();
      refresh();
      rfq.querySelector("[name=details]").focus({preventScroll:true});
    });
  }
})();
