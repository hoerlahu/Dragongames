/* Dragongames – Build (Multi-Club)
 *
 * Erzeugt aus den gemeinsamen Quelldateien (index.html, css/style.css, js/*.js)
 * plus den Spezialisierungen eines Vereins-Ordners EINE in sich geschlossene,
 * minifizierte und obfuskierte Datei.
 *
 *   node build.mjs                 -> Basis-Look (Dartdragons Moosbach)  -> dist/index.html
 *   node build.mjs <verein>        -> clubs/<verein>/ angewendet          -> dist/<verein>/index.html
 *   node build.mjs --all           -> Basis + jeder Ordner unter clubs/  (außer _template u. .*)
 *
 * Ein Vereins-Ordner clubs/<verein>/ darf enthalten (alles optional):
 *   - logo.png     ersetzt das Logo (sonst img/dartdragons.png)
 *   - colors.css   :root-Überschreibungen, werden NACH der Basis-CSS eingefügt
 *   - club.json    { "name", "title", "brand", "claim" } – Textanpassungen
 *                  name  = Logo-Alternativtext (und Default für brand)
 *                  title = Browser-Tab-Titel
 *                  brand = Schriftzug oben links (Default "Dragongames")
 *                  claim = Zeile unter dem Logo auf der Startseite (Default "Vereinstraining")
 *
 * Fehlt eine Datei, wird der Basis-Wert verwendet. So beschreibt ein Verein nur,
 * was sich vom Standard unterscheidet.
 */
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { minify as terserMinify } from 'terser';
import JavaScriptObfuscator from 'javascript-obfuscator';
import { minify as htmlMinify } from 'html-minifier-terser';
import CleanCSS from 'clean-css';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

// Reihenfolge wie in index.html – wichtig: core.js zuerst, app.js zuletzt
const JS_FILES = [
  'js/core.js',
  'js/games/x01.js',
  'js/games/cricket.js',
  'js/games/checkout.js',
  'js/games/atc.js',
  'js/games/bobs27.js',
  'js/games/jdc.js',
  'js/games/rnddouble.js',
  'js/app.js',
];

const OBFUSCATE_OPTIONS = {
  compact: true,
  identifierNamesGenerator: 'mangled',
  renameGlobals: false,          // DG / window.DG müssen erhalten bleiben
  transformObjectKeys: false,    // Spiele werden über Objekt-Schlüssel angesprochen
  stringArray: true,
  stringArrayThreshold: 0.8,
  stringArrayEncoding: ['base64'],
  numbersToExpressions: true,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 8,
  selfDefending: false,          // für v1 bewusst aus (Zuverlässigkeit vor max. Schutz)
  debugProtection: false,
  unicodeEscapeSequence: false,
};

/* Text sicher in ein mit ' umschlossenes JS-String-Literal bringen */
const jsStr = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' ') + "'";
/* Text für ein HTML-Attribut/Inhalt entschärfen */
const htmlText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Vereins-Konfiguration laden (alles optional) */
function loadClub(club) {
  if (!club) return { dir: null, cfg: {}, logoPath: 'img/dartdragons.png', extraCss: '' };
  if (club.startsWith('_') || club.startsWith('.')) {
    throw new Error('"' + club + '" ist eine Vorlage, kein Verein. Kopiere clubs/_template nach clubs/<verein> und baue mit:  npm run build -- <verein>');
  }
  const dir = join('clubs', club);
  const abs = join(root, dir);
  if (!existsSync(abs) || !statSync(abs).isDirectory()) {
    throw new Error('Vereins-Ordner nicht gefunden: ' + dir + '  (erwartet unter clubs/<verein>/)');
  }
  const cfgPath = join(abs, 'club.json');
  const cfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {};
  const clubLogo = join(abs, 'logo.png');
  const logoPath = existsSync(clubLogo) ? join(dir, 'logo.png') : 'img/dartdragons.png';
  const colorsPath = join(abs, 'colors.css');
  const extraCss = existsSync(colorsPath) ? readFileSync(colorsPath, 'utf8') : '';
  return { dir, cfg, logoPath, extraCss };
}

async function buildOne(club) {
  const { cfg, logoPath, extraCss } = loadClub(club);

  // 1) Logo als data:-URI
  const logoBuf = readFileSync(join(root, logoPath));
  const logoUri = 'data:image/png;base64,' + logoBuf.toString('base64');

  // 2) Skripte zusammenfassen
  let js = JS_FILES.map(read).join('\n;\n');

  // 2a) Textanpassungen des Vereins (vor Minify, auf dem Rohcode)
  if (cfg.name) js = js.split('Dartdragons Moosbach').join(htmlText(cfg.name));
  if (cfg.brand) js = js.replace("'<span>Dragon<b>games</b></span>'", jsStr('<span>' + htmlText(cfg.brand) + '</span>'));
  if (cfg.claim) js = js.replace("class: 'claim' }, 'Vereinstraining'", "class: 'claim' }, " + jsStr(cfg.claim));

  // 2b) Logo kommt NICHT in den (obfuskierten) JS, sondern als globale Variable
  //     window.__DGLOGO im <head> (sonst bläht die lange data:-URI den Obfuscator stark auf).
  js = js.split('"img/dartdragons.png"').join('"\'+window.__DGLOGO+\'"');
  js = js.split("'img/dartdragons.png'").join('window.__DGLOGO');

  // 3) minifizieren
  const min = await terserMinify(js, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
  if (min.error) throw min.error;

  // 4) obfuskieren
  const obf = JavaScriptObfuscator.obfuscate(min.code, OBFUSCATE_OPTIONS).getObfuscatedCode();

  // 5) CSS: Basis + Vereins-Überschreibungen, dann minifizieren
  const css = new CleanCSS({ level: 2 }).minify(read('css/style.css') + '\n' + extraCss).styles;

  // 6) HTML zusammensetzen
  let html = read('index.html');
  if (cfg.title) html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + htmlText(cfg.title) + '</title>');
  html = html.replace(/<link\b[^>]*css\/style\.css[^>]*>/i, `<style>${css}</style>`);
  html = html.replace(/\s*<script\b[^>]*src="js\/[^"]*"[^>]*><\/script>/gi, '');
  html = html.replace(/<\/head>/i, `<link rel="icon" href="${logoUri}"><script>window.__DGLOGO=${JSON.stringify(logoUri)}</script></head>`);
  html = html.replace(/<\/body>/i, `<script>${obf}</script></body>`);

  // 7) HTML minifizieren (JS/CSS sind fertig – nicht erneut anfassen)
  const out = await htmlMinify(html, {
    collapseWhitespace: true, removeComments: true, minifyCSS: false, minifyJS: false, keepClosingSlash: false,
  });

  const outDir = club ? join(root, 'dist', club) : join(root, 'dist');
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, 'index.html');
  writeFileSync(outPath, out);

  const rel = (club ? 'dist/' + club : 'dist') + '/index.html';
  console.log(rel + ' erstellt – ' + kb(statSync(outPath).size) +
    '  [' + (club || 'Basis') + ', Logo ' + kb(logoBuf.length) +
    (extraCss ? ', eigene Farben' : '') + ']');
}

async function main() {
  const arg = process.argv[2];
  if (arg === '--all') {
    await buildOne(null); // Basis
    const clubsDir = join(root, 'clubs');
    if (existsSync(clubsDir)) {
      for (const name of readdirSync(clubsDir)) {
        if (name.startsWith('_') || name.startsWith('.')) continue;
        if (statSync(join(clubsDir, name)).isDirectory()) await buildOne(name);
      }
    }
  } else {
    await buildOne(arg || null); // arg = Vereins-Ordner, sonst Basis
  }
}

main().catch((e) => { console.error('Build fehlgeschlagen:', e.message || e); process.exit(1); });
