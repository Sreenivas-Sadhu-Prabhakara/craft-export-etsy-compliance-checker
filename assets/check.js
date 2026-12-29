/* Craft export & marketplace compliance checker — pure logic. No DOM, no network.
   Loaded as a browser global (window.CRAFT) and as a CommonJS module for node --test.
   Every finding carries the source it came from; nothing here is a rule of its own.
   It never returns "compliant": the best answer is "no flag from this tool's data". */
(function (root) {
  "use strict";
  var D = (typeof module === "object" && module.exports) ? require("./rules.js") : root.CRAFT_RULES;

  var LEVELS = ["stop", "docs", "check", "info"];
  var rank = function (l) { var i = LEVELS.indexOf(l); return i < 0 ? 9 : i; };

  /* ---------- text matching: case, accents, spaces, punctuation and plural "s" do not matter ---------- */
  function tokens(s) {
    var t = String(s == null ? "" : s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, " ").trim();
    if (!t) return [];
    return t.split(" ").map(function (w) { return (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) ? w.slice(0, -1) : w; });
  }
  /* Index of the first run of name tokens that spells the phrase ("rose wood" = "rosewood"), or -1. */
  function findPhrase(nameToks, phrase) {
    var want = tokens(phrase).join("");
    if (!want) return -1;
    for (var i = 0; i < nameToks.length; i++) {
      var acc = "";
      for (var j = i; j < nameToks.length; j++) {
        acc += nameToks[j];
        if (acc === want) return i;
        if (acc.length >= want.length) break;
      }
    }
    return -1;
  }
  /* The species a typed name most likely means. Longest alias wins, so "red sandalwood" is red sanders,
     not sandalwood; the others that also matched are returned so the user can see the look-alikes. */
  function findSpecies(kind, name) {
    var toks = tokens(name), hits = [];
    if (!toks.length) return null;
    D.SPECIES.forEach(function (sp) {
      if (kind !== "imitation" && sp.scope.indexOf(kind) < 0) return;
      var best = null;
      sp.aliases.forEach(function (a) {
        if (findPhrase(toks, a) >= 0 && (!best || tokens(a).join("").length > tokens(best).join("").length)) best = a;
      });
      if (best) hits.push({ sp: sp, via: best, len: tokens(best).join("").length });
    });
    if (!hits.length) return null;
    hits.sort(function (a, b) { return b.len - a.len; });
    return { sp: hits[0].sp, via: hits[0].via, also: hits.slice(1).map(function (h) { return h.sp; }) };
  }
  function isDomestic(name) {
    var toks = tokens(name);
    return D.DOMESTIC.some(function (a) { return findPhrase(toks, a) >= 0; });
  }

  /* ---------- numbers: exact decimals as scaled integers; commas only as real thousands separators ---------- */
  function parseScaled(raw, places, what) {
    var s = String(raw == null ? "" : raw).trim().replace(/\s+/g, "");
    if (!s) return { value: null };
    var bad = { error: what + ": '" + raw + "' is not a number this tool can read. Use a dot for decimals (80.5) and commas only between thousands (1,000 or 1,00,000)." };
    var intl = /^\d{1,3}(,\d{3})+(\.\d+)?$/, indian = /^\d{1,2}(,\d{2})*,\d{3}(\.\d+)?$/;
    if (s.indexOf(",") >= 0) { if (!intl.test(s) && !indian.test(s)) return bad; s = s.replace(/,/g, ""); }
    if (!/^\d+(\.\d+)?$/.test(s)) return bad;
    var parts = s.split("."), frac = parts[1] || "";
    if (frac.length > places) return { error: what + ": '" + raw + "' has more than " + places + " decimal place" + (places === 1 ? "" : "s") + "." };
    while (frac.length < places) frac += "0";
    var v = parseInt(parts[0], 10) * Math.pow(10, places) + (places ? parseInt(frac, 10) : 0);
    if (!isFinite(v) || v > 1e12) return bad;
    return { value: v };
  }
  function parseHs(raw) {
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return { value: null };
    var d = s.replace(/[\s.]/g, "");
    if (!/^\d{4,10}$/.test(d)) return { error: "HS code: type 4 to 10 digits (dots and spaces allowed). You typed '" + raw + "'." };
    return { value: d };
  }
  function isoDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) && !isNaN(Date.parse(s)); }

  /* ---------- findings ---------- */
  function F(level, text, src, extra) {
    var s = D.SOURCES[src] || D.SOURCES.none;
    var f = { level: level, text: text, src: src, status: s.status };
    if (extra) for (var k in extra) f[k] = extra[k];
    return f;
  }
  var RULE = function (id) { return D.RULES[id]; };
  var R = function (level, id, pre) { var r = RULE(id); return F(level, (pre ? pre + " " : "") + r.text, r.src); };

  var kindOf = function (id) { for (var i = 0; i < D.KINDS.length; i++) if (D.KINDS[i].id === id) return D.KINDS[i]; return null; };
  var shortKind = function (id) { return kindOf(id).label.replace(/ \(.*\)$/, "").toLowerCase(); };
  var itemOf = function (id) { for (var i = 0; i < D.ITEMS.length; i++) if (D.ITEMS[i].id === id) return D.ITEMS[i]; return null; };

  function citesFindings(sp, ctx, row) {
    var out = [];
    if (sp.appendix === "I") out.push(R("stop", "citesI", sp.taxon + " is in Appendix I."));
    else if (sp.appendix === "II") {
      if (sp.annotation === "#7") out.push(R("info", "ann7", sp.taxon + " is in Appendix II."));
      else if (sp.annotation === "#15") out.push(ctx.dalbergiaFinding);
      else if (sp.annotation === "#14") out.push(R("docs", "citesII", sp.taxon + " is in Appendix II.")), out.push(R("info", "ann14"));
      else out.push(R("docs", "citesII", sp.taxon + " is in Appendix II."));
      // Annotation #15 covers the EU Annex B listing too: no import permit when the 10 kg exemption applies.
      if (ctx.dest === "EU" && sp.annotation === "#15") { if (ctx.dalbergiaFinding.level !== "info") out.push(R(ctx.dalbergiaFinding.level, "euImport")); }
      else if (ctx.dest === "EU" && sp.annotation !== "#7") out.push(R("docs", "euImport"));
    } else if (sp.appendix === "III") {
      out.push(R("docs", "citesIII", sp.taxon + " is in Appendix III."));
    } else if (sp.appendix === "D") {
      out.push(F("info", sp.taxon + " is not in the CITES appendices.", "eu1383"));
      if (ctx.dest === "EU") out.push(R("info", "euAnnexD"));
    }
    if (ctx.channel === "etsy" && (sp.appendix === "I" || sp.id === "mammoth" || row.kind === "ivory")) out.push(R("stop", "etsyBan"));
    return out;
  }

  function assessRow(row, ctx) {
    var k = kindOf(row.kind), out = [], name = String(row.name || "").trim();
    var m = findSpecies(row.kind, name);
    // A real-ivory or real-tortoiseshell row with no recognised name is still ivory or tortoiseshell.
    if (!m && row.kind === "ivory") m = { sp: spById("elephant"), via: "(ivory, species not given)", also: [] };
    if (!m && row.kind === "turtle") m = { sp: spById("sea-turtle"), via: "(tortoiseshell, species not given)", also: [] };
    var res = { kind: row.kind, kindLabel: k.label, name: name, match: m ? { id: m.sp.id, taxon: m.sp.taxon, common: m.sp.common, appendix: m.sp.appendix, via: m.via, src: m.sp.src } : null, also: m ? m.also.map(function (s) { return s.taxon; }) : [], findings: out };

    if (row.kind === "imitation") {
      out.push(F("check", m ? "Imitation of " + m.sp.common + ": carry a maker's declaration of what it is really made of. Customs and marketplaces can detain or remove look-alikes, and the listing must say 'faux' or 'imitation' and name the real material." :
        "Imitation material: say what it imitates (e.g. 'faux ivory, resin') so the tool can check the listing, and carry a maker's declaration of the real material.", "none"));
      return res;
    }
    if (k.needsName && !name) {
      out.push(F("check", "Name the " + (row.kind === "wood" ? "wood species" : row.kind === "shell" ? "shell species" : "animal or bird") + ". Without it this tool cannot check the CITES or national lists, and an unnamed material is not a cleared one.", "none"));
    }
    if (row.kind === "coral") {
      if (ctx.origin === "PH") out.push(R("stop", "phCoral"));
      if (m) out = out.concat(citesFindings(m.sp, ctx, row));
      else out.push(F("check", "This coral is not identified in this tool's data. Stony, black, blue, organ-pipe, fire and lace corals are all in CITES Appendix II — check the current CITES list for yours.", "eu1383"));
      out.push(R("info", "coralNote"));
      if (ctx.origin === "IN") out.push(R("check", "inWildlife", "If this coral species is in the Wild Life (Protection) Act schedules, export is prohibited. This tool does not hold those schedules."));
      res.findings = out; return res;
    }
    if (m) {
      var sp = m.sp;
      if (ctx.origin === "PH") {
        if (sp.id === "triton" || sp.id === "helmet") out.push(R("stop", "phTriton"));
        if (sp.id === "giant-clam" && row.source !== "cultured") out.push(R("stop", "phClam", row.source === "wild" ? "" : "Source not stated, so treated as wild."));
        if (sp.minSize) out.push(sizeFinding(sp, row));
      }
      if (ctx.origin === "IN") {
        if (sp.id === "peafowl") out.push(R("stop", "inPeacock"));
        if (sp.id === "deer-antler") out.push(R("stop", "inAntler"));
        if (sp.id === "sandalwood") out.push(R(ctx.item === "other" ? "check" : "info", "inSandal", ctx.item === "other" ? "Check that this is a finished handicraft." : ""));
        if (sp.id === "red-sanders") out.push(R("docs", "inRedSanders"));
        if (k.animal && ["peafowl", "deer-antler"].indexOf(sp.id) < 0) out.push(R("check", "inWildlife", "If " + sp.common + " is in the Wild Life (Protection) Act schedules, export is prohibited. This tool does not hold those schedules."));
      }
      out = out.concat(citesFindings(sp, ctx, row));
    } else if (name && k.animal && isDomestic(name)) {
      out.push(F("info", "'" + name + "' reads as a domestic animal. No wildlife listing for it is in this tool's data.", "none"));
    } else if (name && k.needsName) {
      out.push(F("check", "'" + name + "' is not in this tool's species data. That does not mean it is unrestricted: check the current CITES list (checklist.cites.org)" +
        (ctx.origin === "IN" ? " and India's export policy (DGFT Schedule 2" + (k.animal ? ", Wild Life (Protection) Act schedules" : "") + ")." : ".") , "eu1383"));
      if (ctx.origin === "PH" && row.kind === "shell") out.push(R("check", "phAsk"));
    } else if (!k.needsName) {
      out.push(F("info", "No restricted-material entry for " + shortKind(row.kind) + " in this tool's data. That is not a clearance.", "none"));
    }
    if (row.kind === "shell" && !m && ctx.origin === "IN") out.push(R("check", "inWildlife"));
    res.findings = out; return res;
  }
  function spById(id) { for (var i = 0; i < D.SPECIES.length; i++) if (D.SPECIES[i].id === id) return D.SPECIES[i]; return null; }

  function sizeFinding(sp, row) {
    var basis = row.sizeBasis === "inside" && sp.minSize.inside ? "inside" : "outside";
    var min = sp.minSize[basis];
    // Only an outside minimum exists: an inside size is never larger than the outside one, so it is compared as is.
    var took = row.sizeBasis === "inside" && basis === "outside" ? "measured inside; BFAR gives only an outside minimum" : basis;
    if (row.sizeTenths == null) return F("check", sp.common + ": BFAR minimum " + sp.minSize.label + ". Enter the size of the smallest shell used.", "bfarSummary");
    if (row.sizeTenths < min * 10) return F("stop", sp.common + ": smallest shell " + fmtTenths(row.sizeTenths) + " mm (" + took + ") is below the BFAR minimum of " + min + " mm " + basis + ". " + RULE("phMinSize").text, "bfarSummary");
    return F("info", sp.common + ": " + fmtTenths(row.sizeTenths) + " mm (" + took + ") meets the BFAR minimum of " + min + " mm " + basis + ".", "bfarSummary");
  }
  function fmtTenths(t) { return (t % 10 === 0) ? String(t / 10) : (Math.floor(t / 10) + "." + (t % 10)); }
  function fmtGrams(g) { var kg = Math.floor(g / 1000), r = g % 1000; return r ? kg + "." + String(r).padStart(3, "0").replace(/0+$/, "") : String(kg); }

  /* Annotation #15: up to 10 kg of the listed wood per SHIPMENT, so the rows are added together. */
  function dalbergia(rows) {
    var dal = rows.filter(function (r) { var m = findSpecies("wood", r.name); return r.kind === "wood" && m && m.sp.id === "dalbergia"; });
    if (!dal.length) return null;
    if (dal.some(function (r) { return !r.woodGrams; })) // blank or 0: a rosewood row with no wood is a typing slip, not an exemption
      return F("check", "Dalbergia (rosewood / sheesham) is in Appendix II. " + RULE("ann15").text + " Enter the wood weight on every rosewood row to see whether the exemption can apply.", "eu1383");
    var g = dal.reduce(function (s, r) { return s + r.woodGrams; }, 0);
    var names = dal.map(function (r) { return tokens(r.name).join(""); }).filter(function (n, i, a) { return a.indexOf(n) === i; });
    var mixed = names.length > 1 ? " Your rows use different names. Weights of different Dalbergia species are not added together, but a trade name does not reliably say the species, so this tool adds every rosewood row. If the rows are botanically different species, compare each species' own total with 10 kg." : "";
    if (g <= 10000) return F("info", "Dalbergia (rosewood / sheesham): " + fmtGrams(g) + " kg of the wood in this shipment, within the 10 kg limit. " + RULE("ann15").text + " Keep the weighing record with the shipment; the exemption is for finished products only.", "eu1383", { kg: fmtGrams(g) });
    return F("docs", "Dalbergia (rosewood / sheesham): " + fmtGrams(g) + " kg of the wood in this shipment, over the 10 kg limit of annotation #15. " + RULE("citesII").text + mixed, "eu1383", { kg: fmtGrams(g) });
  }

  function hsCheck(input, rows) {
    var main = rows[0], res = { candidates: [], findings: [], userCode: null };
    if (!main) return res;
    var codes = (D.MAP["*"][input.item]) || ((D.MAP[main.kind] || {})[input.item]) || [];
    if (main.kind === "imitation") codes = [];
    res.candidates = codes.map(function (c) { return { code: c, text: D.HEADINGS[c] }; });
    if (!codes.length) res.findings.push(F("check", "No candidate HS heading in this tool's data for " + shortKind(main.kind) + " + " + itemOf(input.item).label.toLowerCase() + ". Ask a customs broker; do not guess a code.", "hts"));
    else res.findings.push(F("info", "Candidate 4-digit HS heading" + (codes.length > 1 ? "s" : "") + " only. The full national code (ITC(HS) in India, AHTN in the Philippines) and the destination's tariff line are not in this tool — confirm them with a broker before filing.", "hts"));
    if (rows.length > 1) res.findings.push(F("info", "Several materials: the heading usually follows the material that gives the item its essential character. This tool used the first material row (" + shortKind(main.kind) + ").", "none"));
    if (input.hsCodeDigits) {
      res.userCode = input.hsCodeDigits;
      var h = input.hsCodeDigits.slice(0, 4);
      if (codes.indexOf(h) >= 0) res.findings.push(F("info", "Your code's heading " + h + " is among the candidates. The rest of the digits were not checked.", "hts"));
      else res.findings.push(F("check", "Your code's heading " + h + " is not among this tool's candidates (" + (codes.join(", ") || "none") + ") for this material and item. Check it before you file: a wrong code can mean the wrong duty or a seizure.", "hts"));
    }
    return res;
  }

  function eudr(input, rows, hs) {
    var main = rows[0], out = [];
    if (input.dest !== "EU" || !main) return out;
    if (D.EUDR_OUT_KINDS[main.kind]) return [F("info", "EU Deforestation Regulation: not covered — " + D.EUDR_OUT_KINDS[main.kind] + ". No supplier pack is needed for this item.", "eudrAnnex")];
    if (main.kind !== "wood" && main.kind !== "paper") return out;
    var big = D.DATES.eudrLarge.value, small = D.DATES.eudrSmall.value, start;
    var when = input.euBuyer === "large" ? (start = big, "from " + big + " (your EU buyer is a large or medium business)") :
      input.euBuyer === "small" ? (start = small, "from " + small + " if your EU buyer is a micro or small business, or from " + big + " if the product was already under the EU Timber Regulation — ask your buyer") :
      (start = big, "from " + big + " for large and medium EU buyers, " + small + " for most micro and small ones — set the buyer's size above");
    if (main.kind === "paper") return [F("check", "EU Deforestation Regulation: " + D.EUDR_PAPER + ". This tool cannot tell what your paper is made of. If it is made from wood pulp it is covered " + when + ", and your EU buyer will ask you for a supplier information pack. Ask your paper supplier and your buyer.", "eudrAnnex")];
    var codes = hs.candidates.map(function (c) { return c.code; });
    var inScope = codes.filter(function (c) { return D.EUDR[c] === "in"; });
    if (!inScope.length) return [F("check", "EU Deforestation Regulation: whether wood goods under heading " + (codes.join(" / ") || "(none)") + " are covered is not settled in this tool's data. Ask your EU buyer.", "eudrAnnex")];
    out.push(F("docs", "EU Deforestation Regulation covers wood goods under heading " + inScope.join(" / ") + ", " + when + ". Your EU buyer files the due diligence statement; you supply the facts. Prepare a supplier information pack (not the statement itself): species, quantity, country of production, location of the plots where the wood was grown, production dates, and your name and address.", "eudrAnnex"));
    if (input.leoDate && input.leoDate < start) out.push(F("info", "Your ship date " + input.leoDate + " is before " + start + "; your buyer may still ask for the pack.", "eudrDates"));
    out.push(F("info", "India and the Philippines are both on the EU's low-risk country list, which allows simplified checks; the information must still be collected.", "eudrRisk"));
    return out;
  }

  function checklist(input, rows, mats, hs) {
    var out = [], anyCites = mats.some(function (m) { return m.findings.some(function (f) { return f.level === "docs" && /CITES|Appendix/.test(f.text); }); });
    var plant = rows.some(function (r) { return kindOf(r.kind).plant; }), animal = rows.some(function (r) { return kindOf(r.kind).animal; });
    if (input.origin === "IN") {
      if (input.mode === "courier") out.push(F("docs", "Courier export: file a CSB-V for a commercial or e-commerce sale, at any value — the INR 10 lakh cap per consignment was removed from 1 April 2026. CSB-IV is for documents, gifts and samples.", "csbv"));
      out.push(F("check", "Importer-Exporter Code (IEC) from DGFT for commercial exports — check current rules.", "none"));
      var end = D.DATES.rodtepEnd.value;
      if (!input.leoDate) out.push(F("info", "Export incentives (RoDTEP / RoSCTL): enter the expected Let Export Order date to see it against the scheme end date of " + end + ".", "rodtep"));
      else if (input.leoDate <= end) out.push(F("info", "Export incentives (RoDTEP / RoSCTL): Let Export Order date " + input.leoDate + " is on or before " + end + ", within the extended schemes. The Let Export Order date, not the shipping date, decides.", "rodtep"));
      else out.push(F("check", "Export incentives (RoDTEP / RoSCTL): scheme validity not confirmed for a Let Export Order date of " + input.leoDate + " (after " + end + "). Do not count on an incentive until a new notification is out.", "rodtep"));
      if (anyCites) out.push(F("docs", "CITES export permit: apply to India's CITES Management Authority (Ministry of Environment, Forest and Climate Change) before shipping — check current rules.", "none"));
    }
    if (input.origin === "PH") {
      if (rows.some(function (r) { return r.kind === "shell" || r.kind === "coral" || r.kind === "turtle"; })) out.push(F("docs", "BFAR export commodity clearance for aquatic products, now filed online (launched 4 December 2026).", "bfarEccas"));
      if (anyCites) out.push(F("docs", "CITES export permit from the Philippine CITES Management Authority for the species (BFAR for aquatic species, DENR for land species) — check current rules.", "none"));
    }
    if (input.dest === "US") {
      out.push(F("docs", "US duty: no duty-free entry for small parcels at any value since 29 August 2025 (the USD 800 de minimis is suspended). Say in the listing and on the invoice who pays the duty. Only genuine gifts up to USD 100 are exempt, and a sale is not a gift.", "usDeMinimis"));
      if (input.origin === "IN") {
        out.push(F("info", "Extra Section 301 duty of 10% of value on most goods of India since 24 July 2026, on top of the normal tariff; an exemption list applies.", "us301"));
        out.push(F(input.leoDate && input.leoDate >= D.DATES.us301Hearing.value ? "check" : "info", "Proposed, not in force: a further Section 301 duty of up to 25% on Indian goods (17% if a trade deal is signed); hearing " + D.DATES.us301Hearing.value + "." + (input.leoDate && input.leoDate >= D.DATES.us301Hearing.value ? " It may be decided by your ship date — check." : ""), "us301Proposed"));
      } else if (input.origin === "PH") out.push(F("check", "US duty rates for goods of the Philippines are not in this tool's data — check the tariff line.", "none"));
      out.push(F("info", "US law repeals the de minimis exemption itself from " + D.DATES.usDeMinimisRepeal.value + ".", "usDeMinimis"));
      if (plant) out.push(F("docs", "Lacey Act: the US importer may have to file a plant product declaration for this tariff line (APHIS Phase VII covers furniture, housewares and more; the APHIS Product Lookup says which lines). Give them the genus and species and the country of harvest of every plant material. The 'G' disclaimer applies only where plant material is at most 5% of the unit's weight and at most 2.9 kg per entry line.", "lacey"));
      if (animal) out.push(F("check", "US: imported wildlife products (shell, coral, bone, horn, feathers, exotic leather) generally need a US Fish and Wildlife Service declaration at entry — check current rules with your importer.", "none"));
    }
    if (input.dest === "EU") out = out.concat(eudr(input, rows, hs));
    if (input.dest === "OTHER") out.push(F("check", "This tool holds no import rules for " + (String(input.destName || "").trim() || "that destination") + ". Check them before shipping; CITES permits are needed in every CITES party.", "none"));
    if (input.channel === "amazon") out.push(F("check", "Amazon's restricted-products rules are not in this tool's data — check them for this material.", "none"));
    if (input.channel === "etsy") out.push(F("info", "Etsy's rules here were read through search results, not etsy.com itself, and may be out of date.", "etsy"));
    return out;
  }

  function claims(input, rows, mats) {
    var toks = tokens(input.listing), out = [];
    if (!toks.length) return out;
    D.CLAIMS.forEach(function (c) {
      if (c.channels && c.channels.indexOf(input.channel) < 0) return;
      if (c.origins && c.origins.indexOf(input.origin) < 0) return;
      if (c.dests && c.dests.indexOf(input.dest) < 0) return;
      var hit = c.words.filter(function (w) { return findPhrase(toks, w) >= 0; });
      var uniq = hit.filter(function (w, i) { return hit.map(function (x) { return tokens(x).join(""); }).indexOf(tokens(w).join("")) === i; });
      if (hit.length) out.push(F(c.level, c.text, c.src, { claim: c.id, words: uniq }));
    });
    var declared = function (ref) {
      if (ref === "coral" || ref === "shell" || ref === "leather") return rows.some(function (r) { return r.kind === ref; });
      return mats.some(function (m) { return m.match && m.match.id === ref; }) || (ref === "elephant" && rows.some(function (r) { return r.kind === "ivory"; })) || (ref === "sea-turtle" && rows.some(function (r) { return r.kind === "turtle"; }));
    };
    var seen = {};
    D.MATERIAL_WORDS.forEach(function (mw) {
      var at = -1, word = null;
      mw.words.forEach(function (w) { var i = findPhrase(toks, w); if (i >= 0 && at < 0) { at = i; word = w; } });
      if (at < 0 || seen[mw.ref + mw.label]) return;
      seen[mw.ref + mw.label] = true;
      // Only the word right before or right after counts: "faux ivory", "ivory-like", "ivory white".
      var near = [toks[at - 1], toks[at + tokens(word).length]];
      var imit = D.IMITATION_WORDS.filter(function (w) { return near.indexOf(tokens(w)[0]) >= 0; });
      if (declared(mw.ref)) { out.push(F("info", "The listing names " + mw.label + ", which is in your materials list — the material flags apply.", "none", { claim: "material", words: [word] })); return; }
      if (imit.length) { out.push(F("check", "The listing says '" + word + "' next to '" + imit[0] + "'. Make plain what the item is made of: customs officers and marketplace reviewers read the word '" + word + "' first.", "none", { claim: "material", words: [word] })); return; }
      out.push(F("check", "The listing names " + mw.label + " ('" + word + "') but your materials list does not. Add it as a material so it is checked, or correct the listing: a listing that names a restricted material is read as that material.", "none", { claim: "material", words: [word] }));
      if (input.channel === "etsy" && ["elephant", "mammoth", "sea-turtle", "rhino"].indexOf(mw.ref) >= 0) out.push(R("stop", "etsyBan"));
    });
    return out;
  }

  /* ---------- validation at the boundary: unknown select values are refused, not trusted ---------- */
  function validate(input) {
    var errs = [], clean = { origin: input.origin, dest: input.dest, channel: input.channel, mode: input.mode, item: input.item, euBuyer: input.euBuyer || "", destName: input.destName || "", listing: String(input.listing || "") };
    var one = function (v, allowed, label) { if (!v) errs.push(label + ": choose one."); else if (allowed.indexOf(v) < 0) errs.push(label + ": '" + v + "' is not a choice this tool knows."); };
    one(input.origin, ["IN", "PH"], "Shipping from");
    one(input.dest, ["US", "EU", "OTHER"], "Shipping to");
    one(input.channel, ["etsy", "amazon", "direct"], "Selling through");
    one(input.mode, ["courier", "post", "cargo"], "Sent by");
    one(input.item, D.ITEMS.map(function (i) { return i.id; }), "What the item is");
    if (input.euBuyer && ["large", "small", "unknown"].indexOf(input.euBuyer) < 0) errs.push("EU buyer size: '" + input.euBuyer + "' is not a choice this tool knows.");
    clean.leoDate = "";
    if (input.leoDate) { if (isoDate(input.leoDate)) clean.leoDate = input.leoDate; else errs.push("Ship / Let Export Order date: '" + input.leoDate + "' is not a date."); }
    var hs = parseHs(input.hsCode); if (hs.error) errs.push(hs.error); clean.hsCodeDigits = hs.value;
    var rows = Array.isArray(input.materials) ? input.materials : [];
    rows = rows.filter(function (r) { return r && (r.kind || String(r.name || "").trim()); });
    if (!rows.length) errs.push("Materials: add at least one material.");
    clean.materials = rows.map(function (r, i) {
      var n = "Material " + (i + 1), c = { kind: r.kind, name: String(r.name || "").trim(), source: r.source || "unknown", sizeBasis: r.sizeBasis === "inside" ? "inside" : "outside", sizeTenths: null, woodGrams: null };
      if (!r.kind) errs.push(n + ": choose what it is made of.");
      else if (!kindOf(r.kind)) errs.push(n + ": '" + r.kind + "' is not a material this tool knows.");
      if (["wild", "cultured", "unknown"].indexOf(c.source) < 0) errs.push(n + ": source '" + c.source + "' is not a choice this tool knows.");
      var sz = parseScaled(r.size, 1, n + " size (mm)"); if (sz.error) errs.push(sz.error); else c.sizeTenths = sz.value;
      var wt = parseScaled(r.woodKg, 3, n + " wood weight (kg)"); if (wt.error) errs.push(wt.error); else c.woodGrams = wt.value;
      return c;
    });
    return { errors: errs, input: clean };
  }

  function assess(raw) {
    var v = validate(raw || {}), input = v.input;
    var out = { errors: v.errors, materials: [], hs: { candidates: [], findings: [] }, claims: [], checklist: [], counts: {}, weak: 0 };
    if (v.errors.length) {
      out.verdict = { level: "incomplete", title: "Not checked yet", text: "Fix the " + v.errors.length + " problem" + (v.errors.length === 1 ? "" : "s") + " listed below. Nothing has been checked, so nothing is cleared." };
      return out;
    }
    var rows = input.materials;
    var ctx = { origin: input.origin, dest: input.dest, channel: input.channel, item: input.item, dalbergiaFinding: dalbergia(rows) };
    out.materials = rows.map(function (r) { return assessRow(r, ctx); });
    out.hs = hsCheck(input, rows);
    out.claims = claims(input, rows, out.materials);
    out.checklist = checklist(input, rows, out.materials, out.hs);
    var all = [].concat.apply(out.hs.findings.concat(out.claims, out.checklist), out.materials.map(function (m) { return m.findings; }));
    LEVELS.forEach(function (l) { out.counts[l] = all.filter(function (f) { return f.level === l; }).length; });
    out.weak = all.filter(function (f) { return f.level !== "info" && f.status !== "verified"; }).length;
    var top = all.reduce(function (t, f) { return rank(f.level) < rank(t) ? f.level : t; }, "info");
    var V = {
      stop: ["Do not ship or list as it stands", "At least one material or claim is banned for this route. See the red items."],
      docs: ["Permits or documents needed before shipping", "Nothing here is banned outright, but permits, declarations or documents are needed. See the amber items."],
      check: ["Check before shipping", "Something could not be confirmed from this tool's data. Each item below says what to check."],
      info: ["No flag from this tool's data", "This is not a clearance. The tool only knows the species, rules and destinations listed under 'Data used', read on " + D.CHECKED + "."]
    }[top];
    out.verdict = { level: top === "info" ? "noflag" : top, title: V[0], text: V[1] };
    return out;
  }

  var api = { LEVELS: LEVELS, tokens: tokens, findPhrase: findPhrase, findSpecies: findSpecies, isDomestic: isDomestic, parseScaled: parseScaled, parseHs: parseHs, validate: validate, assess: assess, fmtGrams: fmtGrams, D: D };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CRAFT = api;
})(typeof self !== "undefined" ? self : this);
