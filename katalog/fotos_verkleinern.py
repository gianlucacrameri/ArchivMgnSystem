#!/usr/bin/env python3
"""
Verkleinert alle Fotos im Ordner "fotos" auf einmal.

- Die lange Seite wird auf die gewünschte Pixelzahl gebracht (Standard 1600).
- Hochformat-Handyfotos werden richtig gedreht.
- Standort (GPS) und andere Kameradaten werden entfernt – wichtig, weil die
  Fotos auf einer öffentlichen Seite landen.
- Die Originale werden vorher in "fotos/originale" gesichert und nie überschrieben.
- Bereits kleine Fotos bleiben unverändert.
- Dateinamen bleiben gleich, daten.js muss also nicht angepasst werden.

Voraussetzung: Python 3 und die Bibliothek Pillow
    pip install Pillow
(Für iPhone-Fotos im HEIC-Format zusätzlich: pip install pillow-heif)

Aufruf (im Ordner "katalog"):
    python fotos_verkleinern.py              # 1600 Pixel
    python fotos_verkleinern.py 1200         # andere Grösse
    python fotos_verkleinern.py 1600 --qualitaet 80
Unter Windows geht auch ein Doppelklick auf die Datei.
"""

import argparse
import shutil
import sys
from pathlib import Path

STANDARD_GROESSE = 1600
STANDARD_QUALITAET = 85
ENDUNGEN = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
ORIGINAL_ORDNER = "originale"


def lade_pillow():
    try:
        from PIL import Image, ImageOps
    except ImportError:
        print("Die Bibliothek Pillow fehlt. Installieren mit:")
        print("    pip install Pillow")
        print("(oder unter Windows: py -m pip install Pillow)")
        return None, None
    try:  # iPhone-Fotos (HEIC), falls die Erweiterung installiert ist
        from pillow_heif import register_heif_opener

        register_heif_opener()
    except ImportError:
        pass
    return Image, ImageOps


def sichere_original(datei: Path, original_ordner: Path) -> None:
    """Kopiert das Original einmalig weg; ein bereits gesichertes bleibt unangetastet."""
    ziel = original_ordner / datei.name
    if not ziel.exists():
        original_ordner.mkdir(exist_ok=True)
        shutil.copy2(datei, ziel)


def verkleinere(datei: Path, groesse: int, qualitaet: int, original_ordner: Path, Image, ImageOps) -> str:
    # Gibt es schon ein gesichertes Original, wird immer davon ausgegangen:
    # so verliert ein Foto bei mehrmaligem Verkleinern nicht an Qualität, und
    # man kann später auch wieder eine grössere Variante erzeugen.
    original = original_ordner / datei.name
    quelle = original if original.exists() else datei

    with Image.open(quelle) as bild:
        bild.load()
        breite, hoehe = bild.size
        endung = datei.suffix.lower()

        if quelle == datei and max(breite, hoehe) <= groesse:
            return f"übersprungen, schon klein ({breite}×{hoehe})"

        sichere_original(datei, original_ordner)

        bild = ImageOps.exif_transpose(bild)  # Handyfotos richtig drehen
        bild.thumbnail((groesse, groesse), Image.LANCZOS)  # vergrössert nie

        if endung in (".jpg", ".jpeg"):
            if bild.mode not in ("RGB", "L"):
                bild = bild.convert("RGB")
            # ohne exif=... werden Standort und Kameradaten nicht mitgespeichert
            bild.save(datei, "JPEG", quality=qualitaet, optimize=True, progressive=True)
        elif endung == ".png":
            bild.save(datei, "PNG", optimize=True)
        elif endung == ".webp":
            bild.save(datei, "WEBP", quality=qualitaet)
        else:
            # HEIC kann kein Browser zuverlässig anzeigen: als JPG daneben speichern.
            ziel = datei.with_suffix(".jpg")
            if ziel.exists():
                return f"übersprungen, {ziel.name} gibt es schon"
            bild.convert("RGB").save(ziel, "JPEG", quality=qualitaet, optimize=True, progressive=True)
            datei.unlink()  # das Original liegt sicher in "originale"
            return f"{breite}×{hoehe} → {bild.size[0]}×{bild.size[1]}, als {ziel.name} gespeichert (in daten.js eintragen!)"

        return f"{breite}×{hoehe} → {bild.size[0]}×{bild.size[1]}"


def kb(pfad: Path) -> int:
    return round(pfad.stat().st_size / 1024)


def menge(kilobyte: int) -> str:
    return f"{kilobyte / 1024:.1f} MB" if kilobyte >= 1024 else f"{kilobyte} KB"


def main() -> int:
    parser = argparse.ArgumentParser(description="Verkleinert alle Fotos im Ordner fotos.")
    parser.add_argument("groesse", nargs="?", type=int, default=None,
                        help=f"Pixel an der langen Seite (Standard {STANDARD_GROESSE})")
    parser.add_argument("--qualitaet", type=int, default=STANDARD_QUALITAET,
                        help=f"JPEG-Qualität 1–95 (Standard {STANDARD_QUALITAET})")
    parser.add_argument("--ordner", type=Path, default=Path(__file__).resolve().parent / "fotos",
                        help="Ordner mit den Fotos (Standard: fotos neben diesem Programm)")
    args = parser.parse_args()

    interaktiv = len(sys.argv) == 1 and sys.stdin.isatty()
    groesse = args.groesse
    if groesse is None and interaktiv:
        eingabe = input(f"Lange Seite in Pixel [{STANDARD_GROESSE}]: ").strip()
        groesse = int(eingabe) if eingabe.isdigit() else STANDARD_GROESSE
    groesse = groesse or STANDARD_GROESSE

    if not 100 <= groesse <= 10000:
        print("Bitte eine Grösse zwischen 100 und 10000 Pixel angeben.")
        return 1
    if not 1 <= args.qualitaet <= 95:
        print("Die Qualität muss zwischen 1 und 95 liegen.")
        return 1

    ordner = args.ordner
    if not ordner.is_dir():
        print(f"Ordner nicht gefunden: {ordner}")
        return 1

    Image, ImageOps = lade_pillow()
    if Image is None:
        return 1

    original_ordner = ordner / ORIGINAL_ORDNER
    fotos = sorted(p for p in ordner.iterdir() if p.is_file() and p.suffix.lower() in ENDUNGEN)
    if not fotos:
        print(f"Keine Fotos gefunden in {ordner}")
        return 0

    print(f"Verkleinere {len(fotos)} Fotos auf höchstens {groesse} Pixel …\n")
    vorher = nachher = 0
    fehler = 0
    for datei in fotos:
        groesse_vorher = kb(datei)
        try:
            ergebnis = verkleinere(datei, groesse, args.qualitaet, original_ordner, Image, ImageOps)
        except Exception as e:  # ein kaputtes Bild soll die anderen nicht aufhalten
            fehler += 1
            grund = "keine gültige Bilddatei" if "cannot identify image" in str(e) else str(e)
            print(f"  FEHLER  {datei.name}: {grund}")
            continue
        neu = datei if datei.exists() else datei.with_suffix(".jpg")
        groesse_nachher = kb(neu) if neu.exists() else groesse_vorher
        vorher += groesse_vorher
        nachher += groesse_nachher
        print(f"  {datei.name}: {ergebnis} ({menge(groesse_vorher)} → {menge(groesse_nachher)})")
        if " " in datei.name or any(z in datei.name for z in "äöüÄÖÜéèà"):
            print("          Tipp: Dateinamen ohne Leerzeichen und Umlaute sind sicherer.")

    print(f"\nFertig: {menge(vorher)} → {menge(nachher)}.")
    if original_ordner.exists():
        print(f"Originale liegen in: {original_ordner}")
        print("Diesen Ordner NICHT mit hochladen (er enthält auch Standortdaten).")
    if fehler:
        print(f"{fehler} Foto(s) konnten nicht verarbeitet werden, siehe oben.")
    return 1 if fehler else 0


if __name__ == "__main__":
    code = main()
    # Bei Doppelklick unter Windows das Fenster offen halten, damit man das Ergebnis sieht.
    if len(sys.argv) == 1 and sys.stdin.isatty():
        input("\nEnter drücken zum Beenden …")
    sys.exit(code)
