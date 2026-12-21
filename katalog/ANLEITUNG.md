# Statischer Materialkatalog – Anleitung

Eine einfache Webseite zum Nachschlagen: Welches Material gibt es, wie viel und
wo liegt es? Sie braucht keinen Server, keine Datenbank und keinen Login. Du
pflegst eine einzige Textdatei und einen Ordner mit Fotos.

Mit der grossen Archiv-App hat dieser Ordner nichts zu tun: Er funktioniert
für sich allein.

## Was im Ordner liegt

| Datei / Ordner | Wozu | Anpassen? |
|---|---|---|
| `daten.js` | Die Materialliste | **Ja, nur hier** |
| `fotos/` | Die Fotos der Materialien | **Ja** |
| `index.html`, `app.js`, `style.css` | Die Seite selbst | Nein |
| `logo.png`, `fonts/` | Logo und Schrift | Nein |
| `fotos_verkleinern.py` | Verkleinert alle Fotos auf einmal (siehe unten) | Nein |

## Anschauen

Doppelklick auf `index.html` – die Seite öffnet sich im Browser, auch ohne
Internet. Nach jeder Änderung an `daten.js` die Seite neu laden.

## Material eintragen

Öffne `daten.js` mit einem Texteditor (Windows: Editor oder Notepad++,
Mac: TextEdit im Modus „Reiner Text", besser: Visual Studio Code).
Kein Word verwenden.

Ein Material sieht so aus:

```js
{
  nummer: "ART-00004",
  name: "Springseil",
  kategorie: "Turnen",
  lagerort: "Geräteraum, Kiste 5",
  bestand: 15,
  ungefaehr: false,
  ablaufdatum: "",
  beschreibung: "2.5 m, mit Holzgriffen.",
  fotos: ["springseil.jpg"],
  lagerortFoto: "kiste-5.jpg",
},
```

Kopiere am einfachsten einen bestehenden Eintrag und passe ihn an.

| Feld | Bedeutung | Pflicht |
|---|---|---|
| `nummer` | Artikelnummer, eindeutig. Steht auch in der Adresse der Detailansicht | empfohlen |
| `name` | Name des Materials | **ja** |
| `kategorie` | Gleich geschriebene Kategorien landen im selben Filter | empfohlen |
| `lagerort` | Wo es liegt | empfohlen |
| `bestand` | Anzahl als Zahl, ohne Anführungszeichen (`12`, nicht `"12"`) | empfohlen |
| `ungefaehr` | `true`, wenn der Bestand nur geschätzt ist, sonst `false` | nein |
| `ablaufdatum` | Für Essen/Getränke, Format `JJJJ-MM-TT`, z.B. `"2027-06-30"` | nein |
| `beschreibung` | Freier Text | nein |
| `fotos` | Liste von Dateinamen aus dem Ordner `fotos`, z.B. `["ball.jpg", "ball-detail.jpg"]` | nein |
| `lagerortFoto` | Ein Foto des Lagerorts | nein |

Die Reihenfolge in der Datei spielt keine Rolle: Die Seite sortiert nach Namen.

### Die häufigsten Tippfehler

- **Komma vergessen** nach `}` oder nach einer Zeile. Jede Zeile in einem
  Eintrag und jeder Eintrag endet mit einem Komma.
- **Anführungszeichen** fehlen oder sind „typografisch". Es müssen gerade
  Anführungszeichen `"` sein. Texteditoren setzen sie richtig, Word nicht.
- **Anführungszeichen im Text** schreibt man als `\"`, z.B.
  `"Ball \"Profi\""`.

Ist die Datei kaputt, zeigt die Seite statt der Liste einen Hinweis. Kleinere
Fehler (Name fehlt, Bestand keine Zahl, Ablaufdatum falsch, Artikelnummer
doppelt) stehen oben als „Hinweise zur Materialliste".

### Wichtig: keine Personendaten

Alles in `daten.js` und im Ordner `fotos` kann jeder sehen, der die Seite
öffnet. Keine Namen von Mitgliedern, Telefonnummern oder Adressen eintragen,
und keine Fotos mit Personen.

## Fotos

1. Foto in den Ordner `fotos` legen.
2. Dateiname ohne Leerzeichen und Umlaute, z.B. `huetchen-gelb.jpg`.
3. Den Namen in `daten.js` bei `fotos` oder `lagerortFoto` eintragen –
   genau gleich geschrieben, auch Gross/Klein.

**Fotos vorher verkleinern.** Ein Handyfoto hat 3–8 MB; die Seite lädt dann
sehr langsam. Etwa 1600 Pixel an der langen Seite reichen völlig (200–400 KB).

### Alle Fotos auf einmal verkleinern

Das Programm `fotos_verkleinern.py` verkleinert alle Fotos im Ordner `fotos`
in einem Durchgang:

- dreht Hochformat-Handyfotos richtig,
- entfernt Standort (GPS) und Kameradaten – wichtig für eine öffentliche Seite,
- sichert die Originale vorher in `fotos/originale`,
- lässt bereits kleine Fotos in Ruhe und behält die Dateinamen bei.

Einmalig einrichten: Python 3 installieren (python.org, unter Windows beim
Installieren „Add python.exe to PATH" ankreuzen), dann in einem Terminal:

```
pip install Pillow
```

(Windows: `py -m pip install Pillow`. Für iPhone-Fotos im HEIC-Format
zusätzlich `pip install pillow-heif`; sie werden dann als `.jpg` gespeichert.)

Danach im Ordner `katalog`:

```
python fotos_verkleinern.py          # auf 1600 Pixel
python fotos_verkleinern.py 1200     # andere Grösse
```

Unter Windows geht auch ein Doppelklick auf `fotos_verkleinern.py`; das
Programm fragt dann nach der Grösse. Man kann es beliebig oft laufen lassen:
Es rechnet immer vom gesicherten Original aus.

**Den Ordner `fotos/originale` nicht mit hochladen** – er enthält die grossen
Originale samt Standortdaten.

Ohne Python geht es auch von Hand:

- iPhone: Foto per Mail an dich selbst schicken und beim Senden „Mittel" wählen
- Windows: Foto in „Fotos" öffnen → „Grösse ändern"
- Mac: in „Vorschau" öffnen → Werkzeuge → Grösse anpassen
- Oder online z.B. mit squoosh.app (läuft im Browser, lädt nichts hoch)

Fehlt eine Fotodatei, zeigt die Seite einen grauen Platzhalter.

## Oben: Titel, Stand und Anfrage-Knopf

Am Anfang von `daten.js`:

- `titel`: die Überschrift
- `stand`: wann die Liste zuletzt nachgeführt wurde (`JJJJ-MM-TT`). Bei
  jeder Änderung anpassen, damit alle sehen, wie aktuell die Liste ist.
- `anfrageEmail`: Ist hier eine Adresse eingetragen, gibt es in jeder
  Detailansicht den Knopf „Material anfragen". Er öffnet eine vorbereitete
  E-Mail mit Material, Menge, Datum und Zweck. Leer lassen = kein Knopf.
  Die Adresse ist für alle sichtbar: am besten eine Vereinsadresse.

## Link zu einem bestimmten Material

Öffnet man ein Material, steht seine Nummer in der Adresszeile, z.B.
`…/index.html#ART-00004`. Diesen Link kann man verschicken oder als QR-Code
ausdrucken und ans Regal kleben – er öffnet direkt die Detailansicht.

## Online stellen

Hochgeladen wird **der ganze Ordner `katalog`** (mit allen Unterordnern),
**ausser `fotos/originale`**. `index.html` muss dabei direkt im obersten Ordner
liegen. `fotos_verkleinern.py` und diese Anleitung braucht es online nicht.

- **Netlify Drop** (gratis): app.netlify.com/drop öffnen und den Ordner
  hineinziehen. Fertig ist eine Adresse wie `…netlify.app`. Für Änderungen
  den Ordner erneut hineinziehen.
- **Cloudflare Pages** (gratis): Konto anlegen → Workers & Pages → Pages →
  „Direct Upload", Ordner hochladen.
- **Bestehendes Webhosting** (z.B. das der Vereinsseite bei Infomaniak):
  Ordner per FTP oder Dateimanager in einen Unterordner hochladen, z.B.
  `/katalog`. Dann ist die Seite unter `tv-wettingen.ch/katalog/` erreichbar
  und kann im Menü der WordPress-Seite verlinkt werden.

### Nur für Vereinsmitglieder?

Eine statische Seite hat keinen eigenen Login. Ohne weiteren Schutz kann jeder
mit der Adresse den Katalog sehen. Wer das nicht will:

- **Webhosting:** Die meisten Hoster können einen Ordner mit einem Passwort
  schützen (im Verwaltungsbereich des Hosters meist als „geschützter Ordner"
  oder „Verzeichnisschutz"). Alle Mitglieder teilen dann ein gemeinsames
  Passwort.
- **Cloudflare Pages:** mit „Cloudflare Access" lässt sich der Zugang auf
  bestimmte E-Mail-Adressen beschränken (Code per E-Mail).

## Was diese Seite nicht kann

Keine Konten, keine Anträge mit Freigabe, keine Reservierungen für Events,
keine Uploads durch Mitglieder und kein automatischer Bestand: Der Bestand
stimmt so gut wie die letzte Änderung an `daten.js`. Dafür gibt es die
Archiv-App mit Server.
