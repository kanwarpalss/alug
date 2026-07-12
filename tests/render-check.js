// dev-only regression check for renderer v2 (SPEC §11.9 Phase 1).
// Run: node tests/render-check.js — exits non-zero on any failure.
// Validates: (1) every watch × every fitting/curated strap × 3 modes renders
// without NaN/undefined, (2) every curation strap id resolves, (3) brand census
// matches data (14 brands / 21 watches), (4) the NaN detector itself detects
// a corrupted SVG (failure-injection — a green that can't lie, TEST-12).
const fs = require("fs");
const path = require("path");

const stub = {
  location: { search: "" },
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    addEventListener() {}, getElementById: () => null,
    querySelectorAll: () => [], body: { dataset: {}, classList: { add() {}, remove() {} } }
  }
};
Object.assign(global, stub);

const code =
  fs.readFileSync(path.join(__dirname, "../js/data.js"), "utf8") + "\n" +
  fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8") + "\n" +
  "; ({ WATCHES, STRAPS, BRANDS, watchSVG, strapFitsWatch })";
const site = eval(code);

let fails = 0;
const fail = msg => { fails++; console.error("FAIL:", msg); };

// (1) render sweep
const BADRE = /NaN|undefined/;
let renders = 0;
for (const w of site.WATCHES) {
  const curIds = (w.curation || []).map(c => c.strap);
  for (const s of site.STRAPS) {
    if (!site.strapFitsWatch(s, w) && !curIds.includes(s.id)) continue;
    for (const mode of [undefined, true, "hero"]) {
      const svg = site.watchSVG(w, s, mode);
      renders++;
      if (BADRE.test(svg)) fail(`bad SVG ${w.id} × ${s.id} (${mode || "card"})`);
    }
  }
  const solo = site.watchSVG(w, null, "hero");
  renders++;
  if (BADRE.test(solo)) fail(`bad SVG ${w.id} × no-strap (hero)`);
}

// (2) curation integrity
for (const w of site.WATCHES)
  for (const cu of w.curation || [])
    if (!site.STRAPS.find(s => s.id === cu.strap)) fail(`curation id '${cu.strap}' on ${w.id} does not resolve`);

// (3) brand census — BRANDS map must exactly cover the catalog
const brands = [...new Set(site.WATCHES.map(w => w.brand))];
if (site.WATCHES.length !== 21) fail(`expected 21 watches, got ${site.WATCHES.length}`);
if (brands.length !== 14) fail(`expected 14 brands, got ${brands.length}: ${brands.join(", ")}`);
for (const b of brands) if (!site.BRANDS[b]) fail(`brand '${b}' missing from BRANDS map`);
for (const b of Object.keys(site.BRANDS)) if (!brands.includes(b)) fail(`BRANDS entry '${b}' has no watches`);

// (4) failure injection: the detector must flag a corrupted SVG
const corrupted = site.watchSVG(site.WATCHES[0], site.STRAPS[0], "hero").replace(/cx="\d+/, 'cx="NaN');
if (!BADRE.test(corrupted)) fail("NaN detector did not flag an injected NaN — the check is a lying green");

console.log(`${renders} renders checked, ${brands.length} brands, ${site.WATCHES.length} watches — ${fails ? fails + " FAILURES" : "ALL CLEAN"}`);
process.exitCode = fails ? 1 : 0;
