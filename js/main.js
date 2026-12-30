// 9fills: Menü, Preise, Anfrageformular

(function () {
  "use strict";

  var config = window.NEUNFILLS;

  function alle(selector, wurzel) {
    return Array.prototype.slice.call((wurzel || document).querySelectorAll(selector));
  }

  function euro(zahl) {
    return Math.round(zahl).toLocaleString("de-DE");
  }

  /* ---------- Menü am Handy ---------- */

  var menuKnopf = document.getElementById("menu-knopf");
  var menu = document.getElementById("menu");

  if (menuKnopf && menu) {
    var setzeMenu = function (offen) {
      menu.hidden = !offen;
      menuKnopf.setAttribute("aria-expanded", String(offen));
      menuKnopf.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
    };
    menuKnopf.addEventListener("click", function () {
      setzeMenu(menu.hidden);
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setzeMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) {
        setzeMenu(false);
        menuKnopf.focus();
      }
    });
  }

  if (!config) return;

  /* ---------- Preise aus config.js ---------- */

  alle("[data-preis]").forEach(function (el) {
    var preis = config.preise[el.getAttribute("data-preis")];
    if (typeof preis === "number") el.textContent = euro(preis);
  });

  /* ---------- Anfrageformular ---------- */

  var formular = document.getElementById("formular");
  if (!formular) return;

  var auswahl = document.getElementById("paket-auswahl");
  alle("[data-waehle]").forEach(function (link) {
    link.addEventListener("click", function () {
      auswahl.value = link.getAttribute("data-waehle");
    });
  });

  formular.noValidate = true;

  function pruefe(feld) {
    var fehler = document.getElementById(feld.id + "-fehler");
    var ok = feld.checkValidity() && feld.value.trim() !== "";
    feld.setAttribute("aria-invalid", String(!ok));
    fehler.hidden = ok;
    return ok;
  }

  var pflicht = alle("[required]", formular);
  pflicht.forEach(function (feld) {
    feld.addEventListener("input", function () {
      if (feld.getAttribute("aria-invalid") === "true") pruefe(feld);
    });
  });

  // Versand per Web3Forms, unabhängig vom Hosting.
  formular.addEventListener("submit", function (event) {
    event.preventDefault();
    var fehlerhaft = pflicht.filter(function (feld) { return !pruefe(feld); });
    if (fehlerhaft.length) {
      fehlerhaft[0].focus();
      return;
    }

    var knopf = formular.querySelector("button[type='submit']");
    var beschriftung = knopf.textContent;
    var fehlschlag = document.getElementById("formular-fehler");
    var daten = {};
    new FormData(formular).forEach(function (wert, name) { daten[name] = wert; });

    knopf.disabled = true;
    knopf.textContent = "Wird gesendet …";
    fehlschlag.hidden = true;

    fetch(formular.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(daten)
    })
      .then(function (antwort) {
        return antwort.json().then(function (ergebnis) {
          if (!antwort.ok || !ergebnis.success) throw new Error(ergebnis.message);
          var danke = document.getElementById("formular-danke");
          formular.hidden = true;
          danke.hidden = false;
          danke.focus();
        });
      })
      .catch(function () {
        fehlschlag.hidden = false;
      })
      .then(function () {
        knopf.disabled = false;
        knopf.textContent = beschriftung;
      });
  });
})();
