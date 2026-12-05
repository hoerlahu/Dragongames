# Dragongames – Projektstand v2.7 (05.12.2026)

Reine HTML/JS/CSS-App, lokal unter dem Repo-Ordner (index.html per Doppelklick öffnen, kein Server nötig). Build zu einer einzelnen, minifizierten+obfuskierten dist/index.html: siehe docs/Build.md.

Dieses Dokument ist der laufende Projektkontext für die Zusammenarbeit (auch geräteübergreifend). Beim Fortsetzen auf einem anderen Gerät zuerst hier und in docs/Build.md den aktuellen Stand lesen.

## Spiele (Startseite, F-Taste)
- F1 X01 (101–901, straight/double in, straight/double/master out, Legs first to/best of, Sets; Standard 501 · double out · Best of 5)
- F2 Cricket (Standard, Cut Throat, ohne Punkte; Rundenlimit). Zahlen wählbar: klassisch 15–20 + Bull oder Zufall (6 zufällige Zahlen aus 1–20, absteigend sortiert, + Bull; neue Zahlen in jedem Leg).
- F3 121 / F4 170 – Checkout-Leiter (Startziel, ±1 bei Erfolg, Verhalten bei Misserfolg, Darts/Versuch, Versuche)
- F5 Around the Clock (jedes Segment / nur Doubles / nur Triples, Springen bei D/T, Bull dabei ja/nein). Reihenfolge: 1→20, 20→1, im Uhrzeigersinn oder Zufall (jede Zahl genau einmal, für alle Spieler dieselbe, neu je Spiel/Revanche).
- F6 Bob's 27: Start 27, je 3 Darts auf D1…D20 (+ Bull optional, Standard ja); Treffer +Doppelwert, Runde ohne Treffer −Doppelwert. „Raus"-Regel wählbar. Ausgeschiedene übersprungen.
- F7 Checkout-Zufall: zufällige checkbare Ziele aus Bereich (Standard 41–100), alle Spieler dieselben Zahlen; Darts/Versuch 3/6/9; Versuche 5–20; F9–F12 wie X01.
- F8 JDC Challenge (Regeln nach dolfdarts.com): Shanghai 10–15, D1–D20+Bull (Doppel 50, Bullseye 100), Shanghai 15–20. Stufen Weiß<150 … Schwarz 850+.
- F9 Random Doubles: 10 Aufnahmen, zufällige Doppel; Treffer = 1 Punkt + neues Doppel, Fehlwurf = Doppel bleibt. Alle Spieler dieselbe Folge.
- Kachel-Reihenfolge in app.js (TILE_ORDER).

## Tablet / Hochformat (05.12.)
- Eigenes Portrait-Layout ab `@media (orientation: portrait) and (max-width: 1100px)`. Querformat/Desktop unverändert (3-Spalten).
- Spielbildschirm im Hochformat: eine Spalte, feste Reihenfolge Spielerkarten (2 nebeneinander, ab 3 als 2×2) → Protokoll → Ziffernblock unten im Daumenbereich. Alles ohne Scrollen (geprüft 768×1024, 810×1080, 834×1194, alle 9 Spiele).
- Statistik als ausklappbares Vollbild-Panel („📊 Statistik" in der Topbar, „Schließen ✕" im Panel). Umsetzung in app.js: in isPortrait() werden die Spalten generisch erkannt (die Spalte mit der .inputbox = play-col, Rest = stats-col), bei Zwei-Spieler-Listen (ohne Namen) wird der Spielername aus der Karte ergänzt, dann in .stats-drawer verschoben. body.stats-open steuert Sichtbarkeit (CSS). App.statsOpen im State, Reset bei Spielstart/Menü.
- Touch: `@media (pointer: coarse)` blendet Tastatur-Hinweise (.kbd) aus und vergrößert Tasten; im Portrait zusätzlich Tasten min. 58 px, Hover-Effekte aus.
- Zoom gesperrt (viewport maximum-scale=1, user-scalable=no + touch-action: manipulation). Pull-to-Refresh verhindert (overscroll-behavior: none; .sheet/.stats-drawer contain).
- Dynamische Viewport-Höhe: #app height 100dvh (Fallback 100vh), damit die Browserleiste unten nichts abschneidet.
- Kein PWA/Manifest (bewusst: nur Browser). theme-color #111210 im Head.
- Startbildschirm im Portrait: Logo kleiner (clamp 78–150 px) und oben ausgerichtet, damit es nicht hinter die Topbar klemmt.

## Entscheidungen (Kern)
- Kein Überlauf aus Boxen: DG.fitAll() in core.js nach jedem Rendern + bei Resize. Tabellen erst leicht verkleinern (bis 75 %), dann umbrechen, dann weiter (bis 40 %); Zahlen nie getrennt. Statistik-Tabelle ab 4 Spielern gedreht (Zeile je Spieler).
- Spielerkarten: X01/Checkout-Spiele Rest groß + Weg klein gelb darunter; Ziel-Trainingsspiele (ATC, Bob's 27, JDC, Random Doubles) nächstes Ziel groß gelb + Punkte/Fortschritt klein; Cricket Punkte groß.
- Spielerwechsel nach jeder Aufnahme in allen Spielen. Checkout-Spiele: jeder Spieler eigener laufender Versuch (p.att).
- Zufallsvarianten geben allen Spielern dieselben Ziele (fair).
- Farbschema Dartdragons Moosbach (Anthrazit + Neon-Grün #00e028), alle Farben als CSS-Variablen in :root. Rot nur Bust/Daneben, Gelb für Eingabe/Ziele.
- Scores ab 100 (bzw. Shanghai, 3 Treffer Bob's) als grüne Blase.
- Eingabe direkt im Protokoll (gelbes Feld, blinkender Cursor); Mausklick auf frühere Aufnahme (X01) setzt Cursor.
- Undo/Redo wie Office: Strg+Z / Strg+Umschalt+Z (oder Strg+Y); X geht auch.
- Zwei Eingabemodi bei Treffer-/Doppelspielen (Taste M).
- F-Tasten: Startseite F1–F9 Spielwahl; im Spiel F1–F8 Schnellscores (DG.FKEYS 0,26,41,45,60,81,85,100), F9 Restscore, F10/F11/F12 Check mit 1./2./3. Dart.
- Bildschirm-Tastatur ein-/ausklappbar (Taste H / „Tasten").
- Zielgerät: Laptop/Monitor (Tastatur+Maus) und Tablet (Touch, Hoch-/Querformat). Keine Speicherung, keine Server-/Ranglistenfunktionen.

## Behobene Fehler
- 18.11.: Enter bei Cricket Endlosschleife – behoben.
- 25.11.: Ergebnisanzeige 121 lief bei vielen Spielern aus der Box – behoben über fitAll.

## Struktur
- index.html (Viewport/Meta), css/style.css, img/dartdragons.png
- js/core.js – Helfer, Checkout-Rechner, Eingabe-Pads, Tastatur, FKEYS, statTable, fitAll
- js/app.js – Menü, Setup, Undo/Redo, Ergebnis, TILE_ORDER, isPortrait/Statistik-Drawer
- js/games/x01.js, cricket.js, checkout.js, atc.js, bobs27.js, jdc.js, rnddouble.js
- build.mjs, package.json, package-lock.json, .gitignore, dist/index.html (siehe docs/Build.md)
- Git-Remote: github.com/hoerlahu/Dragongames

## Offen / Ideen
- Weitere Spiele: Halve-It, Shanghai, Killer, Hundert-Runde, Score Training.
- F1–F8-Belegung im Setup änderbar machen.
- Score-Korrektur per Pfeiltasten/Klick auch für die Trainingsspiele.
- Anwurf ändern auch für Cricket.
- Topbar im Hochformat bricht auf 2 Zeilen um (ok, aber ggf. Icons-only noch kompakter).
- Logo in höherer Auflösung (aktuell 204×192 px).
