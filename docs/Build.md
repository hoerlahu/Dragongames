# Dragongames – Build & Verkauf (Multi-Club)

Ziel: pro Verein eine einzelne, minifizierte und obfuskierte `index.html`, hostbar auf Cloudflare Pages o. Ä. Der gemeinsame Code liegt zentral; jeder Verein beschreibt in einem eigenen Ordner nur seine Spezialisierungen (Logo, Farben, Name). Ein Skript baut daraus die fertige Datei.

## Ordnerstruktur
```
index.html, css/style.css, js/*.js, img/dartdragons.png   ← gemeinsamer Code + Standard-Look (Dartdragons Moosbach)
build.mjs                                                  ← Build-Skript
clubs/
  _template/        ← Vorlage (README, club.json, colors.css) – wird beim Bauen übersprungen
  <verein>/         ← ein Ordner pro Verein
    logo.png        ← Vereinslogo (optional; sonst Standard-Logo)
    colors.css      ← Vereinsfarben als :root-Überschreibungen (optional)
    club.json       ← Name/Titel/Claim/Brand (optional)
dist/
  index.html        ← Basis-Build (Dartdragons Moosbach)
  <verein>/index.html  ← fertige Datei des Vereins
```

## Einen Verein anlegen
1. `clubs/_template/` kopieren nach `clubs/<verein>/` (kleingeschrieben, ohne Leerzeichen, z. B. `clubs/dc-musterstadt/`).
2. `logo.png` hineinlegen (freigestellt, idealerweise ≥ 600 px). Ohne Datei wird das Standard-Logo verwendet.
3. In `colors.css` die Vereinsfarben setzen – nur was vom Standard abweicht. Wichtigste Variablen:
   `--accent`, `--accent-dark`, `--accent-rgb` (dieselbe Farbe als „R, G, B"), `--on-accent` (Textfarbe auf der Akzentfarbe). Optional `--bg`, `--panel`, `--card-a/b`, `--card-hi-a/b`.
4. In `club.json` (alles optional):
   - `name` – Logo-Alternativtext / Vereinsname
   - `title` – Browser-Tab-Titel
   - `brand` – Schriftzug oben links (Standard „Dragongames")
   - `claim` – Zeile unter dem Logo auf der Startseite (Standard „Vereinstraining")

## Bauen
```
npm install                      # einmalig
node build.mjs                   # Basis -> dist/index.html
node build.mjs <verein>          # Verein -> dist/<verein>/index.html
npm run build:all                # Basis + alle clubs/* auf einmal
```
`npm run build -- <verein>` geht auch (npm reicht Argumente nach `--` durch).
Fehlt im Vereins-Ordner eine Datei, wird der Basis-Wert genommen – ein Verein beschreibt also nur Abweichungen.

Wichtig: `npm install` NICHT in einem Ordner laufen lassen, der keine Symlinks kann (manche Netzlaufwerke) – scheitert mit „ENOSYS symlink". Ein normaler lokaler Projektordner ist ok.

## Wie der Build arbeitet (build.mjs)
- JS (js/core.js … js/app.js in Lade-Reihenfolge) zusammenfassen → Textanpassungen des Vereins (name/brand/claim) auf dem Rohcode → Logo-Pfad durch data:-URI ersetzen → terser (minify) → javascript-obfuscator (mangled Namen, base64-String-Array, numbersToExpressions, splitStrings; renameGlobals=false, transformObjectKeys=false, selfDefending=false).
- CSS = Basis-`css/style.css` + `clubs/<verein>/colors.css`, dann clean-css (level 2), inline als `<style>`.
- Logo als base64 data:-URI eingebettet und als Favicon im `<head>`.
- HTML (Titel optional ersetzt) → html-minifier-terser.
- Ergebnis ~496 KB (Logo ~42 KB inline).

## Cloudflare Pages
- Einfachste Variante: „Direct Upload" → den Ordner `dist/<verein>/` (bzw. die eine index.html) hochladen.
- Oder Git-Anbindung an github.com/hoerlahu/Dragongames, Build-Command `npm run build:all`, Output-Verzeichnis `dist`.

## Themes (hell/dunkel)
Die App ist theme-fähig. Standard ist das dunkle Theme (nur `--accent` ändern genügt).
Für ein HELLES Theme (weiße/helle Vereinsfarbe) in `colors.css` zusätzlich setzen:
`--text` (dunkle Schrift), `--ovl: 0, 0, 0` und `--shade: 0, 0, 0` (Overlays/Vertiefungen),
helle `--bg/--panel/--card-*`, helle `--card-hi-*` und ein dunkleres `--yellow`.
Beispielwerte stehen in `clubs/_template/colors.css`. TSV Schnelldorf ist als helles Theme umgesetzt.

## Hinweis Kopierschutz
Reine Client-App → Code technisch immer einsehbar. Minify + Obfuscation erschweren Lesen/Kopieren deutlich, sind aber kein echter Schutz. Höherer Schutz nur mit Server-Komponente (bewusst nicht gewünscht). `selfDefending`/`debugProtection` sind für v1 aus Zuverlässigkeitsgründen aus; können in `OBFUSCATE_OPTIONS` (build.mjs) später verschärft werden.

## Status 05.12.2026
- Multi-Club-Build umgesetzt und getestet: Basis bleibt grün (Dartdragons), ein Demo-Verein mit eigenem `colors.css`/`club.json` kommt korrekt in Blau mit eigenem Titel/Brand/Claim heraus; alle 9 Spiele laufen, keine Fehler, auch im Tablet-Hochformat.
- Dateien im Repo `C:\Users\uh199\_DEVEL\Dragongames` (Remote github.com/hoerlahu/Dragongames). `node_modules/` per .gitignore ausgeschlossen.
