# Dragongames – Build & Verkauf

Ziel: eine einzelne, minifizierte und obfuskierte `index.html`, hostbar auf Cloudflare Pages o. Ä. Verkaufsversion 1 behält das aktuelle Dartdragons-Moosbach-Styling. Geplanter Ablauf: je Verein Farben + Logo tauschen → neu bauen → hosten.

## Build-Dateien (im Repo-Root)
- `build.mjs` – Node-Build-Skript (ES-Module). Bündelt index.html + css/style.css + alle js/*.js (in Lade-Reihenfolge) + Logo in EINE Datei:
  - JS zusammenfassen → terser (minify) → javascript-obfuscator (mangled Namen, base64-String-Array, numbersToExpressions, splitStrings; renameGlobals=false, transformObjectKeys=false, selfDefending=false)
  - CSS → clean-css (level 2), inline als `<style>`
  - Logo `img/dartdragons.png` → base64 data:-URI, ersetzt alle Vorkommen im JS; zusätzlich als Favicon im `<head>`
  - HTML → html-minifier-terser (ohne erneutes JS/CSS-Anfassen)
  - Ergebnis: `dist/index.html` (~497 KB, Logo ~42 KB inline)
- `package.json` – devDependencies: terser, javascript-obfuscator, html-minifier-terser, clean-css; Script `npm run build`.
- `package-lock.json`, `.gitignore` (node_modules/).

## Bauen
```
npm install      # einmalig
npm run build    # erzeugt dist/index.html
```
Wichtig: `npm install` NICHT in einem Ordner laufen lassen, der keine Symlinks kann (z. B. manche gemounteten/Netzlaufwerke) – scheitert mit „ENOSYS symlink". Ein normaler lokaler Projektordner ist ok.

## Neue Vereins-Version
1. `css/style.css` Block `:root` – Farben anpassen (v. a. `--bg`, `--panel`, `--card-a/b`, `--accent`, `--accent-dark`, `--accent-rgb`, `--on-accent`).
2. `img/dartdragons.png` gegen das Vereinslogo tauschen (gleicher Dateiname, Hintergrund möglichst freigestellt, idealerweise ≥ 600 px).
3. `npm run build` → `dist/index.html` hosten.
   (Titel „Dragongames – Dart-Training" und Startbildschirm-Claim „Vereinstraining" sind in index.html bzw. app.js; bei Bedarf dort anpassen.)

## Cloudflare Pages
- Einfachste Variante: „Direct Upload" → `dist/`-Ordner (bzw. die eine index.html) hochladen.
- Oder Git-Anbindung an github.com/hoerlahu/Dragongames, Build-Command `npm run build`, Output-Verzeichnis `dist`.

## Hinweis Kopierschutz
Reine Client-App → Code technisch immer einsehbar. Minify + Obfuscation erschweren Lesen/Kopieren deutlich, sind aber kein echter Schutz. Höherer Schutz nur mit Server-Komponente (bewusst nicht gewünscht). `selfDefending`/`debugProtection` sind für v1 aus Zuverlässigkeitsgründen aus; können im Obfuscator später verschärft werden (OBFUSCATE_OPTIONS in build.mjs).

## Status 05.12.2026
- Build gebaut und headless getestet (file://): DG lädt, Logo als data-URI, alle 9 Spiele laufen, X01 bis Ergebnis, keine Konsolenfehler; Optik identisch zur Quelle. Auch im Tablet-Hochformat geprüft.
- Alle Dateien liegen im Arbeitsordner `C:\Users\uh199\_DEVEL\Dragongames` (Git-Repo, Remote github.com/hoerlahu/Dragongames). `node_modules/` ist per .gitignore ausgeschlossen.
