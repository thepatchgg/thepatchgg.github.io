const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const read = name => JSON.parse(fs.readFileSync(path.join(root, "data", name), "utf8"));
const html = fs.readFileSync(path.join(root, "pet-value-calculator.html"), "utf8");
const start = html.indexOf("function overridePetToCatalogPet(");
const end = html.indexOf("function renderSlots(", start);
assert(start >= 0 && end > start, "Calculator catalog functions must be present");
const context = {
  normalizeRarity: value => value,
  slugImage: slug => "/assets/pets/" + slug + ".png"
};
vm.runInNewContext(html.slice(start, end), context);
const benchmark = read("adopt-me-values.json");
benchmark.petIndex = Object.fromEntries(benchmark.pets.map(pet => [pet.slug, pet]));
const legacy = read("adopt-me-calculator-values.json");
const overrides = read("adopt-me-calculator-overrides.json");
const launch = read("adopt-me-new-pet-overrides.json");
const pages = read("adopt-me-pet-pages.json");
const catalog = read("adopt-me-pet-catalog.json");
const merged = context.mergeCatalog(benchmark, legacy, overrides, launch, pages);
const bySlug = new Map(merged.map(pet => [pet.slug, pet]));
assert.equal(merged.length, bySlug.size, "No duplicate picker pets");
for (const pet of overrides.pets) {
  if (pet.resolution === "nonTradable") { assert(!bySlug.has(pet.slug)); continue; }
  assert(bySlug.has(pet.slug), "Published override must reach picker: " + pet.slug);
  const selected = bySlug.get(pet.slug);
  assert.deepEqual(selected.matrix, pet.values, "Picker must use audited matrix: " + pet.slug);
  const page = pages.pets.find(row => row.slug === pet.slug);
  assert(page, "Published override must have pet-page data: " + pet.slug);
  assert.equal(page.values.default, pet.values.default.flyRide, "Page FR lane must match calculator: " + pet.slug);
}
// A stale launch projection cannot shadow a refreshed tracker matrix.
const example = overrides.pets.find(pet => !benchmark.petIndex[pet.slug]);
const staleLaunch = { pets: [{ ...example, values: { default: { noPotion: 999999 } } }] };
const staleMerged = context.mergeCatalog(benchmark, legacy, overrides, staleLaunch, pages);
assert.deepEqual(staleMerged.find(pet => pet.slug === example.slug).matrix, example.values);

vm.runInNewContext(html.slice(html.indexOf("function resolveBenchmarkValue"),html.indexOf("function loadLegacyCatalog")), context);
const tradable = catalog.entries.filter(p => p.tradable !== false);
const launches = tradable.filter(item => item.marketStatus === "official-pending");
const audit = fs.readFileSync(path.join(root,"data/adopt-me-calculator-audit-report.md"),"utf8");
const waiting = audit.match(/^- Additional releases awaiting first market listing: (.+)$/m)?.[1].trim().split(", ") || [];
assert.deepEqual(launches.map(item => item.name).sort(), waiting.sort(), "Reconcile the release queue with the fresh audit");
assert.equal(bySlug.size, tradable.length);
for (const item of tradable) {
  const pet = bySlug.get(item.slug);
  assert(pet, item.slug);
  const page = pages.pets.find(p => p.slug === item.slug);
  assert.equal(page.image, item.image);
  assert(fs.existsSync(path.join(root, item.image.slice(1))),item.image);
  assert(fs.readFileSync(path.join(root,page.pageUrl.slice(1)),"utf8").includes(item.image),item.slug);
  if (item.marketStatus === "official-pending") {
    // A documented launch must never replace a priced pet or insert zeroes in a trade.
    assert.match(item.officialSource, /^https:\/\/www\.playadopt\.me\/news\/[a-z0-9-]+$/);
    assert(fs.readFileSync(path.join(root,page.pageUrl.slice(1)),"utf8").includes(item.officialSource));
    assert(![legacy, benchmark, launch, overrides].some(layer => layer.pets.some(p => p.slug === item.slug)));
    assert.equal(pet.source, "official-pending");
    assert.equal(page.source, "official-pending");
    assert.equal(page.values, null);
    assert.equal(pet.values, null);
    assert(!pet.matrix);
    continue;
  }
  for(const stage of ["default","neon","mega"]) for(const potion of ["noPotion","fly","ride","flyRide"]) {
    if (["dylan","pistachio","river"].includes(item.slug) && (stage !== "default" || potion !== "noPotion")) continue;
    const actual = context.resolveValue({pet,stage:{key:stage},potion:{key:potion}});
    assert(Number.isFinite(actual) && actual > 0,item.slug+" "+stage+" "+potion);
    const expected = pet.matrix ? pet.matrix[stage][potion] : Object.values(pet.values)[["default","neon","mega"].indexOf(stage)*4+["flyRide","fly","ride","noPotion"].indexOf(potion)];
    assert.equal(actual,expected,item.slug+" "+stage+" "+potion);
  }
}
assert.equal(overrides.remainingUnmatchedCount, 0);
assert.equal(overrides.pets.length, overrides.trackerMatchedCount + overrides.manualResolvedCount);
console.log((tradable.length-launches.length)+" priced pets, "+launches.length+" unpriced launches, all supported variants and page images verified.");
