// 9fills: Preise und Demo-Kampagnen an einer Stelle.
//
// PREISE ÄNDERN
//   Zahl hier ändern, fertig: der Preisbereich zieht nach.
//   Damit die Seite auch ohne JavaScript stimmt, danach dieselbe Zahl in
//   index.html anpassen. Beide Stellen findest du mit der Suche nach "data-preis".
//
// MEDIEN EINSETZEN
//   1. Dateien in media/demo/<id>/ legen:
//        foto.webp                     1200 x 1200 px
//        video-1.mp4  bis video-4.mp4  1080 x 1920 px, höchstens 4 MB
//        poster-1.webp bis poster-4.webp 1080 x 1920 px
//        bild-1.webp  bis bild-5.webp  1080 x 1350 px
//   2. Beim Produkt unten eintragen, was da ist, zum Beispiel:
//        foto: true, videos: [1, 2], bilder: [1, 2, 3]
//   Was nicht eingetragen ist, erscheint als schwarze Textanzeige.
//
// VOR DEM LIVEGANG
//   nurMitMaterial auf true setzen. Dann verschwinden alle Produkte, für die
//   noch kein Foto und kein Video eingetragen ist. Hat noch gar kein Produkt
//   Material, bleiben die Textanzeigen stehen, damit die Seite nicht leer ist.

window.NEUNFILLS = {
  preise: {
    kampagne: 149,
    video: 49
  },

  nurMitMaterial: false,

  // Dieses Produkt zeigt der Abschnitt "Was du bekommst".
  paketProdukt: "schmuck",

  // "tafeln" sind die Texte der schwarzen Textanzeigen, solange die Datei fehlt.
  // Ohne eigenen Eintrag steht dort der Anzeigentext.
  demos: [
    {
      id: "getraenk",
      produkt: "Getränk",
      marke: "Demo Limo",
      text: "Schmeckt nach Sommer. Auch im Januar.",
      button: "Jetzt probieren",
      foto: false,
      videos: [],
      bilder: [],
      varianten: [
        "Kalt stellen. Aufmachen. Kurz nichts tun.",
        "Zitrone, Wasser, Sprudel. Sonst nichts."
      ],
      tafeln: {
        "video-2": "Auch im Januar.",
        "bild-1": "Kalt stellen. Aufmachen.",
        "bild-2": "Zitrone, Wasser, Sprudel.",
        "bild-3": "Schmeckt nach Sommer."
      }
    },
    {
      id: "kosmetik",
      produkt: "Kosmetik",
      marke: "Demo Skin",
      text: "Eine Creme. Morgens und abends. Mehr brauchst du nicht.",
      button: "Zum Shop",
      foto: false,
      videos: [],
      bilder: [],
      tafeln: {
        "video-2": "Eine Creme.",
        "bild-1": "Morgens und abends.",
        "bild-2": "Mehr brauchst du nicht."
      }
    },
    {
      id: "schmuck",
      produkt: "Schmuck",
      marke: "Demo Atelier",
      text: "Klein genug für jeden Tag. Schön genug für den einen.",
      button: "Kollektion ansehen",
      foto: false,
      videos: [],
      bilder: [],
      // 2. und 3. Textvariante, falls das Produkt im Abschnitt "Was du bekommst" steht.
      varianten: [
        "Jeans oder Abendkleid? Ja.",
        "Für dich. Von dir. Ohne Anlass."
      ],
      tafeln: {
        "video-1": "Klein. Fein. Deins.",
        "video-2": "Klein genug für jeden Tag.",
        "video-3": "Unser Tipp zum Verschenken.",
        "video-4": "Einmal anlegen. Immer tragen.",
        "bild-1": "Schön genug für den einen.",
        "bild-2": "Jeans oder Abendkleid? Ja.",
        "bild-3": "Ein Ring. Kein Anlass nötig.",
        "bild-4": "Für dich. Von dir.",
        "bild-5": "Montag darf auch glänzen."
      }
    }
  ]
};
