// Theme consistency gate. Run with `npm run check` after `npm run build`.
//
// Asserts three contracts that fail silently at runtime if broken:
//
// 1. MARKERS — Rock's ThemeOverrideBuilder rewrites theme.css in place using
//    four exact literal markers. If any is missing or reworded (the classic
//    mistake is dropping the word "Start"), Rock's strip regex matches zero
//    bytes and nothing configured in the admin fields editor ever reaches the
//    browser — including the brand's primary color.
//
// 2. TOKEN SYNC — every theme.json field `default` must match the value
//    declared in Styles/_tokens.scss. core.css declares every --base-* token
//    itself, so a var() fallback aimed at a core token is dead code; _tokens'
//    :root declarations are the only thing making theme.json defaults real.
//
// 3. IMPORT ORDER — dart-sass passes a literal ".css" @import through
//    verbatim. Browsers silently DROP any CSS @import that appears after the
//    first style rule, which reads as "the token system isn't loading" with no
//    error anywhere. Verify every @import in the compiled file precedes the
//    first rule.

import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// SCSS `//` comments never reach the compiled output, and this repo's doc
// comments legitimately quote marker literals and token examples — strip them
// before analyzing source files.
const stripLineComments = src => src.replace(/^\s*\/\/.*$/gm, '').replace(/([^:])\/\/[^\n]*/g, '$1');

let failed = 0;
const fail = msg => { console.log(`FAIL ${msg}`); failed++; };
const pass = msg => console.log(`PASS ${msg}`);

// --- 1. Markers --------------------------------------------------------------

const MARKERS = [
  '/* CSS Overrides Top Start */',
  '/* CSS Overrides Top End */',
  '/* CSS Overrides Bottom Start */',
  '/* CSS Overrides Bottom End */',
];

for (const file of ['Styles/theme.scss', 'Styles/theme.css']) {
  const src = file.endsWith('.scss') ? stripLineComments(read(file)) : read(file);
  for (const marker of MARKERS) {
    const count = src.split(marker).length - 1;
    if (count !== 1) {
      fail(`${file}: marker ${JSON.stringify(marker)} appears ${count} time(s), expected exactly 1`);
    }
  }
}
if (!failed) pass('all four Rock override markers present exactly once in theme.scss and theme.css');

// --- 2. theme.json defaults vs _tokens.scss -----------------------------------

const themeJson = JSON.parse(read('theme.json'));
const tokensSrc = stripLineComments(read('Styles/_tokens.scss'));

// Collect { variable, default } leaf fields from all panels.
const fields = [];
const walk = list => {
  for (const field of list ?? []) {
    if (field.type === 'panel') walk(field.fields);
    else if (field.variable && field.default !== undefined) fields.push(field);
  }
};
walk(themeJson.fields);

// Variables whose defaults are file paths (image fields) are consumed as
// var() fallbacks in _theme.scss rather than declared on :root — the fallback
// is genuinely reachable because core.css never defines them.
const NOT_DECLARED_ON_ROOT = new Set(['logo-image']);

const declared = new Map();
for (const m of tokensSrc.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
  if (!declared.has(m[1])) declared.set(m[1], m[2].trim());
}

const norm = v => v
  .toLowerCase()
  .replace(/["']/g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*,\s*/g, ',')
  .replace(/\s*\/\s*/g, '/')
  .trim();

let tokenFailures = 0;
for (const field of fields) {
  if (NOT_DECLARED_ON_ROOT.has(field.variable)) continue;
  const value = declared.get(field.variable);
  if (value === undefined) {
    fail(`theme.json variable "${field.variable}" is not declared in _tokens.scss — its default is not authoritative`);
    tokenFailures++;
  } else if (norm(value) !== norm(String(field.default))) {
    fail(`--${field.variable}: theme.json default ${JSON.stringify(field.default)} != _tokens.scss ${JSON.stringify(value)}`);
    tokenFailures++;
  }
}
if (!tokenFailures) pass(`${fields.length} theme.json variable(s) checked against _tokens.scss`);

// --- 3. compiled @import order -------------------------------------------------

const compiled = read('Styles/theme.css');
const firstRule = compiled.indexOf('{');
let importFailures = 0;
for (const m of compiled.matchAll(/@import\b[^;]*;/g)) {
  if (firstRule !== -1 && m.index > firstRule) {
    fail(`theme.css: @import after the first style rule is silently dropped by browsers: ${m[0].slice(0, 80)}`);
    importFailures++;
  }
}
if (!importFailures) pass('every @import in compiled theme.css precedes the first style rule');

// --- 4. icon sets imported, outside Rock's Top region ---------------------------
// One @import per theme.json icon set; Rock's admin UI and our blocks need
// them. tools/build.mjs writes them just above the Top region, because Rock
// v19 strips that region from theme.css on disk. Fail loudly if they're
// missing, or back inside the region.

const ICON_SET_MARKER = { fontawesome: 'fontawesome-icon.css', tabler: 'tabler-icon.css' };
const topStart = compiled.indexOf('/* CSS Overrides Top Start */');
const topEnd = compiled.indexOf('/* CSS Overrides Top End */');
const topRegion = topStart !== -1 && topEnd > topStart ? compiled.slice(topStart, topEnd) : '';
const aboveTop = topStart !== -1 ? compiled.slice(0, topStart) : '';
let iconFailures = 0;
for (const set of themeJson.availableIconSets ?? []) {
  const marker = ICON_SET_MARKER[set];
  if (marker && !aboveTop.includes(marker)) {
    fail(`theme.css: icon set "${set}" (${marker}) not imported above the Top override region — build with \`npm run build\`, not a bare sass call`);
    iconFailures++;
  }
  if (marker && topRegion.includes(marker)) {
    fail(`theme.css: icon set "${set}" (${marker}) is inside the Top override region, which Rock v19 strips`);
    iconFailures++;
  }
}
if (!iconFailures) pass(`icon set import(s) above the Top region: ${(themeJson.availableIconSets ?? []).join(', ')}`);

// --- 5. Rock's HTML editor stylesheet ------------------------------------------
// Rock's admin "Edit HTML" dialog (Summernote) renders inside the public page
// and depends on Styles/summernote/summernote.min.css for its toolbar icons and
// editing area. Rock's own themes import it; without it the editor is broken.

if (/summernote(\.min)?\.css/.test(compiled.slice(0, compiled.indexOf('{') === -1 ? undefined : compiled.indexOf('{')))) {
  pass('Summernote (HTML editor) stylesheet imported before the first rule');
} else {
  fail('theme.css: Styles/summernote/summernote.min.css is not imported — Rock\'s HTML editor dialog will render without its toolbar icons or editing area');
}

console.log(failed ? `\n${failed} failure(s)` : '\nALL CHECKS PASSED');
process.exit(failed ? 1 : 0);
