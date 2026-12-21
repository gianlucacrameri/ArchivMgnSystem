/*
 * Darstellung des Katalogs. Diese Datei musst du nicht anpassen –
 * gepflegt wird nur daten.js (und der Ordner fotos).
 *
 * Alle Texte aus daten.js werden als reiner Text eingesetzt, nie als
 * HTML. Ein Tippfehler oder ein "<" im Namen kann die Seite also nicht
 * kaputt machen.
 */
(function () {
  "use strict";

  /** Ab so vielen Tagen vor dem Ablauf wird auf der Kachel gewarnt. */
  var SOON_DAYS = 30;
  var FOTO_ORDNER = "fotos/";

  var app = document.getElementById("app");
  var dialog = document.getElementById("detail");
  var data = window.ARCHIV;

  // ---------------------------------------------------------------- Hilfen

  /** Erzeugt ein Element; Kinder sind Elemente oder Text (nie HTML). */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "className") node.className = value;
        else if (key.indexOf("on") === 0) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    [].concat(children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === "string" || typeof child === "number" ? document.createTextNode(String(child)) : child);
    });
    return node;
  }

  function text(value) {
    return typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
  }

  /** Für die Suche: klein, ohne Akzente ("Hütchen" findet man mit "hutchen"). */
  function fold(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function parseDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
    if (!match) return null;
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    // 2027-02-31 wäre sonst stillschweigend der 3. März
    return date.getMonth() === Number(match[2]) - 1 ? date : null;
  }

  function formatDate(date) {
    return date.toLocaleDateString("de-CH", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function daysUntil(date) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((date.getTime() - today.getTime()) / 86400000);
  }

  /** Dateiname aus daten.js → Pfad im Ordner fotos (volle Adressen bleiben, wie sie sind). */
  function fotoPfad(name) {
    var value = text(name);
    if (!value) return "";
    if (/^(https?:)?\/\//.test(value) || value.indexOf("/") >= 0) return value;
    return FOTO_ORDNER + value;
  }

  function placeholder(className) {
    return el("div", { className: "placeholder " + (className || ""), "aria-hidden": "true" }, [
      el("span", { className: "placeholder__icon" }, "▢"),
    ]);
  }

  /** Bild, das bei fehlender Datei durch den Platzhalter ersetzt wird. */
  function foto(src, alt, className, lazy) {
    if (!src) return placeholder(className);
    var img = el("img", { src: src, alt: alt, className: className, loading: lazy ? "lazy" : null, decoding: "async" });
    img.addEventListener("error", function () {
      img.replaceWith(placeholder(className));
    });
    return img;
  }

  // ----------------------------------------------- Daten lesen und prüfen

  if (!data || !Array.isArray(data.materialien)) {
    app.appendChild(
      el("div", { className: "notice notice--error" }, [
        el("strong", null, "Die Materialliste konnte nicht gelesen werden."),
        el("p", null, "Wahrscheinlich enthält daten.js einen Tippfehler, z.B. ein fehlendes Komma, ein fehlendes Anführungszeichen oder eine Klammer zu viel. Die Browser-Konsole (F12) zeigt die Zeile an."),
      ])
    );
    return;
  }

  var problems = [];
  var seenNumbers = {};
  var items = [];

  data.materialien.forEach(function (raw, index) {
    var where = "Eintrag " + (index + 1);
    if (!raw || typeof raw !== "object") {
      problems.push(where + ": ist kein Material (fehlen die geschweiften Klammern?)");
      return;
    }
    var name = text(raw.name);
    if (!name) {
      problems.push(where + ": Name fehlt – der Eintrag wird nicht angezeigt");
      return;
    }
    where += " („" + name + "“)";

    var nummer = text(raw.nummer);
    if (nummer) {
      if (seenNumbers[nummer]) problems.push(where + ": Artikelnummer " + nummer + " kommt mehrfach vor");
      seenNumbers[nummer] = true;
    }

    var bestand = null;
    if (raw.bestand !== undefined && raw.bestand !== null && raw.bestand !== "") {
      bestand = Number(raw.bestand);
      if (!isFinite(bestand) || bestand < 0) {
        problems.push(where + ": Bestand „" + raw.bestand + "“ ist keine gültige Zahl");
        bestand = null;
      }
    }

    var ablauf = null;
    if (text(raw.ablaufdatum)) {
      ablauf = parseDate(raw.ablaufdatum);
      if (!ablauf) problems.push(where + ": Ablaufdatum „" + raw.ablaufdatum + "“ ungültig – Format JJJJ-MM-TT, z.B. 2027-06-30");
    }

    var fotos = [];
    (Array.isArray(raw.fotos) ? raw.fotos : raw.fotos ? [raw.fotos] : []).forEach(function (datei, i, all) {
      var src = fotoPfad(datei);
      if (src) fotos.push({ src: src, label: i === 0 ? "Material" : "Material " + (i + 1) });
    });
    if (fotoPfad(raw.lagerortFoto)) fotos.push({ src: fotoPfad(raw.lagerortFoto), label: "Lagerort" });

    items.push({
      id: nummer || name,
      nummer: nummer,
      name: name,
      kategorie: text(raw.kategorie) || "Ohne Kategorie",
      lagerort: text(raw.lagerort),
      bestand: bestand,
      ungefaehr: raw.ungefaehr === true,
      ablauf: ablauf,
      beschreibung: text(raw.beschreibung),
      fotos: fotos,
    });
  });

  items.sort(function (a, b) {
    return a.name.localeCompare(b.name, "de");
  });
  items.forEach(function (item) {
    item.suchtext = fold([item.name, item.nummer, item.kategorie, item.lagerort, item.beschreibung].join(" "));
  });

  var kategorien = items
    .map(function (item) { return item.kategorie; })
    .filter(function (value, index, all) { return all.indexOf(value) === index; })
    .sort(function (a, b) { return a.localeCompare(b, "de"); });

  // ------------------------------------------------------------- Seite

  var titel = text(data.titel) || "Materialkatalog";
  document.title = titel;
  var stand = parseDate(data.stand);

  var searchInput = el("input", {
    type: "search",
    className: "toolbar__search",
    placeholder: "Material suchen…",
    "aria-label": "Material suchen",
    autocomplete: "off",
  });
  var categorySelect = el(
    "select",
    { className: "toolbar__select", "aria-label": "Kategorie" },
    [el("option", { value: "" }, "Alle Kategorien")].concat(
      kategorien.map(function (k) { return el("option", { value: k }, k); })
    )
  );
  var counter = el("p", { className: "hint", "aria-live": "polite" });
  var grid = el("div", { className: "grid" });
  var empty = el("p", { className: "hint empty", hidden: true }, "Keine Treffer.");

  app.appendChild(
    el("div", { className: "page__header" }, [
      el("h1", null, titel),
      stand ? el("p", { className: "hint" }, "Stand: " + formatDate(stand)) : null,
    ])
  );

  if (problems.length > 0) {
    app.appendChild(
      el("details", { className: "notice notice--warning" }, [
        el("summary", null, problems.length === 1 ? "1 Hinweis zur Materialliste" : problems.length + " Hinweise zur Materialliste"),
        el("ul", null, problems.map(function (p) { return el("li", null, p); })),
      ])
    );
  }

  app.appendChild(el("div", { className: "toolbar" }, [searchInput, categorySelect]));
  app.appendChild(counter);
  app.appendChild(grid);
  app.appendChild(empty);
  app.appendChild(
    el("footer", { className: "footer" }, [
      el("p", null, "Fehlt etwas oder stimmt ein Bestand nicht? Bitte beim Materialverantwortlichen melden."),
    ])
  );

  // --------------------------------------------------------- Kacheln

  function bestandText(item) {
    if (item.bestand === null) return "Bestand unbekannt";
    return (item.ungefaehr ? "ca. " : "") + item.bestand + " Stk.";
  }

  function badges(item, compact) {
    var list = [];
    list.push(el("span", { className: "badge " + (item.bestand === 0 ? "badge--warning" : "badge--neutral") }, item.bestand === 0 ? "0 Stk. · nicht vorhanden" : bestandText(item)));
    if (item.ablauf) {
      var days = daysUntil(item.ablauf);
      if (days < 0) list.push(el("span", { className: "badge badge--warning" }, "abgelaufen am " + formatDate(item.ablauf)));
      else if (days <= SOON_DAYS) list.push(el("span", { className: "badge badge--neutral" }, "läuft ab am " + formatDate(item.ablauf)));
      else if (!compact) list.push(el("span", { className: "badge badge--muted" }, "haltbar bis " + formatDate(item.ablauf)));
    }
    return list;
  }

  var cards = items.map(function (item) {
    var card = el(
      "button",
      { type: "button", className: "card", onclick: function () { openItem(item); } },
      [
        el("div", { className: "card__image" }, [foto(item.fotos[0] && item.fotos[0].src, item.name, "card__img", true)]),
        el("div", { className: "card__body" }, [
          el("h2", { className: "card__title" }, item.name),
          item.lagerort ? el("p", { className: "card__meta" }, item.lagerort) : null,
          el("div", { className: "card__badges" }, badges(item, true)),
        ]),
      ]
    );
    grid.appendChild(card);
    return { item: item, node: card };
  });

  function applyFilter() {
    var words = fold(searchInput.value).split(/\s+/).filter(Boolean);
    var category = categorySelect.value;
    var visible = 0;
    cards.forEach(function (entry) {
      var match =
        (!category || entry.item.kategorie === category) &&
        words.every(function (word) { return entry.item.suchtext.indexOf(word) >= 0; });
      entry.node.hidden = !match;
      if (match) visible++;
    });
    counter.textContent = visible === items.length ? items.length + " Materialien" : visible + " von " + items.length + " Materialien";
    empty.hidden = visible > 0;
  }

  searchInput.addEventListener("input", applyFilter);
  categorySelect.addEventListener("change", applyFilter);
  applyFilter();

  // ---------------------------------------------------- Detailansicht

  function gallery(item) {
    var photos = item.fotos;
    if (photos.length === 0) return el("div", { className: "gallery" }, [placeholder("gallery__empty")]);

    var track = el("div", { className: "gallery__track", tabindex: photos.length > 1 ? "0" : null, "aria-label": "Fotos" },
      photos.map(function (photo) {
        return el("div", { className: "gallery__slide" }, [foto(photo.src, item.name + " – " + photo.label, "gallery__img", false)]);
      })
    );
    if (photos.length === 1) return el("div", { className: "gallery" }, [el("div", { className: "gallery__stage" }, [track])]);

    var active = 0;
    var label = el("span", { className: "gallery__label" });
    var prev = el("button", { type: "button", className: "gallery__arrow gallery__arrow--prev", "aria-label": "Vorheriges Foto" }, "‹");
    var next = el("button", { type: "button", className: "gallery__arrow gallery__arrow--next", "aria-label": "Nächstes Foto" }, "›");
    var thumbs = photos.map(function (photo, index) {
      return el("button", { type: "button", className: "gallery__thumb", "aria-label": photo.label + " anzeigen", onclick: function () { goTo(index); } }, [
        foto(photo.src, "", "gallery__thumb-img", false),
      ]);
    });

    function update() {
      label.textContent = photos[active].label + " · " + (active + 1) + "/" + photos.length;
      prev.disabled = active === 0;
      next.disabled = active === photos.length - 1;
      thumbs.forEach(function (thumb, index) {
        thumb.classList.toggle("is-active", index === active);
        thumb.setAttribute("aria-current", index === active ? "true" : "false");
      });
    }
    function goTo(index) {
      var target = Math.max(0, Math.min(photos.length - 1, index));
      track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
    }
    // Wischen, Pfeile und Vorschaubilder zeigen denselben Stand: abgeleitet aus der Scroll-Position.
    track.addEventListener("scroll", function () {
      if (track.clientWidth > 0) {
        var index = Math.round(track.scrollLeft / track.clientWidth);
        if (index !== active) { active = index; update(); }
      }
    }, { passive: true });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") goTo(active + 1);
      if (e.key === "ArrowLeft") goTo(active - 1);
    });
    prev.addEventListener("click", function () { goTo(active - 1); });
    next.addEventListener("click", function () { goTo(active + 1); });
    update();

    return el("div", { className: "gallery" }, [
      el("div", { className: "gallery__stage" }, [track, label, prev, next]),
      el("div", { className: "gallery__thumbs" }, thumbs),
    ]);
  }

  function fact(label, value) {
    return value ? el("div", null, [el("dt", null, label), el("dd", null, value)]) : null;
  }

  function anfrageLink(item) {
    var email = text(data.anfrageEmail);
    if (!email) return null;
    var subject = "Materialanfrage: " + item.name + (item.nummer ? " (" + item.nummer + ")" : "");
    var body = "Hallo\n\nIch möchte folgendes Material anfragen:\n\n" +
      item.name + (item.nummer ? " (" + item.nummer + ")" : "") + "\n" +
      "Menge: \nWann: \nWofür: \n\nVielen Dank!\n";
    return el("a", {
      className: "btn btn--primary",
      href: "mailto:" + encodeURIComponent(email).replace(/%40/g, "@") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body),
    }, "Material anfragen");
  }

  var openId = null;

  function renderDetail(item) {
    dialog.replaceChildren(
      el("div", { className: "detail__header" }, [
        el("h2", { id: "detail-title", className: "detail__title" }, item.name),
        el("button", { type: "button", className: "detail__close", "aria-label": "Schliessen", onclick: closeItem }, "×"),
      ]),
      gallery(item),
      el("dl", { className: "facts" }, [
        fact("Lagerort", item.lagerort || "–"),
        fact("Bestand", bestandText(item) + (item.bestand !== null ? (item.ungefaehr ? " (ungefähr)" : " (genau)") : "")),
        fact("Artikelnummer", item.nummer),
        fact("Kategorie", item.kategorie),
        item.ablauf ? fact("Ablaufdatum", formatDate(item.ablauf)) : null,
      ]),
      el("div", { className: "card__badges" }, item.ablauf && daysUntil(item.ablauf) <= SOON_DAYS ? badges(item, false).slice(1) : []),
      item.beschreibung ? el("p", { className: "detail__description" }, item.beschreibung) : null,
      anfrageLink(item)
    );
  }

  function openItem(item) {
    // Eigene Adresse pro Material: lässt sich teilen oder als QR-Code aufs Regal kleben.
    if (location.hash !== "#" + encodeURIComponent(item.id)) location.hash = encodeURIComponent(item.id);
    else showItem(item);
  }

  function showItem(item) {
    openId = item.id;
    renderDetail(item);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function closeItem() {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    openId = null;
    if (dialog.open) dialog.close();
  }

  function fromHash() {
    var id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ""; }
    var item = id && items.filter(function (i) { return i.id === id; })[0];
    if (item) showItem(item);
    else if (dialog.open) { openId = null; dialog.close(); }
  }

  dialog.addEventListener("close", function () {
    if (openId !== null) closeItem();
  });
  // Klick auf den abgedunkelten Hintergrund schliesst das Fenster.
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) closeItem();
  });
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
