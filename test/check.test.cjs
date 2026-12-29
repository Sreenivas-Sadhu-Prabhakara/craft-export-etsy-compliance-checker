"use strict";
/* Tests are grouped by the six ways this tool could mislead a seller (README, "How it could mislead you"). */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../assets/check.js");

const base = (over) => Object.assign({ origin: "IN", dest: "US", channel: "direct", mode: "courier", item: "ornament", materials: [{ kind: "metal", name: "" }], listing: "" }, over);
const run = (over) => C.assess(base(over));
const all = (r) => [].concat(r.hs.findings, r.claims, r.checklist, ...r.materials.map((m) => m.findings));
const texts = (r) => all(r).map((f) => f.text).join("\n");
const levels = (fs) => fs.map((f) => f.level);
const row = (r, i = 0) => r.materials[i];

/* ---- 1. A material the tool does not know must never read as allowed ---- */
test("unknown species gives 'not in this tool's data', never an all-clear", () => {
  const r = run({ materials: [{ kind: "wood", name: "teak" }] });
  assert.equal(row(r).match, null);
  assert.match(row(r).findings[0].text, /not in this tool's species data/);
  assert.match(row(r).findings[0].text, /does not mean it is unrestricted/);
  assert.equal(row(r).findings[0].level, "check");
  assert.equal(r.verdict.level, "docs"); // the checklist still asks for documents
});

test("a material that needs a species but has none is a check, not a pass", () => {
  for (const kind of ["wood", "shell", "feather", "bone", "leather"]) {
    const r = run({ materials: [{ kind, name: "" }] });
    assert.ok(row(r).findings.some((f) => f.level === "check" && /Name the/.test(f.text)), kind);
  }
});

test("the best verdict is 'no flag from this tool's data' and says it is not a clearance", () => {
  const r = run({ origin: "PH", dest: "EU", mode: "cargo", item: "ornament", materials: [{ kind: "metal" }] });
  assert.equal(r.verdict.level, "noflag");
  assert.equal(r.verdict.title, "No flag from this tool's data");
  assert.match(r.verdict.text, /This is not a clearance/);
  assert.match(row(r).findings[0].text, /That is not a clearance/);
  for (const f of all(r)) assert.doesNotMatch(f.text, /\b(compliant|you are cleared|is allowed|safe to ship)\b/i);
  // India always carries at least the IEC check, so it can never read as no-flag
  assert.notEqual(run({ materials: [{ kind: "metal" }] }).verdict.level, "noflag");
});

test("verdict wording never claims compliance, at any level", () => {
  const cases = [
    { materials: [{ kind: "ivory" }] },
    { materials: [{ kind: "wood", name: "sheesham", woodKg: "20" }] },
    { materials: [{ kind: "wood", name: "teak" }] },
    { origin: "PH", dest: "EU", mode: "cargo", materials: [{ kind: "bamboo" }] }
  ];
  for (const c of cases) {
    const v = run(c).verdict;
    assert.doesNotMatch(v.title + v.text, /compliant|certified|approved|all clear|safe/i);
  }
});

test("errors stop the check and say nothing is cleared", () => {
  const r = run({ materials: [] });
  assert.equal(r.verdict.level, "incomplete");
  assert.match(r.verdict.text, /nothing is cleared/);
  assert.equal(r.materials.length, 0);
});

test("unknown select values are refused, including a placeholder's label text (trap 12)", () => {
  assert.ok(run({ origin: "— choose —" }).errors.some((e) => /not a choice/.test(e)));
  assert.ok(run({ materials: [{ kind: "unobtainium" }] }).errors.some((e) => /not a material this tool knows/.test(e)));
  assert.ok(run({ item: "" }).errors.some((e) => /What the item is: choose one/.test(e)));
  assert.ok(run({ materials: [{ kind: "shell", name: "x", source: "maybe" }] }).errors.some((e) => /source/.test(e)));
});

/* ---- 2. One material typed several ways must match the same entry (trap 20) ---- */
test("sheesham / shisham / rose-wood / Dalbergia sissoo all match Dalbergia", () => {
  for (const n of ["Sheesham", "SHISHAM wood", "shisham.", "rose-wood", "Rose Wood box", "Dalbergia sissoo", "Indian rosewood", "dalbergia latifolia"]) {
    const m = C.findSpecies("wood", n);
    assert.ok(m, n);
    assert.equal(m.sp.id, "dalbergia", n);
  }
});

test("red sandalwood is red sanders, not sandalwood, and the look-alike is shown", () => {
  const m = C.findSpecies("wood", "Red Sandalwood");
  assert.equal(m.sp.id, "red-sanders");
  assert.ok(m.also.some((s) => s.id === "sandalwood"));
  assert.equal(C.findSpecies("wood", "sandal wood").sp.id, "sandalwood");
  assert.equal(C.findSpecies("wood", "redsanders").sp.id, "red-sanders");
});

test("plurals, accents and local names match", () => {
  assert.equal(C.findSpecies("shell", "Taklobo shells").sp.id, "giant-clam");
  assert.equal(C.findSpecies("shell", "Capiz").sp.id, "capiz");
  assert.equal(C.findSpecies("shell", "kapis").sp.id, "capiz");
  assert.equal(C.findSpecies("feather", "Peacock feathers").sp.id, "peafowl");
  assert.equal(C.findSpecies("coral", "Black corals").sp.id, "black-coral");
  assert.equal(C.findSpecies("bone", "Sāmbar antler").sp.id, "deer-antler");
});

test("matching is by whole word, so a name inside another word does not match", () => {
  assert.equal(C.findSpecies("wood", "cloud pattern pine"), null); // 'oud' inside 'cloud'
  assert.equal(C.findSpecies("feather", "morning dove"), null);
});

test("a species is only matched for the kinds it can be (shell names are not woods)", () => {
  assert.equal(C.findSpecies("wood", "nautilus"), null);
  assert.equal(C.findSpecies("imitation", "faux tortoiseshell").sp.id, "sea-turtle");
});

/* ---- 3. Boundaries, missing measurements and badly typed numbers ---- */
test("capiz: 80 mm meets the minimum, 79.9 mm is below it, blank asks for the size", () => {
  const ph = (size) => row(run({ origin: "PH", materials: [{ kind: "shell", name: "capiz", size }] })).findings[0];
  assert.equal(ph("80").level, "info");
  assert.equal(ph("79.9").level, "stop");
  assert.match(ph("79.9").text, /below the BFAR minimum of 80 mm/);
  assert.equal(ph("").level, "check");
});

test("mother-of-pearl uses the inside minimum when measured inside", () => {
  const f = (size, sizeBasis) => row(run({ origin: "PH", materials: [{ kind: "shell", name: "gold-lip", size, sizeBasis }] })).findings[0];
  assert.equal(f("140", "inside").level, "info");
  assert.equal(f("139.9", "inside").level, "stop");
  assert.equal(f("140", "outside").level, "stop"); // 140 outside is below 190 outside
  assert.equal(f("190", "outside").level, "info");
});

test("BFAR size limits are applied to Philippine shipments only", () => {
  const r = run({ origin: "IN", materials: [{ kind: "shell", name: "capiz", size: "40" }] });
  assert.ok(!row(r).findings.some((f) => /BFAR minimum/.test(f.text)));
});

test("commas are accepted only as thousands separators (trap 25)", () => {
  assert.equal(C.parseScaled("1,000", 1, "x").value, 10000);
  assert.equal(C.parseScaled("1,00,000", 0, "x").value, 100000);
  assert.equal(C.parseScaled("100,000", 0, "x").value, 100000);
  assert.ok(C.parseScaled("1,5", 1, "x").error);
  assert.ok(C.parseScaled("80,5", 1, "x").error);
  assert.ok(C.parseScaled("1,00,00", 0, "x").error);
  assert.match(C.parseScaled("80,5", 1, "Size").error, /'80,5'/);
  assert.ok(C.parseScaled("-3", 1, "x").error);
  assert.ok(C.parseScaled("8.25", 1, "x").error); // more decimals than the field holds
  assert.equal(C.parseScaled("", 1, "x").value, null);
  const r = run({ origin: "PH", materials: [{ kind: "shell", name: "capiz", size: "80,5" }] });
  assert.equal(r.verdict.level, "incomplete");
});

test("Dalbergia 10 kg is per shipment: rows are added, exactly, with no float drift", () => {
  const dal = (a, b) => run({ materials: [{ kind: "wood", name: "sheesham", woodKg: a }, { kind: "wood", name: "Indian rosewood", woodKg: b }] });
  const f = (r) => row(r).findings.find((x) => /Dalbergia/.test(x.text));
  assert.equal(f(dal("6.1", "3.9")).level, "info");      // 10.000 kg exactly: inside the limit (6.1 + 3.9 is 10.000000000000002 in floats)
  assert.equal(f(dal("6.1", "3.9")).kg, "10");
  assert.equal(f(dal("6", "4.001")).level, "docs");      // 10.001 kg
  assert.equal(f(dal("6", "")).level, "check");          // a missing weight is not zero
  assert.equal(f(run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "7" }] })).level, "info");
  assert.equal(f(run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "11" }] })).level, "docs");
});

test("a page left open does not supply 'today': with no date, the incentive line asks for one", () => {
  const r = run({ leoDate: "" });
  assert.match(texts(r), /enter the expected Let Export Order date/);
});

/* ---- 4. Old or proposed law shown as current ---- */
test("US: never 'under USD 800 is duty free'; proposed duty is labelled proposed", () => {
  const t = texts(run({}));
  assert.doesNotMatch(t, /under (USD )?800[^.]*duty[- ]free/i);
  assert.match(t, /no duty-free entry for small parcels at any value/);
  assert.match(t, /Proposed, not in force/);
  assert.match(t, /10% of value on most goods of India/);
});

test("US: the Section 301 India duty is not shown for Philippine goods", () => {
  const t = texts(run({ origin: "PH" }));
  assert.doesNotMatch(t, /goods of India/);
  assert.match(t, /goods of the Philippines are not in this tool's data/);
});

test("India courier: CSB-V at any value, no INR 10 lakh check", () => {
  const t = texts(run({ mode: "courier" }));
  assert.match(t, /CSB-V/);
  assert.match(t, /at any value/);
  assert.doesNotMatch(texts(run({ mode: "cargo" })), /CSB-V/);
});

test("RoDTEP: Let Export Order date decides; after 31 Dec 2026 validity is not confirmed", () => {
  const f = (d) => run({ leoDate: d }).checklist.find((x) => /RoDTEP/.test(x.text));
  assert.equal(f("2026-12-31").level, "info");
  assert.equal(f("2027-01-01").level, "check");
  assert.match(f("2027-01-01").text, /scheme validity not confirmed/);
  assert.ok(run({ leoDate: "31/12/2026" }).errors.length);
});

test("EUDR: leather, bamboo, cane and rattan are out of scope; wood ornaments are in", () => {
  const eu = (kind, name, item = "ornament", extra = {}) => run(Object.assign({ dest: "EU", item, materials: [{ kind, name }] }, extra)).checklist.filter((f) => /Deforestation/.test(f.text));
  assert.match(eu("bamboo", "rattan", "basket")[0].text, /not covered/);
  assert.match(eu("leather", "goat", "bag")[0].text, /not covered/);
  const w = eu("wood", "mango", "ornament", { euBuyer: "large" });
  assert.equal(w[0].level, "docs");
  assert.match(w[0].text, /4420/);
  assert.match(w[0].text, /2026-12-30/);
  assert.match(w[0].text, /supplier information pack \(not the statement itself\)/);
  assert.match(eu("wood", "mango", "ornament", { euBuyer: "small" })[0].text, /2027-06-30/);
  assert.match(eu("wood", "mango", "lamp")[0].text, /not settled/); // 9405 is not in this tool's EUDR list
  assert.equal(eu("wood", "mango", "ornament", { dest: "US" }).length, 0);
});

test("every finding names a source, and unsourced rules are counted as weak", () => {
  const r = run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "20" }], listing: "antique look" });
  for (const f of all(r)) {
    assert.ok(C.D.SOURCES[f.src], f.text);
    assert.equal(f.status, C.D.SOURCES[f.src].status);
  }
  assert.ok(r.weak > 0);
});

test("every species entry and rule cites a known source, and every CITES entry is the EU 2026/1383 annex", () => {
  for (const s of C.D.SPECIES) {
    assert.ok(C.D.SOURCES[s.src], s.id);
    if (s.appendix) assert.equal(s.src, "eu1383", s.id);
  }
  for (const k in C.D.RULES) assert.ok(C.D.SOURCES[C.D.RULES[k].src], k);
});

/* ---- 5. One HS code presented as the answer ---- */
test("HS: candidates only, with heading text; the seller's code is compared", () => {
  const r = run({ item: "ornament", materials: [{ kind: "wood", name: "mango" }] });
  assert.deepEqual(r.hs.candidates.map((c) => c.code), ["4420"]);
  assert.match(r.hs.candidates[0].text, /statuettes and other ornaments, of wood/);
  assert.match(r.hs.findings[0].text, /Candidate 4-digit/);
  const ok = run({ item: "ornament", hsCode: "4420.90.90", materials: [{ kind: "wood", name: "mango" }] });
  assert.ok(ok.hs.findings.some((f) => f.level === "info" && /among the candidates/.test(f.text)));
  const bad = run({ item: "ornament", hsCode: "9601 90", materials: [{ kind: "wood", name: "mango" }] });
  assert.ok(bad.hs.findings.some((f) => f.level === "check" && /9601 is not among/.test(f.text)));
  assert.ok(run({ hsCode: "44" }).errors.some((e) => /4 to 10 digits/.test(e)));
  assert.ok(run({ hsCode: "44a0" }).errors.length);
});

test("HS: no candidate in the data says so instead of guessing", () => {
  const r = run({ item: "lamp", materials: [{ kind: "imitation", name: "faux coral" }] });
  assert.equal(r.hs.candidates.length, 0);
  assert.match(r.hs.findings[0].text, /No candidate HS heading/);
  const m = run({ item: "tableware", materials: [{ kind: "metal" }] });
  assert.equal(m.hs.candidates.length, 0);
});

test("HS: mixed materials say which row was used", () => {
  const r = run({ item: "box", materials: [{ kind: "wood", name: "mango" }, { kind: "shell", name: "capiz" }] });
  assert.deepEqual(r.hs.candidates.map((c) => c.code), ["4420"]);
  assert.ok(r.hs.findings.some((f) => /first material row/.test(f.text)));
});

/* ---- 6. Listing claims that contradict the materials or the law ---- */
test("listing names ivory but materials do not: flagged, and on Etsy it is a stop", () => {
  const r = run({ channel: "etsy", listing: "Hand-carved ivory elephant figurine" });
  assert.ok(r.claims.some((f) => f.level === "check" && /names ivory/.test(f.text)));
  assert.ok(r.claims.some((f) => f.level === "stop"));
  assert.equal(r.verdict.level, "stop");
});

test("ivory as a colour or a faux material is a check, not a stop", () => {
  const r = run({ channel: "etsy", listing: "Ivory white silk scarf" });
  assert.ok(r.claims.some((f) => f.level === "check" && /next to 'white'/.test(f.text)));
  assert.ok(!r.claims.some((f) => f.level === "stop"));
  const f = run({ channel: "etsy", listing: "faux-ivory resin bangle" });
  assert.ok(f.claims.some((x) => /next to 'faux'/.test(x.text)));
});

test("medical claim on Etsy is a stop; on Amazon it is a check with no rule held", () => {
  assert.ok(run({ channel: "etsy", listing: "This copper bangle cures arthritis" }).claims.some((f) => f.level === "stop" && f.claim === "medical"));
  const a = run({ channel: "amazon", listing: "healing crystal" }).claims.find((f) => f.claim === "medical-other");
  assert.equal(a.level, "check");
  assert.match(a.text, /holds no rule/);
});

test("antique, duty-free and CITES-certified claims are flagged", () => {
  const r = run({ listing: "Antique brass lamp, CITES certified, ships duty free" });
  const ids = r.claims.map((f) => f.claim);
  assert.ok(ids.includes("antique"));
  assert.ok(ids.includes("cites-cert"));
  assert.ok(ids.includes("duty-free"));
  assert.ok(!run({ dest: "EU", listing: "duty free" }).claims.some((f) => f.claim === "duty-free"));
  assert.ok(run({ origin: "PH", listing: "antique" }).claims.some((f) => f.claim === "antique-ph"));
});

test("an imitation word counts only right next to the material word", () => {
  const r = run({ materials: [{ kind: "metal" }], listing: "Antique-style handcrafted coral pendant" });
  const m = r.claims.find((f) => f.claim === "material");
  assert.match(m.text, /names coral/); // 'style' is two words away: it does not make the coral faux
  assert.ok(run({ listing: "coral-coloured glass beads" }).claims.some((f) => /next to 'coloured'/.test(f.text)));
  assert.ok(run({ listing: "ivory-like resin" }).claims.some((f) => /next to 'like'/.test(f.text)));
});

test("a restricted material named in the listing and in the materials list is not double-flagged", () => {
  const r = run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "2" }], listing: "solid sheesham bowl" });
  const m = r.claims.find((f) => f.claim === "material");
  assert.equal(m.level, "info");
});

/* ---- Hard stops the law_check requires ---- */
test("Philippines: any coral, triton, helmet shell and wild giant clam are hard stops", () => {
  const ph = (m) => run({ origin: "PH", materials: [m] });
  assert.equal(ph({ kind: "coral", name: "" }).verdict.level, "stop");
  assert.match(texts(ph({ kind: "coral", name: "" })), /RA 8550 as amended by RA 10654/);
  assert.equal(ph({ kind: "shell", name: "Triton" }).verdict.level, "stop");
  assert.equal(ph({ kind: "shell", name: "horned helmet" }).verdict.level, "stop");
  assert.equal(ph({ kind: "shell", name: "giant clam", source: "unknown" }).verdict.level, "stop");
  assert.equal(ph({ kind: "shell", name: "giant clam", source: "wild" }).verdict.level, "stop");
  const cult = ph({ kind: "shell", name: "giant clam", source: "cultured" });
  assert.notEqual(cult.verdict.level, "stop");
  assert.ok(row(cult).findings.some((f) => f.level === "docs" && /Appendix II/.test(f.text)));
});

test("Philippines: a shell not in the BFAR data is 'ask BFAR', never allowed", () => {
  const r = run({ origin: "PH", materials: [{ kind: "shell", name: "cowrie" }] });
  assert.ok(row(r).findings.some((f) => /ask BFAR/.test(f.text)));
  assert.ok(texts(r).includes("not the same as 'allowed'"));
});

test("India: peacock feathers and chital/sambar antler are hard stops", () => {
  assert.equal(run({ materials: [{ kind: "feather", name: "peacock" }] }).verdict.level, "stop");
  assert.equal(run({ materials: [{ kind: "bone", name: "chital antler" }] }).verdict.level, "stop");
  // the same peacock feathers from the Philippines: CITES Appendix III, a certificate, not the Indian ban
  const ph = run({ origin: "PH", materials: [{ kind: "feather", name: "peacock" }] });
  assert.ok(!texts(ph).includes("peacock tail feathers"));
  assert.ok(row(ph).findings.some((f) => /Appendix III/.test(f.text)));
});

test("ivory, tortoiseshell and Appendix I species stop, even with no species named", () => {
  assert.equal(run({ materials: [{ kind: "ivory" }] }).verdict.level, "stop");
  assert.equal(run({ materials: [{ kind: "turtle" }] }).verdict.level, "stop");
  assert.equal(run({ materials: [{ kind: "wood", name: "Brazilian rosewood" }] }).verdict.level, "stop");
  assert.equal(run({ channel: "etsy", materials: [{ kind: "ivory", name: "mammoth" }] }).verdict.level, "stop");
});

test("red sanders carving from India: outside the CITES listing (#7) but needs a DGFT licence", () => {
  const r = run({ materials: [{ kind: "wood", name: "red sanders" }] });
  const f = row(r).findings;
  assert.ok(f.some((x) => x.level === "docs" && /DGFT export licence/.test(x.text)));
  assert.ok(f.some((x) => x.level === "info" && /Annotation #7/.test(x.text)));
  assert.ok(!f.some((x) => /EU import permit/.test(x.text)));
});

test("sandalwood handicraft from India is free; EU buyers see the Annex D note", () => {
  const r = run({ dest: "EU", materials: [{ kind: "wood", name: "chandan" }] });
  const f = row(r).findings;
  assert.ok(f.some((x) => x.level === "info" && /finished handicraft products of sandalwood are free/.test(x.text)));
  assert.ok(f.some((x) => /Annex D/.test(x.text)));
});

test("Appendix II to the EU adds the EU import permit", () => {
  const r = run({ dest: "EU", origin: "PH", mode: "cargo", materials: [{ kind: "shell", name: "nautilus" }] });
  assert.ok(row(r).findings.some((f) => /EU import permit/.test(f.text)));
});

test("domestic animal material is noted, not cleared; wild bone in India points at the WPA", () => {
  const camel = run({ materials: [{ kind: "bone", name: "camel bone" }] });
  assert.match(row(camel).findings[0].text, /domestic animal/);
  const wild = run({ materials: [{ kind: "bone", name: "wild boar tusk" }] });
  assert.ok(row(wild).findings.some((f) => f.level === "check"));
});

test("US plant and animal materials bring the Lacey Act and wildlife declaration lines", () => {
  const t = texts(run({ materials: [{ kind: "wood", name: "mango" }, { kind: "shell", name: "cowrie" }] }));
  assert.match(t, /Lacey Act/);
  assert.match(t, /Fish and Wildlife Service/);
  assert.doesNotMatch(texts(run({ materials: [{ kind: "metal" }] })), /Lacey Act/);
});

test("another destination says the tool holds no rules for it", () => {
  const r = run({ dest: "OTHER", destName: "Australia" });
  assert.match(texts(r), /no import rules for Australia/);
});

/* ---- Reviewer, 29 Dec 2026: each test below failed before its fix ---- */
test("EU: a rosewood item inside the 10 kg exemption needs no EU import permit and no CITES permit line", () => {
  const eu = (kg) => run({ dest: "EU", euBuyer: "large", item: "seat", materials: [{ kind: "wood", name: "sheesham", woodKg: kg }] });
  const r = eu("8.5");
  assert.ok(!all(r).some((f) => /EU import permit/.test(f.text)));
  assert.ok(!r.checklist.some((f) => /CITES export permit: apply/.test(f.text)));
  const over = eu("12");
  assert.ok(row(over).findings.some((f) => f.level === "docs" && /EU import permit/.test(f.text)));
  assert.ok(over.checklist.some((f) => f.level === "docs" && /CITES export permit: apply/.test(f.text)));
  assert.ok(row(eu("")).findings.some((f) => f.level === "check" && /EU import permit/.test(f.text))); // weight unknown: a check, not a permit demand
});

test("Dalbergia: the rule says species are not added together; differently named rows are still added, and the tool says why", () => {
  assert.match(C.D.RULES.ann15.text, /different Dalbergia species are not added together/);
  const r = run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "6.1" }, { kind: "wood", name: "sonokeling", woodKg: "4.2" }] });
  const f = row(r).findings.find((x) => /Dalbergia/.test(x.text));
  assert.equal(f.level, "docs");
  assert.equal(f.kg, "10.3");
  assert.match(f.text, /different names.*compare each species' own total with 10 kg/);
  const same = run({ materials: [{ kind: "wood", name: "Sheesham", woodKg: "6.1" }, { kind: "wood", name: "sheesham ", woodKg: "4.2" }] });
  assert.doesNotMatch(row(same).findings.find((x) => /Dalbergia/.test(x.text)).text, /different names/);
});

test("Dalbergia: 0 kg is a typing slip and asks for the weight, never an exemption (trap 22)", () => {
  const r = run({ materials: [{ kind: "wood", name: "sheesham", woodKg: "0" }] });
  const f = row(r).findings.find((x) => /Dalbergia/.test(x.text));
  assert.equal(f.level, "check");
  assert.match(f.text, /Enter the wood weight/);
});

test("EUDR: paper articles (ex 48) to the EU are a check, not silence", () => {
  const r = run({ origin: "PH", dest: "EU", euBuyer: "large", mode: "cargo", item: "ornament", materials: [{ kind: "paper", name: "papier mache" }] });
  const e = r.checklist.filter((f) => /Deforestation/.test(f.text));
  assert.equal(e.length, 1);
  assert.equal(e[0].level, "check");
  assert.match(e[0].text, /ex 48/);
  assert.match(e[0].text, /recovered \(waste and scrap\) paper/);
  assert.match(e[0].text, /2026-12-30/);
  assert.notEqual(r.verdict.level, "noflag");
});

test("EUDR: wooden seats (ex 9401) are covered, per Delegated Regulation 2026/2102", () => {
  const e = run({ dest: "EU", euBuyer: "large", item: "seat", materials: [{ kind: "wood", name: "mango" }] }).checklist.filter((f) => /Deforestation/.test(f.text));
  assert.equal(e[0].level, "docs");
  assert.match(e[0].text, /9401/);
});

test("HS: a silver ornament and a leather jewellery box get their real headings as candidates", () => {
  const silver = run({ item: "ornament", hsCode: "7114.11", materials: [{ kind: "metal", name: "sterling silver" }] });
  assert.deepEqual(silver.hs.candidates.map((c) => c.code), ["8306", "7114"]);
  assert.match(silver.hs.candidates[1].text, /silversmiths' wares/);
  assert.ok(silver.hs.findings.some((f) => f.level === "info" && /7114 is among the candidates/.test(f.text)));
  const box = run({ item: "box", hsCode: "4202.92", materials: [{ kind: "leather", name: "goat" }] });
  assert.ok(box.hs.candidates.some((c) => c.code === "4202"));
  assert.ok(!box.hs.findings.some((f) => f.level === "check" && /4202 is not among/.test(f.text)));
});

test("listing: 'vegetable ivory' (tagua) is a check, not an Etsy stop", () => {
  const r = run({ origin: "PH", channel: "etsy", mode: "post", item: "jewellery", materials: [{ kind: "veg", name: "tagua nut" }], listing: "Tagua nut earrings, hand-carved vegetable ivory" });
  assert.ok(!r.claims.some((f) => f.level === "stop"));
  assert.ok(r.claims.some((f) => f.level === "check" && /next to 'vegetable'/.test(f.text)));
});

test("capiz measured inside is reported as measured inside, against the outside-only minimum", () => {
  const f = (size) => row(run({ origin: "PH", materials: [{ kind: "shell", name: "capiz", size, sizeBasis: "inside" }] })).findings.find((x) => /Capiz/.test(x.text));
  assert.match(f("85").text, /85 mm \(measured inside; BFAR gives only an outside minimum\) meets/);
  assert.equal(f("79.9").level, "stop");
});

test("an incomplete form points at the problems below the verdict", () => {
  assert.match(run({ materials: [] }).verdict.text, /listed below/);
});
