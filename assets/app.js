/* Craft export checker — the page. All logic is in check.js; this file only reads the form and draws the result. */
(function () {
  "use strict";
  var C = window.CRAFT, D = C.D, KEY = "omsme-craft-export-372-v1";
  var $ = function (id) { return document.getElementById(id); };
  var FIELDS = ["origin", "dest", "destName", "euBuyer", "channel", "mode", "leoDate", "item", "listing", "hsCode"];
  var LEVEL_LABEL = { stop: "Stop", docs: "Documents", check: "Check", info: "Note" };
  var STATUS_LABEL = { verified: "official text", secondary: "secondary source", unverified: "unverified — check current rules", proposed: "proposed, not in force" };
  var rowSeq = 0;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "cls") n.className = attrs[k];
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function options(sel, list, placeholder) {
    sel.appendChild(el("option", { value: "", text: placeholder }));
    list.forEach(function (o) { sel.appendChild(el("option", { value: o.id, text: o.label })); });
  }

  /* ---------- material rows ---------- */
  function addRow(data) {
    data = data || {};
    var id = "m" + (++rowSeq), box = el("fieldset", { cls: "mrow", "data-row": id });
    var legend = el("legend", { cls: "mlegend" });
    var kind = el("select", { id: id + "-kind", "data-f": "kind" }); options(kind, D.KINDS, "Choose…");
    var name = el("input", { type: "text", id: id + "-name", "data-f": "name", autocomplete: "off", placeholder: "e.g. sheesham, capiz, camel bone" });
    var size = el("input", { type: "text", id: id + "-size", "data-f": "size", inputmode: "decimal", autocomplete: "off", placeholder: "e.g. 85" });
    var basis = el("select", { id: id + "-basis", "data-f": "sizeBasis" });
    basis.appendChild(el("option", { value: "outside", text: "measured outside" }));
    basis.appendChild(el("option", { value: "inside", text: "measured inside" }));
    var source = el("select", { id: id + "-source", "data-f": "source" });
    [["unknown", "Not sure (treated as wild)"], ["wild", "Gathered from the wild"], ["cultured", "Farmed or cultured"]].forEach(function (o) { source.appendChild(el("option", { value: o[0], text: o[1] })); });
    var kg = el("input", { type: "text", id: id + "-kg", "data-f": "woodKg", inputmode: "decimal", autocomplete: "off", placeholder: "e.g. 2.5" });
    var rm = el("button", { type: "button", cls: "btn ghost small-btn", "data-rm": id, text: "Remove" });

    var fName = el("div", { cls: "field", "data-show": "name" }, [el("label", { for: id + "-name" }, ["Species, animal or trade name ", el("span", { cls: "hint", text: "optional" })]), el("div", { cls: "inp" }, [name])]);
    var fSize = el("div", { cls: "field", "data-show": "shell" }, [el("label", { for: id + "-size" }, ["Smallest shell used ", el("span", { cls: "hint", text: "mm" })]), el("div", { cls: "inp" }, [size])]);
    var fBasis = el("div", { cls: "field", "data-show": "shell" }, [el("label", { for: id + "-basis", text: "Size taken" }), basis]);
    var fSource = el("div", { cls: "field", "data-show": "shell" }, [el("label", { for: id + "-source", text: "Shell source" }), source]);
    var fKg = el("div", { cls: "field", "data-show": "wood" }, [el("label", { for: id + "-kg" }, ["Weight of this wood in the whole shipment ", el("span", { cls: "hint", text: "kg" })]), el("div", { cls: "inp" }, [kg])]);

    box.appendChild(legend);
    box.appendChild(el("div", { cls: "field" }, [el("label", { for: id + "-kind", text: "Made of" }), kind]));
    box.appendChild(fName);
    box.appendChild(el("div", { cls: "row2" }, [fSize, fBasis]));
    box.appendChild(fSource);
    box.appendChild(fKg);
    box.appendChild(rm);
    $("rows").appendChild(box);

    kind.value = data.kind && D.KINDS.some(function (k) { return k.id === data.kind; }) ? data.kind : "";
    name.value = data.name || ""; size.value = data.size || ""; kg.value = data.woodKg || "";
    basis.value = data.sizeBasis === "inside" ? "inside" : "outside";
    source.value = ["wild", "cultured", "unknown"].indexOf(data.source) >= 0 ? data.source : "unknown";
    kind.addEventListener("change", function () {
      // A size or weight typed for one material must not carry over to another (trap 21).
      size.value = ""; kg.value = ""; source.value = "unknown"; basis.value = "outside";
      refreshRows(); update();
    });
    refreshRows();
    return box;
  }
  function refreshRows() {
    var rows = $("rows").querySelectorAll(".mrow");
    rows.forEach(function (box, i) {
      var k = box.querySelector("[data-f=kind]").value, kd = null;
      D.KINDS.forEach(function (x) { if (x.id === k) kd = x; });
      box.querySelector("[data-show=name] .hint").textContent = kd && kd.needsName ? "needed" : "optional";
      box.querySelector(".mlegend").textContent = "Material " + (i + 1) + (i === 0 ? " · main material" : "");
      box.querySelectorAll("[data-show]").forEach(function (f) {
        var s = f.getAttribute("data-show");
        f.hidden = s === "shell" ? k !== "shell" : s === "wood" ? k !== "wood" : false;
      });
      box.querySelector("[data-rm]").hidden = rows.length === 1;
    });
  }
  function readRows() {
    return Array.prototype.map.call($("rows").querySelectorAll(".mrow"), function (box) {
      var r = {};
      box.querySelectorAll("[data-f]").forEach(function (f) { r[f.getAttribute("data-f")] = f.value; });
      var k = r.kind;
      // Values in hidden fields do not count.
      if (k !== "shell") { r.size = ""; r.sizeBasis = "outside"; r.source = "unknown"; }
      if (k !== "wood") r.woodKg = "";
      return r;
    });
  }

  function readForm() {
    var s = {};
    FIELDS.forEach(function (f) { s[f] = $(f).value; });
    if (s.dest !== "OTHER") s.destName = "";
    if (s.dest !== "EU") s.euBuyer = "";
    s.materials = readRows();
    return s;
  }

  /* ---------- result ---------- */
  function srcLine(f) {
    var s = D.SOURCES[f.src] || D.SOURCES.none;
    var line = el("div", { cls: "fs" });
    line.appendChild(el("span", { cls: "st st-" + s.status, text: STATUS_LABEL[s.status] }));
    if (s.url) line.appendChild(el("a", { href: s.url, rel: "noopener", text: s.title }));
    else line.appendChild(document.createTextNode(s.title));
    return line;
  }
  function findingList(fs) {
    var ul = el("ul", { cls: "flist" });
    fs.slice().sort(function (a, b) { return C.LEVELS.indexOf(a.level) - C.LEVELS.indexOf(b.level); }).forEach(function (f) {
      ul.appendChild(el("li", { cls: "fi lv-" + f.level }, [
        el("div", { cls: "ft" }, [el("span", { cls: "lvtag lv-" + f.level, text: LEVEL_LABEL[f.level] }), f.text]),
        srcLine(f)
      ]));
    });
    return ul;
  }
  function draw(res, input) {
    var out = $("result"); out.textContent = "";
    var v = res.verdict;
    var box = el("div", { cls: "result-primary verdict vd-" + v.level }, [
      el("div", { cls: "k", text: "Verdict" }),
      el("div", { cls: "v", text: v.title }),
      el("div", { cls: "sub", text: v.text })
    ]);
    out.appendChild(box);
    if (res.errors.length) {
      out.appendChild(el("div", { cls: "errs", role: "alert" }, [el("ul", null, res.errors.map(function (e) { return el("li", { text: e }); }))]));
      return;
    }
    var c = res.counts;
    out.appendChild(el("p", { cls: "counts" }, [
      el("span", { cls: "lvtag lv-stop", text: c.stop + " stop" }), " ", el("span", { cls: "lvtag lv-docs", text: c.docs + " documents" }), " ",
      el("span", { cls: "lvtag lv-check", text: c.check + " check" }), " ", el("span", { cls: "lvtag lv-info", text: c.info + " notes" })
    ]));
    if (res.weak) out.appendChild(el("p", { cls: "draft", text: "DRAFT — " + res.weak + " of the flags below rest on a secondary or unverified source. Confirm them before you act." }));
    out.appendChild(el("p", { cls: "answers", text: "Checked: " + summary(input) }));

    out.appendChild(el("h3", { cls: "vh", text: "Materials" }));
    res.materials.forEach(function (m, i) {
      var head = el("div", { cls: "mh" }, [el("b", { text: "Material " + (i + 1) + ": " }), m.kindLabel.replace(/ \(.*\)$/, "") + (m.name ? " — " + m.name : "")]);
      var blk = el("div", { cls: "mblock" }, [head]);
      if (m.match) blk.appendChild(el("div", { cls: "mm", text: "Matched as " + m.match.taxon + (m.match.appendix ? " (" + (m.match.appendix === "D" ? "EU Annex D" : "CITES Appendix " + m.match.appendix) + ")" : "") + " through the name '" + m.match.via + "'." }));
      if (m.also.length) blk.appendChild(el("div", { cls: "mm warnline", text: "Also resembles: " + m.also.join("; ") + ". Check which one it really is." }));
      blk.appendChild(findingList(m.findings));
      out.appendChild(blk);
    });

    out.appendChild(el("h3", { cls: "vh", text: "Likely HS heading" }));
    if (res.hs.candidates.length) {
      var ul = el("ul", { cls: "hslist" });
      res.hs.candidates.forEach(function (h) { ul.appendChild(el("li", null, [el("span", { cls: "hscode", text: h.code }), el("span", { cls: "hstext", text: h.text })])); });
      out.appendChild(ul);
    }
    out.appendChild(findingList(res.hs.findings));

    out.appendChild(el("h3", { cls: "vh", text: "Listing claims" }));
    if (!String(input.listing || "").trim()) out.appendChild(el("p", { cls: "small", text: "No listing text given, so no claims were read." }));
    else if (!res.claims.length) out.appendChild(el("p", { cls: "small", text: "None of the claim words this tool looks for were found. It reads a fixed word list, not the meaning of your text." }));
    else out.appendChild(findingList(res.claims));

    out.appendChild(el("h3", { cls: "vh", text: "Pre-ship checklist" }));
    out.appendChild(findingList(res.checklist));
  }
  function label(id, value) {
    var o = $(id).querySelector('option[value="' + value + '"]');
    return o ? o.textContent : value;
  }
  function summary(s) {
    var parts = [label("origin", s.origin) + " → " + (s.dest === "OTHER" ? (s.destName || "another country") : label("dest", s.dest)), label("channel", s.channel), label("mode", s.mode), label("item", s.item)];
    if (s.leoDate) parts.push("ship date " + s.leoDate);
    if (s.hsCode) parts.push("planned HS " + s.hsCode);
    return parts.join(" · ") + ".";
  }

  /* ---------- storage: answers stay in this browser only ---------- */
  var damaged = false;
  function save(s) {
    if (damaged) { try { localStorage.setItem(KEY + "-damaged", localStorage.getItem(KEY)); } catch (e) { /* ignore */ } damaged = false; }
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: nothing is kept */ }
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (raw == null) return null;
    try {
      var s = JSON.parse(raw);
      if (!s || typeof s !== "object" || !Array.isArray(s.materials)) throw new Error("shape");
      return s;
    } catch (e) {
      damaged = true;
      var n = $("loadnote"); n.hidden = false;
      n.textContent = "Your saved answers in this browser could not be read, so the form starts empty. Nothing was checked from them. The damaged copy is kept under '" + KEY + "-damaged' once you change anything.";
      return null;
    }
  }

  function update() {
    var s = readForm();
    $("f-destName").hidden = s.dest !== "OTHER";
    $("f-euBuyer").hidden = s.dest !== "EU";
    draw(C.assess(s), s);
    save(s);
  }

  function fill(s) {
    FIELDS.forEach(function (f) {
      if (s[f] == null) return;
      var n = $(f);
      if (n.tagName === "SELECT" && !n.querySelector('option[value="' + String(s[f]).replace(/"/g, "") + '"]')) return; // unknown saved value: leave the placeholder
      n.value = s[f];
    });
    $("rows").textContent = "";
    (s.materials.length ? s.materials : [{}]).forEach(addRow);
  }

  function sources() {
    var ul = $("sources");
    Object.keys(D.SOURCES).forEach(function (k) {
      var s = D.SOURCES[k];
      if (k === "none") return;
      ul.appendChild(el("li", null, [
        el("span", { cls: "st st-" + s.status, text: STATUS_LABEL[s.status] }), " ",
        el("a", { href: s.url, rel: "noopener", text: s.title }),
        el("span", { cls: "sdate", text: " — read " + s.read + (s.note ? ". " + s.note : "") })
      ]));
    });
    ul.appendChild(el("li", null, [el("span", { cls: "st st-unverified", text: STATUS_LABEL.unverified }), " Rules marked unverified in the result were not looked up for this tool."]));
    document.querySelectorAll("[data-checked]").forEach(function (n) { n.textContent = D.CHECKED; });
  }

  options($("item"), D.ITEMS, "Choose…");
  sources();
  var saved = load();
  if (saved) fill(saved); else addRow({});
  $("addrow").addEventListener("click", function () { var b = addRow({}); b.querySelector("select").focus(); update(); });
  $("rows").addEventListener("click", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-rm");
    if (!id) return;
    var b = $("rows").querySelector('[data-row="' + id + '"]'); if (b) b.remove();
    refreshRows(); update();
  });
  $("form").addEventListener("input", update);
  $("form").addEventListener("change", update);
  $("form").addEventListener("submit", function (e) { e.preventDefault(); });
  $("print").addEventListener("click", function () { window.print(); });
  $("clear").addEventListener("click", function () {
    FIELDS.forEach(function (f) { $(f).value = ""; });
    $("rows").textContent = ""; addRow({}); update();
  });
  update();
})();
