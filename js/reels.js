// 9fills: der Reel-Kreis und der Übergang ins Handy.
//
// REELS TAUSCHEN
//   Datei in medien/ ablegen und hier eintragen, fertig.
//     video   MP4 (H.264), 720 x 1280 px, höchstens etwa 2 MB
//     poster  WebP oder JPG, 720 x 1280 px
//   Fehlt eine Datei, zeigt die Karte eine schlichte Fläche mit dem Namen.
//   Für Besucher ohne JavaScript steht dieselbe Liste in index.html ("reel-reihe").

// Reihenfolge im Kreis: Das erste Reel steht beim Laden vorne, das zweite rechts daneben,
// dann geht es nach rechts weiter. Das letzte steht links vom ersten.
const reels = [
  { name: "Demo Pack",  art: "Verpackung",   video: "medien/demo-pack.mp4",   poster: "medien/demo-pack.jpg" },
  { name: "Demo Dusch", art: "Duschgel",     video: "medien/demo-dusch.mp4",  poster: "medien/demo-dusch.jpg" },
  { name: "Demo Limo",  art: "Getränk",      video: "medien/demo-limo.mp4",   poster: "medien/demo-limo.jpg" },
  { name: "Demo Pack",  art: "Auspackvideo", video: "medien/demo-pack-2.mp4", poster: "medien/demo-pack-2.jpg" }
  // Geplant, sobald die Videos da sind:
  // { name: "Demo Skin",    art: "Kosmetik", video: "medien/demo-skin.mp4",    poster: "medien/demo-skin.jpg" },
  // { name: "Demo Atelier", art: "Schmuck",  video: "medien/demo-atelier.mp4", poster: "medien/demo-atelier.jpg" }
];

(function () {
  "use strict";

  const TAKT = 5000;          // so lange steht ein Reel vorne
  const RUHE = 6000;          // Pause nach der letzten Bedienung
  const TEMPO = 6.5;          // Federung beim Drehen, höher = schneller
  const NEIGUNG = 8;          // Grad, Blick von oben
  const GLEITZEIT = 1100;     // Millisekunden, die das Reel ins Handy gleitet
  const FLUG_AM_HANDY = true; // false: am Handy blendet das Reel nur ein, falls der Übergang ruckelt
  const SCHWELLE = 6;         // Pixel, ab denen aus Tippen ein Ziehen wird

  const kreis = document.getElementById("reel-kreis");
  if (!kreis || !reels.length) return;

  const szene = document.getElementById("reel-szene");
  const ring = document.getElementById("reel-ring");
  const titel = document.getElementById("reel-titel");
  const pauseKnopf = document.getElementById("reel-pause");
  const videoKnopf = document.getElementById("reel-video");
  const wenigBewegung = window.matchMedia("(prefers-reduced-motion: reduce)");

  const anzahl = Math.max(9, reels.length);
  const schritt = 360 / anzahl;
  const mod = (zahl) => ((zahl % anzahl) + anzahl) % anzahl;

  let radius = 0;
  let position = 0;           // in Karten, 0 = erste Karte vorne, darf zwischen zwei Karten liegen
  let ziel = 0;
  let tempo = 0;              // Karten pro Sekunde
  let vorne = -1;
  let bild = 0;               // laufendes requestAnimationFrame
  let letzteZeit = 0;

  /* ---------- Karten aufbauen ---------- */

  function element(tag, klasse, text) {
    const el = document.createElement(tag);
    el.className = klasse;
    if (text) el.textContent = text;
    return el;
  }

  // Die Liste wiederholt sich auf den Plätzen. Links vom ersten Reel steht immer das letzte der Liste,
  // und auf dem Platz davor nie dasselbe noch einmal.
  function reelFuerPlatz(i) {
    const letztes = reels.length - 1;
    if (i === anzahl - 1) return letztes;
    if (i === anzahl - 2 && i % reels.length === letztes) return Math.min(1, letztes);
    return i % reels.length;
  }

  const karten = Array.from({ length: anzahl }, function (_, i) {
    const reel = reels[reelFuerPlatz(i)];
    const el = element("div", "karte");
    const front = element("div", "karte-front");
    const poster = element("div", "karte-poster");
    const start = element("div", "karte-start");
    const schatten = element("div", "karte-schatten");
    const rueck = element("div", "karte-rueck");
    const rueckSchatten = element("div", "karte-schatten");

    front.append(element("p", "karte-name", reel.name), element("p", "karte-art", reel.art), poster, start, schatten);
    rueck.append(element("span", "logo", "9fills"), rueckSchatten);
    el.append(front, rueck);
    ring.append(el);
    return { el, reel, front, poster, schatten, rueckSchatten, video: null, blockiert: false };
  });

  // Jedes Poster nur einmal anfragen. Fehlt es, bleibt die Fläche mit dem Namen stehen.
  reels.forEach(function (reel) {
    if (!reel.poster) return;
    const probe = new Image();
    probe.onload = function () {
      karten.forEach(function (karte) {
        if (karte.reel === reel) karte.poster.style.backgroundImage = 'url("' + reel.poster + '")';
      });
      if (karten[vorne].reel === reel) feedPoster.style.backgroundImage = karten[vorne].poster.style.backgroundImage;
    };
    probe.src = reel.poster;
  });

  /* ---------- Maße und Zeichnen ---------- */

  function messen() {
    const breite = karten[0].el.offsetWidth;
    radius = (breite / 2) / Math.tan(Math.PI / anzahl) * 1.12;
    kreis.style.setProperty("--radius", radius + "px");
    karten.forEach(function (karte, i) {
      karte.el.style.transform = "rotateY(" + i * schritt + "deg) translateZ(" + radius + "px)";
    });
    zeichnen();
  }

  function zeichnen() {
    ring.style.transform = "rotateX(" + -NEIGUNG + "deg) translateZ(" + -radius + "px) rotateY(" + -position * schritt + "deg)";
    karten.forEach(function (karte, i) {
      const tiefe = (1 - Math.cos((i - position) * schritt * Math.PI / 180)) / 2;   // 0 vorne, 1 hinten
      const dunkel = (Math.pow(tiefe, 0.6) * 0.72).toFixed(3);
      karte.schatten.style.opacity = dunkel;
      karte.rueckSchatten.style.opacity = dunkel;
    });
    const neu = mod(Math.round(position));
    if (neu !== vorne) wechsleVorne(neu);
  }

  /* ---------- Drehen ---------- */

  function bewege(zeit) {
    const dauer = Math.min((zeit - letzteZeit) / 1000, 0.05);
    letzteZeit = zeit;
    // Kritisch gedämpfte Feder: nimmt den Schwung mit und rastet ohne Nachwippen ein.
    tempo += (TEMPO * TEMPO * (ziel - position) - 2 * TEMPO * tempo) * dauer;
    position += tempo * dauer;
    if (Math.abs(ziel - position) < 0.001 && Math.abs(tempo) < 0.01) {
      position = ziel;
      tempo = 0;
      bild = 0;
    } else {
      bild = requestAnimationFrame(bewege);
    }
    zeichnen();
  }

  function halteAn() {
    cancelAnimationFrame(bild);
    bild = 0;
  }

  function dreheZu(neuesZiel) {
    ziel = neuesZiel;
    ladeVideo(karten[mod(ziel)]);
    if (wenigBewegung.matches) {
      halteAn();
      position = ziel;
      tempo = 0;
      zeichnen();
    } else if (!bild) {
      letzteZeit = performance.now();
      bild = requestAnimationFrame(bewege);
    }
  }

  /* ---------- Videos ---------- */

  let imBild = false;
  let unterwegs = false;      // das vordere Reel ist auf dem Weg ins Handy oder schon dort
  const fehlend = new Set();

  function aktiv() {
    return imBild && !unterwegs && !document.hidden;
  }

  function ladeVideo(karte) {
    if (karte.video || !karte.reel.video || fehlend.has(karte.reel)) return;
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.preload = "auto";
    video.className = "karte-video";
    video.addEventListener("loadeddata", function () {
      if (karte === karten[vorne]) ladeNachbarn();
    });
    video.addEventListener("error", function () {
      fehlend.add(karte.reel);
      video.remove();
      karte.video = null;
      if (karte === karten[vorne]) {
        ladeNachbarn();
        zeigeVideoZustand();
      }
    });
    ["playing", "pause", "volumechange", "timeupdate"].forEach(function (ereignis) {
      video.addEventListener(ereignis, function () {
        if (karte === karten[vorne]) zeigeVideoZustand();
      });
    });
    video.src = karte.reel.video;
    karte.video = video;
    karte.poster.after(video);
  }

  function ladeNachbarn() {
    ladeVideo(karten[mod(vorne + 1)]);
    ladeVideo(karten[mod(vorne - 1)]);
  }

  // Gibt es eine Tonspur? Jeder Browser verrät es auf eine andere Art.
  function hatTon(video) {
    return Boolean(
      (video.audioTracks && video.audioTracks.length) ||
      video.mozHasAudio ||
      video.webkitAudioDecodedByteCount
    );
  }

  function tonAn() {
    const video = karten[vorne] && karten[vorne].video;
    return Boolean(video && !video.muted && !video.paused);
  }

  function spieleVorderes(perKlick) {
    const karte = karten[vorne];
    if (!karte.video || !aktiv()) return;
    if (wenigBewegung.matches && !perKlick) return;
    karte.blockiert = false;
    const versuch = karte.video.play();
    if (versuch) versuch.catch(function () {
      if (karte !== karten[vorne] || !aktiv() || !karte.video || !karte.video.paused) return;
      karte.blockiert = true;                        // etwa im Stromsparmodus: dann per Tippen starten
      zeigeVideoZustand();
    });
  }

  function wechsleVorne(neu) {
    const alt = karten[vorne];
    if (alt) {
      alt.el.classList.remove("ist-vorne", "laeuft", "wartet");
      if (alt.video) {
        alt.video.pause();
        alt.video.muted = true;
      }
    }
    vorne = neu;
    const karte = karten[neu];
    karte.el.classList.add("ist-vorne");
    titel.textContent = karte.reel.name + " · " + karte.reel.art;
    if (mod(ziel) === neu) {
      ladeVideo(karte);
      if (!karte.video || karte.video.readyState >= 2) ladeNachbarn();
    }
    spieleVorderes(false);
    zeigeVideoZustand();
    setzeFeedReel(karte.reel);
  }

  function zeigeVideoZustand() {
    const karte = karten[vorne];
    const video = karte.video;
    const laeuft = Boolean(video && !video.paused);
    karte.el.classList.toggle("laeuft", laeuft && video.readyState >= 2);
    const wartet = Boolean(video && !laeuft && (karte.blockiert || wenigBewegung.matches));
    karte.el.classList.toggle("wartet", wartet);
    let zustand = "";
    if (wartet) zustand = "start";
    else if (laeuft && hatTon(video)) zustand = video.muted ? "stumm" : "ton";
    if (videoKnopf.dataset.zustand === zustand) return;
    videoKnopf.dataset.zustand = zustand;
    videoKnopf.hidden = !zustand;
    videoKnopf.setAttribute("aria-label", { start: "Video starten", stumm: "Ton einschalten", ton: "Ton ausschalten" }[zustand] || "");
  }

  // Tippen auf das vordere Reel: erst starten, falls es steht, sonst Ton an oder aus.
  function bedieneVorderes() {
    const video = karten[vorne].video;
    if (!video) return;
    if (video.paused) spieleVorderes(true);
    else if (hatTon(video)) video.muted = !video.muted;
  }

  /* ---------- Von selbst weiterdrehen ---------- */

  let uhr = 0;
  let angehalten = false;
  let maus = false;
  let zieht = false;

  function darfDrehen() {
    return aktiv() && !angehalten && !maus && !zieht && !tonAn() &&
      !wenigBewegung.matches && !kreis.querySelector(":focus-visible") && !szene.matches(":focus-visible");
  }

  function plane(wartezeit) {
    clearTimeout(uhr);
    uhr = setTimeout(function () {
      if (darfDrehen()) {
        titel.setAttribute("aria-live", "off");
        dreheZu(Math.round(ziel) + 1);
      }
      plane(TAKT);
    }, wartezeit);
  }

  // Nach jeder Bedienung: sechs Sekunden Ruhe, und Screenreader hören den neuen Namen.
  function bedient() {
    titel.setAttribute("aria-live", "polite");
    plane(RUHE);
  }

  function dreheUm(karten) {
    bedient();
    dreheZu(Math.round(ziel) + karten);
  }

  /* ---------- Ziehen und Tippen ---------- */

  let finger = null;
  let gezogen = false;

  szene.addEventListener("pointerdown", function (event) {
    if (finger || event.button !== 0) return;
    gezogen = false;
    finger = { id: event.pointerId, startX: event.clientX, x: event.clientX, zeit: event.timeStamp, tempo: 0 };
    bedient();
  });

  szene.addEventListener("pointermove", function (event) {
    if (!finger || event.pointerId !== finger.id) return;
    if (!zieht) {
      if (Math.abs(event.clientX - finger.startX) < SCHWELLE) return;
      zieht = true;
      gezogen = true;
      halteAn();
      finger.x = event.clientX;
      finger.zeit = event.timeStamp;
      szene.setPointerCapture(event.pointerId);
      szene.classList.add("wird-gezogen");
      return;
    }
    const weg = -(event.clientX - finger.x) / (radius * schritt * Math.PI / 180);
    const dauer = Math.max(event.timeStamp - finger.zeit, 1) / 1000;
    finger.tempo = finger.tempo * 0.6 + (weg / dauer) * 0.4;
    finger.x = event.clientX;
    finger.zeit = event.timeStamp;
    position += weg;
    ziel = position;
    zeichnen();
  });

  function loslassen(event) {
    if (!finger || event.pointerId !== finger.id) return;
    const stand = event.timeStamp - finger.zeit > 80;   // Finger lag zuletzt still: kein Schwung
    const schwung = stand || wenigBewegung.matches ? 0 : Math.max(-14, Math.min(14, finger.tempo));
    finger = null;
    bedient();
    if (!zieht) return;
    zieht = false;
    szene.classList.remove("wird-gezogen");
    tempo = schwung;
    dreheZu(Math.round(position + Math.max(-3, Math.min(3, schwung * 0.22))));
  }

  szene.addEventListener("pointerup", loslassen);
  szene.addEventListener("pointercancel", loslassen);

  szene.addEventListener("click", function (event) {
    if (gezogen) {
      gezogen = false;
      return;
    }
    const el = event.target.closest(".karte");
    if (!el) return;
    const nummer = karten.findIndex(function (karte) { return karte.el === el; });
    const mitte = Math.round(ziel);
    let abstand = mod(nummer - mitte);
    if (abstand > anzahl / 2) abstand -= anzahl;
    bedient();
    if (abstand === 0) bedieneVorderes();
    else dreheZu(mitte + abstand);
  });

  /* ---------- Tasten, Buttons, Mauszeiger ---------- */

  kreis.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") dreheUm(1);
    else if (event.key === "ArrowLeft") dreheUm(-1);
    else if (event.target === szene && (event.key === "Enter" || event.key === " ")) {
      bedient();
      bedieneVorderes();
    } else return;
    event.preventDefault();
  });

  document.getElementById("reel-zurueck").addEventListener("click", function () { dreheUm(-1); });
  document.getElementById("reel-weiter").addEventListener("click", function () { dreheUm(1); });
  videoKnopf.addEventListener("click", function () {
    bedient();
    bedieneVorderes();
  });
  pauseKnopf.addEventListener("click", function () {
    angehalten = !angehalten;
    pauseKnopf.classList.toggle("ist-angehalten", angehalten);
    pauseKnopf.setAttribute("aria-label", angehalten ? "Kreis weiterdrehen" : "Kreis anhalten");
    bedient();
  });

  szene.addEventListener("pointerenter", function (event) {
    if (event.pointerType === "mouse") maus = true;
  });
  szene.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse") return;
    maus = false;
    bedient();
  });
  kreis.addEventListener("focusout", bedient);

  /* ---------- Nur arbeiten, wenn der Kreis zu sehen ist ---------- */

  function sichtbarkeit() {
    if (aktiv()) {
      ladeVideo(karten[vorne]);
      spieleVorderes(false);
      plane(TAKT);
    } else {
      clearTimeout(uhr);
      if (karten[vorne].video) karten[vorne].video.pause();
    }
    zeigeVideoZustand();
  }

  function bewegungsWunsch() {
    pauseKnopf.hidden = wenigBewegung.matches;
    if (wenigBewegung.matches && karten[vorne].video) karten[vorne].video.pause();
    else spieleVorderes(false);
    zeigeVideoZustand();
  }

  /* ---------- Übergang: das vordere Reel legt sich ins Handy ---------- */

  const platz = document.getElementById("feed-platz");
  const feedReel = document.getElementById("feed-reel");
  const feedPoster = document.getElementById("feed-poster");
  const feedStart = document.getElementById("feed-start");
  const schmal = window.matchMedia("(max-width: 1099px)");
  let strecke = null;
  let feedVideo = null;
  let feedSichtbar = false;
  let scrollBild = 0;
  let imHandy = false;
  let anteil = 0;             // 0 im Kreis, 1 im Handy
  let startY = 0;
  let gleitBild = 0;
  let gleitZeit = 0;

  function setzeFeedReel(reel) {
    document.getElementById("feed-initiale").textContent = reel.name.replace("Demo ", "").charAt(0);
    document.getElementById("feed-name").textContent = reel.name;
    document.getElementById("feed-karte-name").textContent = reel.name;
    document.getElementById("feed-karte-art").textContent = reel.art;
    feedPoster.style.backgroundImage = karten[vorne].poster.style.backgroundImage;
    if (feedVideo) {
      feedVideo.pause();
      feedVideo.remove();
      feedVideo = null;
    }
    feedReel.classList.remove("laeuft");
    if (feedSichtbar) spieleFeed(false);
  }

  function spieleFeed(perKlick) {
    const karte = karten[vorne];
    ladeVideo(karte);
    if (!karte.video || document.hidden) return;   // Datei fehlt: die Fläche mit dem Namen bleibt stehen
    if (wenigBewegung.matches && !perKlick) {
      feedStart.hidden = Boolean(feedVideo && !feedVideo.paused);
      return;
    }
    if (!feedVideo) {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.className = "karte-video";
      video.addEventListener("error", function () {
        video.remove();
        if (video === feedVideo) feedVideo = null;
        feedStart.hidden = true;
      });
      video.addEventListener("playing", function () { feedReel.classList.add("laeuft"); });
      video.addEventListener("loadedmetadata", function () { video.currentTime = karte.video.currentTime; });
      video.src = karte.reel.video;
      feedPoster.after(video);
      feedVideo = video;
    }
    feedStart.hidden = true;
    const video = feedVideo;
    const versuch = video.play();
    if (versuch) versuch.catch(function () {
      if (video === feedVideo && feedSichtbar && video.paused && !video.error) feedStart.hidden = false;
    });
  }

  // Losgleiten erst, wenn das Handy mittig unter der Kopfzeile steht und der Kreis weg ist. Zurück in den Kreis erst deutlich weiter oben.
  function messeStrecke() {
    const s = szene.getBoundingClientRect();
    const p = platz.getBoundingClientRect();
    const h = platz.parentElement.getBoundingClientRect();
    const breite = karten[0].el.offsetWidth;
    const hoehe = window.innerHeight;
    const oben = window.scrollY;
    const kopf = document.querySelector(".kopf").offsetHeight;
    const los = h.top + oben + h.height / 2 - (hoehe + kopf) / 2;
    strecke = {
      x: s.left + s.width / 2 - (p.left + p.width / 2),
      vonY: s.top + oben + breite * 1.12,                    // Mitte der vorderen Karte
      nachY: p.top + oben + p.height / 2,
      halbe: p.height / 2,
      groesse: breite / p.width,
      los: los,
      zurueck: los - hoehe * 0.25,
      ende: h.bottom + oben
    };
    pruefeScroll();
  }

  function zeichneFlug() {
    const weich = anteil * anteil * (3 - 2 * anteil);
    const rest = 1 - weich;
    if (wenigBewegung.matches || (schmal.matches && !FLUG_AM_HANDY)) {
      feedReel.style.transform = "none";
      feedReel.style.opacity = wenigBewegung.matches ? 1 : weich.toFixed(3);
      return;
    }
    const kippen = -8 * rest + 22 * Math.sin(Math.PI * weich);
    feedReel.style.opacity = 1;
    feedReel.style.transform = anteil === 1 ? "none" :
      "translate(" + strecke.x * rest + "px," + (startY - strecke.nachY) * rest + "px) perspective(1400px) rotateX(" + kippen + "deg) scale(" + (1 + (strecke.groesse - 1) * rest) + ")";
  }

  function setzeUnterwegs() {
    const einfach = wenigBewegung.matches || (schmal.matches && !FLUG_AM_HANDY);
    const weg = anteil > 0 && !einfach;
    feedReel.classList.toggle("wartet-im-kreis", anteil === 0 && !wenigBewegung.matches);
    if (weg === unterwegs) return;
    unterwegs = weg;
    ring.classList.toggle("ist-leer", weg);
    sichtbarkeit();
  }

  function gleite(zeit) {
    const dauer = Math.min(zeit - gleitZeit, 50) / GLEITZEIT;
    gleitZeit = zeit;
    anteil = imHandy ? Math.min(1, anteil + dauer) : Math.max(0, anteil - dauer);
    zeichneFlug();
    setzeUnterwegs();
    gleitBild = anteil === (imHandy ? 1 : 0) ? 0 : requestAnimationFrame(gleite);
  }

  function pruefeScroll() {
    scrollBild = 0;
    if (!strecke) return;
    const y = window.scrollY;
    const neu = imHandy ? y > strecke.zurueck : y >= strecke.los;
    if (neu !== imHandy) {
      imHandy = neu;
      // Ist der Kreis schon aus dem Bild, startet das Reel direkt über dem Bildschirmrand.
      if (neu && anteil === 0) startY = Math.max(strecke.vonY, y - strecke.halbe);
      if (!neu && anteil === 1) startY = strecke.vonY;
      if (!gleitBild) {
        gleitZeit = performance.now();
        gleitBild = requestAnimationFrame(gleite);
      }
    }
    if (!gleitBild) {
      zeichneFlug();
      setzeUnterwegs();
    }
    const sehen = (imHandy || wenigBewegung.matches) && y > strecke.zurueck && y < strecke.ende;
    if (sehen !== feedSichtbar) {
      feedSichtbar = sehen;
      if (sehen) spieleFeed(false);
      else if (feedVideo) feedVideo.pause();
    }
  }

  feedStart.addEventListener("click", function () { spieleFeed(true); });
  window.addEventListener("scroll", function () {
    if (!scrollBild) scrollBild = requestAnimationFrame(pruefeScroll);
  }, { passive: true });

  messen();
  bewegungsWunsch();
  messeStrecke();
  new ResizeObserver(messeStrecke).observe(document.body);
  window.addEventListener("resize", function () {
    messen();
    messeStrecke();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && feedVideo) feedVideo.pause();
    else if (feedSichtbar) spieleFeed(false);
  });
  document.addEventListener("visibilitychange", sichtbarkeit);
  wenigBewegung.addEventListener("change", bewegungsWunsch);
  new IntersectionObserver(function (eintraege) {
    imBild = eintraege[eintraege.length - 1].isIntersecting;
    sichtbarkeit();
  }, { threshold: 0.2 }).observe(szene);
})();
