/* =============================================================
   9fills – Black-Week-Aktion
   Ende: Montag, 30.11.2026, 23:59:59 Uhr (Europe/Berlin, UTC+1)
   Nach Ablauf blendet sich alles (Leiste + Block) selbst aus.
   ============================================================= */
(function () {
  "use strict";

  var ENDE = Date.parse("2026-11-30T22:59:59Z");
  var NACHRICHT = "Ich interessiere mich für die Black-Week-Aktion (5 Fahrzeuge für 59 € + gratis Werbevideo).";
  var STORAGE_KEY = "9f-bw-bar-closed";

  var bar = document.getElementById("bw-bar");
  var section = document.getElementById("black-week");
  if (!bar && !section) return;

  function abgelaufen() {
    return Date.now() > ENDE;
  }

  function entfernen() {
    if (bar) bar.hidden = true;
    if (section) section.hidden = true;
    var opt = document.querySelector('#paket option[value="black-week"]');
    if (opt) opt.remove();
  }

  if (abgelaufen()) {
    entfernen();
    return;
  }

  /* ---------- Leiste ---------- */
  var barGeschlossen = false;
  try {
    barGeschlossen = sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch (e) { /* sessionStorage nicht verfügbar */ }

  if (bar && !barGeschlossen) bar.hidden = false;

  var closeBtn = document.getElementById("bw-bar-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      bar.hidden = true;
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch (e) { /* ignorieren */ }
    });
  }

  /* ---------- Aktionsblock + Countdown ---------- */
  if (section) section.hidden = false;

  var felder = {
    tage: document.getElementById("bw-cd-tage"),
    std: document.getElementById("bw-cd-std"),
    min: document.getElementById("bw-cd-min"),
    sek: document.getElementById("bw-cd-sek")
  };

  function zweistellig(n) {
    return n < 10 ? "0" + n : String(n);
  }

  var timer;
  function tick() {
    var rest = ENDE - Date.now();
    if (rest <= 0) {
      clearInterval(timer);
      entfernen();
      return;
    }
    var s = Math.floor(rest / 1000);
    if (felder.tage) felder.tage.textContent = String(Math.floor(s / 86400));
    if (felder.std) felder.std.textContent = zweistellig(Math.floor((s % 86400) / 3600));
    if (felder.min) felder.min.textContent = zweistellig(Math.floor((s % 3600) / 60));
    if (felder.sek) felder.sek.textContent = zweistellig(s % 60);
  }
  tick();
  timer = setInterval(tick, 1000);

  /* ---------- Kontaktformular: Auswahl "Black Week" ---------- */
  var paket = document.getElementById("paket");
  if (paket && !paket.querySelector('option[value="black-week"]')) {
    var opt = document.createElement("option");
    opt.value = "black-week";
    opt.textContent = "Black Week";
    // direkt nach "Bitte auswählen" einfügen
    paket.insertBefore(opt, paket.options[1] || null);
  }

  /* ---------- Button "Aktion sichern" ---------- */
  document.querySelectorAll("[data-bw-cta]").forEach(function (btn) {
    // Scrollen übernimmt der Anker href="#kontakt" (inkl. smooth + Header-Abstand aus style.css)
    btn.addEventListener("click", function () {
      var message = document.getElementById("message");
      if (paket) paket.value = "black-week";
      if (message) {
        message.value = NACHRICHT;
        message.dataset.autofilled = "true";
        setTimeout(function () {
          try { message.focus({ preventScroll: true }); } catch (e) { /* ignorieren */ }
        }, 700);
      }
    });
  });
})();
