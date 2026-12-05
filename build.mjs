/* Dragongames – Build
 *
 * Erzeugt aus den Quelldateien (index.html, css/style.css, js/*.js, img/dartdragons.png)
 * EINE einzelne, in sich geschlossene Datei: dist/index.html
 *   - alle Skripte zusammengefasst, minifiziert (terser) und obfuskiert (javascript-obfuscator)
 *   - CSS inline und minifiziert (clean-css)
 *   - Logo als data:-URI eingebettet (auch als Favicon)
 *   - HTML minifiziert (html-minifier-terser)
 *
 * Diese eine Datei kann direkt auf Cloudflare Pages (o. Ä.) gehostet werden.
 *
 * Für eine Vereins-Version: Farben in css/style.css (Block :root) anpassen,
 * img/dartdragons.png gegen das Vereinslogo tauschen (gleicher Dateiname),
 * danach:  npm install   (einmalig)   und   npm run build
 */
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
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

async function build() {
  // 1) Logo als data:-URI
  const logoBuf = readFileSync(join(root, 'img/dartdragons.png'));
  const logoUri = 'data:image/png;base64,' + logoBuf.toString('base64');

  // 2) Skripte zusammenfassen, Logo-Pfad durch data:-URI ersetzen
  let js = JS_FILES.map(read).join('\n;\n');
  js = js.split('img/dartdragons.png').join(logoUri);

  // 3) minifizieren
  const min = await terserMinify(js, {
    compress: { passes: 2 },
    mangle: true,
    format: { comments: false },
  });
  if (min.error) throw min.error;

  // 4) obfuskieren
  const obf = JavaScriptObfuscator.obfuscate(min.code, OBFUSCATE_OPTIONS).getObfuscatedCode();

  // 5) CSS minifizieren
  const css = new CleanCSS({ level: 2 }).minify(read('css/style.css')).styles;

  // 6) HTML zusammensetzen
  let html = read('index.html');
  html = html.replace(/<link\b[^>]*css\/style\.css[^>]*>/i, `<style>${css}</style>`);
  html = html.replace(/\s*<script\b[^>]*src="js\/[^"]*"[^>]*><\/script>/gi, '');
  // Favicon (Logo) in den <head>
  html = html.replace(/<\/head>/i, `<link rel="icon" href="${logoUri}"></head>`);
  // obfuskiertes Skript vor </body>
  html = html.replace(/<\/body>/i, `<script>${obf}</script></body>`);

  // 7) HTML minifizieren (JS/CSS sind bereits fertig – nicht erneut anfassen)
  const out = await htmlMinify(html, {
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: false,
    minifyJS: false,
    keepClosingSlash: false,
  });

  mkdirSync(join(root, 'dist'), { recursive: true });
  const outPath = join(root, 'dist/index.html');
  writeFileSync(outPath, out);

  console.log('dist/index.html erstellt – ' + kb(statSync(outPath).size) +
    ' (Logo ' + kb(logoBuf.length) + ' inline)');
}

build().catch((e) => { console.error('Build fehlgeschlagen:', e); process.exit(1); });
