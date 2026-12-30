// 9fills: Menü, Preise, Demo-Kampagnen, Anfrageformular

(function () {
  "use strict";

  var config = window.NEUNFILLS;
  var wenigBewegung = window.matchMedia("(prefers-reduced-motion: reduce)");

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

  /* ---------- Demo-Kampagnen ---------- */

  function demo(id) {
    return config.demos.filter(function (d) { return d.id === id; })[0];
  }

  function hatMaterial(d) {
    return d.foto && d.videos.length > 0;
  }

  var mitMaterial = config.demos.filter(hatMaterial);
  var ausblenden = config.nurMitMaterial && mitMaterial.length > 0;

  function sichtbar(d) {
    return !ausblenden || hatMaterial(d);
  }

  function dateiVorhanden(d, datei) {
    if (datei === "foto") return d.foto;
    var teile = datei.split("-");
    var liste = teile[0] === "video" ? d.videos : d.bilder;
    return liste.indexOf(Number(teile[1])) !== -1;
  }

  function laengstesWort(text) {
    return Math.max.apply(null, text.split(/[\s-]+/).map(function (w) { return w.length; }));
  }

  // Videos laden erst, wenn sie sichtbar werden, und pausieren außerhalb des Bildschirms.
  var videoWaechter = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (eintrag) {
      var video = eintrag.target;
      if (!eintrag.isIntersecting) {
        video.pause();
        return;
      }
      if (!video.src) {
        video.poster = video.dataset.poster;
        video.src = video.dataset.src;
      }
      if (!wenigBewegung.matches && !video.dataset.angehalten) spiele(video);
    });
  }, { threshold: 0.25 });

  function spiele(video) {
    var versuch = video.play();
    if (versuch) versuch.catch(function () {});
  }

  function baueVideo(kachel, d, nummer) {
    var ordner = "media/demo/" + d.id + "/";
    var video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.preload = "none";
    video.dataset.poster = ordner + "poster-" + nummer + ".webp";
    video.dataset.src = ordner + "video-" + nummer + ".mp4";
    video.setAttribute("aria-label", "KI-generiertes Demo-Video von " + d.marke + ": " + d.text);

    var knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "video-knopf";
    var zeigeZustand = function () {
      knopf.classList.toggle("ist-pausiert", video.paused);
      knopf.setAttribute("aria-label", video.paused ? "Video abspielen" : "Video anhalten");
    };
    knopf.addEventListener("click", function () {
      if (video.paused) {
        delete video.dataset.angehalten;
        spiele(video);
      } else {
        video.dataset.angehalten = "1";
        video.pause();
      }
    });
    video.addEventListener("play", zeigeZustand);
    video.addEventListener("pause", zeigeZustand);
    video.addEventListener("error", function () { leereKachel(kachel); });
    zeigeZustand();

    kachel.appendChild(video);
    kachel.appendChild(knopf);
    videoWaechter.observe(video);
  }

  function baueBild(kachel, d, datei) {
    var bild = document.createElement("img");
    bild.alt = datei === "foto"
      ? "Schlichtes Produktfoto: " + d.produkt + " der erfundenen Marke " + d.marke
      : "KI-generiertes Demo-Bild von " + d.marke + ": " + d.text;
    bild.decoding = "async";
    if (datei !== "foto") bild.loading = "lazy";
    bild.addEventListener("error", function () { leereKachel(kachel); });
    bild.src = "media/demo/" + d.id + "/" + datei + ".webp";
    kachel.appendChild(bild);
  }

  // Entfernt das Medium, darunter steht wieder die Textanzeige.
  function leereKachel(kachel) {
    alle("video", kachel).forEach(function (video) {
      videoWaechter.unobserve(video);
      video.pause();
    });
    alle("video, img, .video-knopf", kachel).forEach(function (el) { el.remove(); });
    kachel.classList.remove("hat-medium");
  }

  function fuelleKachel(kachel, d) {
    var datei = kachel.getAttribute("data-datei");
    var text = datei === "foto" ? d.produkt : (d.tafeln && d.tafeln[datei]) || d.text;
    var textEl = kachel.querySelector(".kachel-text");
    var markeEl = kachel.querySelector(".kachel-marke");

    leereKachel(kachel);
    textEl.textContent = text;
    textEl.style.setProperty("--n", laengstesWort(text));
    if (markeEl) markeEl.textContent = d.marke;

    if (!dateiVorhanden(d, datei)) return;
    kachel.classList.add("hat-medium");
    if (datei.indexOf("video") === 0) baueVideo(kachel, d, datei.split("-")[1]);
    else baueBild(kachel, d, datei);
  }

  // Füllt alle Texte und Medien eines Bereichs mit einer Demo-Kampagne.
  function fuelleBereich(bereich, d) {
    alle("[data-datei]", bereich).forEach(function (kachel) { fuelleKachel(kachel, d); });
    alle("[data-feld]", bereich).forEach(function (el) {
      var feld = el.getAttribute("data-feld");
      if (feld === "initiale") el.textContent = d.marke.replace("Demo ", "").charAt(0);
      else if (feld.indexOf("variante-") === 0) {
        var variante = (d.varianten || [])[Number(feld.split("-")[1]) - 1];
        var block = el.closest("li");
        if (variante) el.textContent = variante;
        else if (block) block.hidden = true;
      } else el.textContent = d[feld];
    });
    var hatKi = d.foto || d.videos.length > 0 || d.bilder.length > 0;
    alle("[data-hinweis]", bereich).forEach(function (el) {
      el.textContent = el.getAttribute(hatKi ? "data-hinweis-ki" : "data-hinweis");
    });
  }

  /* Erster Bildschirm: Produkt-Auswahl als Tab-Leiste */

  var buehne = document.getElementById("buehne");
  var leiste = document.getElementById("produkt-auswahl");

  if (buehne && leiste) {
    var tabs = alle("[role='tab']", leiste).filter(function (tab) {
      var d = demo(tab.getAttribute("data-demo"));
      if (d && sichtbar(d)) {
        tab.textContent = d.produkt;
        return true;
      }
      tab.remove();
      return false;
    });
    var panel = document.getElementById("demo-panel");
    var wechsel;

    var waehle = function (tab, sofort) {
      if (!sofort && tab.getAttribute("aria-selected") === "true") return;
      tabs.forEach(function (t) {
        var aktiv = t === tab;
        t.setAttribute("aria-selected", String(aktiv));
        t.tabIndex = aktiv ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", tab.id);
      var d = demo(tab.getAttribute("data-demo"));
      clearTimeout(wechsel);
      if (sofort || wenigBewegung.matches) {
        buehne.classList.remove("wechselt");
        fuelleBereich(buehne, d);
        return;
      }
      buehne.classList.add("wechselt");
      wechsel = setTimeout(function () {
        fuelleBereich(buehne, d);
        buehne.classList.remove("wechselt");
      }, 150);
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { waehle(tab); });
      tab.addEventListener("keydown", function (event) {
        var ziel = {
          ArrowRight: (i + 1) % tabs.length,
          ArrowLeft: (i - 1 + tabs.length) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (ziel === undefined) return;
        event.preventDefault();
        tabs[ziel].focus();
        waehle(tabs[ziel]);
      });
    });

    if (tabs.length) waehle(tabs[0], true);
  }

  /* Was du bekommst */

  var paket = document.getElementById("paket");
  if (paket) {
    var paketDemo = demo(config.paketProdukt);
    if (!paketDemo || !sichtbar(paketDemo)) paketDemo = mitMaterial[0] || config.demos[0];
    fuelleBereich(paket, paketDemo);
  }

  /* Beispiele */

  var beispiele = alle("[data-beispiel]");
  if (beispiele.length) {
    var gezeigt = beispiele.filter(function (el) {
      var d = demo(el.getAttribute("data-beispiel"));
      el.hidden = !(d && sichtbar(d));
      if (!el.hidden) fuelleBereich(el, d);
      return !el.hidden;
    }).length;
    var titel = document.getElementById("beispiele-titel");
    if (gezeigt === 2) titel.textContent = "Zwei Demo-Kampagnen zum Anschauen.";
    if (gezeigt === 1) titel.textContent = "Eine Demo-Kampagne zum Anschauen.";
    if (gezeigt === 0) document.getElementById("beispiele").hidden = true;
  }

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
