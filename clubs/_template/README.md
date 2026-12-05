# Vereins-Ordner – Vorlage

So legst du eine Vereins-Version an:

1. Diesen Ordner kopieren und in `clubs/<verein>/` umbenennen
   (kleingeschrieben, ohne Leerzeichen, z. B. `clubs/dc-musterstadt/`).
2. `logo.png` hineinlegen (Vereinslogo, Hintergrund möglichst freigestellt,
   idealerweise ≥ 600 px). Ohne Datei wird das Standard-Logo verwendet.
3. In `colors.css` die Vereinsfarben setzen (nur Abweichungen vom Standard).
   Ohne Datei bleiben die Standardfarben.
4. In `club.json` Name/Titel/Claim anpassen (alles optional).

Bauen:

    npm run build -- <verein>     # z. B. npm run build -- dc-musterstadt
    # oder direkt:
    node build.mjs <verein>

Ergebnis: `dist/<verein>/index.html` – diese eine Datei hosten (z. B. Cloudflare Pages).

Alle Vereine auf einmal (plus Basis) bauen:

    npm run build:all

Hinweis: Ordner, die mit `_` beginnen (wie dieser), werden beim `--all` übersprungen.
