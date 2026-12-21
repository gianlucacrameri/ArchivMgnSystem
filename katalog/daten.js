/*
 * ============================================================
 *  MATERIALLISTE – diese Datei pflegst du von Hand
 * ============================================================
 *
 *  So geht's (Details in ANLEITUNG.md):
 *  - Jedes Material steht zwischen { und }, danach ein Komma.
 *  - Texte immer in "Anführungszeichen", Zahlen ohne.
 *  - Fotos in den Ordner "fotos" legen und hier mit Namen eintragen.
 *  - Nach dem Speichern die Seite im Browser neu laden.
 *  - Unbekannte Felder werden ignoriert; fehlt ein Feld, ist das ok.
 *
 *  Die drei Einträge unten sind Beispiele: ersetze oder lösche sie.
 *
 *  ACHTUNG: Alles hier ist für jeden sichtbar, der die Seite öffnen
 *  kann. Keine Namen, Telefonnummern oder anderen Personendaten
 *  eintragen.
 */

window.ARCHIV = {
  // Überschrift der Seite
  titel: "Archiv Turnverein Wettingen",

  // Wann die Liste zuletzt nachgeführt wurde (JJJJ-MM-TT)
  stand: "2026-12-21",

  // Optional: An diese Adresse geht der Knopf "Material anfragen".
  // Leer lassen (""), dann gibt es keinen Knopf.
  anfrageEmail: "",

  materialien: [
    {
      nummer: "ART-00001",
      name: "Fussball (Beispiel)",
      kategorie: "Bälle",
      lagerort: "Halle 1, Schrank links",
      bestand: 12,
      ungefaehr: false,          // true = Bestand nur geschätzt
      beschreibung: "Grösse 5, für Training und Spieltag.",
      fotos: [],                  // z.B. ["fussball.jpg"]
      lagerortFoto: "",           // z.B. "schrank-links.jpg"
    },
    {
      nummer: "ART-00002",
      name: "Hütchen (Beispiel)",
      kategorie: "Trainingsmaterial",
      lagerort: "Geräteraum, Kiste 3",
      bestand: 40,
      ungefaehr: true,
      beschreibung: "",
      fotos: [],
      lagerortFoto: "",
    },
    {
      nummer: "ART-00003",
      name: "Mineralwasser 1.5 l (Beispiel)",
      kategorie: "Getränke",
      lagerort: "Keller, Regal 2",
      bestand: 24,
      ungefaehr: false,
      ablaufdatum: "2027-06-30",  // optional, JJJJ-MM-TT
      beschreibung: "Für Anlässe und Lager.",
      fotos: [],
      lagerortFoto: "",
    },
  ],
};
