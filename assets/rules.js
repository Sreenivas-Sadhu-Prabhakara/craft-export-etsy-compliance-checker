/* Craft export & marketplace compliance checker — THE ONE DATA FILE.
   Every species entry, rule, date and HS heading the tool prints lives here, each tied to a source in
   SOURCES with the date it was read. status: "verified" = read in the named official text;
   "secondary" = read in a trade or summary source only; "unverified" = not looked up, shown as
   "check current rules"; "proposed" = not in force.
   Editing this file changes what the tool says. Keep the source and date with every edit. */
(function (root) {
  "use strict";

  var CHECKED = "2026-12-29"; // the day every source below was last opened

  var SOURCES = {
    eu1383: {
      title: "Commission Regulation (EU) 2026/1383 of 22 June 2026, Annex (replaces the Annex to Regulation (EC) No 338/97 to reflect CITES CoP20)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202601383",
      read: CHECKED, status: "verified",
      note: "The EU's copy of the CITES lists after CoP20 (Appendices in force 5 March 2026). The CITES appendix is the roman numeral in brackets. cites.org itself refused automated reading, so this is the dated official source used."
    },
    citesCop20: {
      title: "CITES CoP20 amendments to Appendices I and II in force 5 March 2026 (trade report)",
      url: "https://ittcnet.org/insights/cites-cop20-amendments-permit-requirements-2026/",
      read: CHECKED, status: "secondary"
    },
    dgftS2: {
      title: "DGFT ITC(HS) Schedule 2 — Export Policy (ITC(HS) 2018 edition, file dated 24 Dec 2021)",
      url: "https://content.dgft.gov.in/Website/dgftprod/2edbfb65-4e05-4419-8e2b-cab6cf16d56e/Schedule2_EP.pdf",
      read: CHECKED, status: "verified",
      note: "Read in this edition. Later notifications (e.g. 47/2025-26 on red sanders quotas) amend it; check the current Schedule 2 on dgft.gov.in."
    },
    ra10654: {
      title: "Republic Act No. 10654 (2015), amending the Philippine Fisheries Code RA 8550",
      url: "https://lawphil.net/statutes/repacts/ra2015/ra_10654_2015.html",
      read: "2026-12-22", status: "verified"
    },
    bfarSummary: {
      title: "BFAR Summary of Export Regulations (uploaded June 2021): FAO 157, 158, 168, 168-2, 11",
      url: "https://www.bfar.da.gov.ph/wp-content/uploads/2021/06/Summary-of-Export-Regulations.pdf",
      read: "2026-12-22", status: "secondary",
      note: "A 2021 summary: later BFAR orders may be missing."
    },
    bfarEccas: {
      title: "BFAR online Export Commodity Clearance (launched 4 December 2026)",
      url: "https://www.gmanetwork.com/news/money/economy/1012133/bfar-launches-digital-export-clearance-system/story/",
      read: "2026-12-22", status: "secondary"
    },
    aata: {
      title: "Antiquities and Art Treasures Act, 1972 (India), s 2 (antiquity: not less than 100 years) and s 3 (export only by the Central Government or its authorised agency)",
      url: "https://www.indiacode.nic.in/bitstream/123456789/1693/1/A1972-52.pdf",
      read: CHECKED, status: "verified"
    },
    csbv: {
      title: "Customs Notifications 33/2026 and 34/2026 (N.T.) and Circular 17/2026: courier export value cap removed from 1 April 2026",
      url: "https://taxguru.in/custom-duty/rs-10-lakh-cap-removed-courier-exports-boost-e-commerce-trade-1st-april-2026.html",
      read: "2026-12-22", status: "secondary"
    },
    rodtep: {
      title: "RoDTEP and RoSCTL extended to 31 December 2026; Circular 55/2026 makes the Let Export Order date decide",
      url: "https://raspinternational.in/blog/rodtep-extended-december-2026/",
      read: "2026-12-22", status: "secondary"
    },
    us301: {
      title: "91 FR 47318: Section 301 duty of 10% on most goods of India from 24 July 2026 (exemptions apply)",
      url: "https://www.federalregister.gov/citation/91-FR-47318",
      read: "2026-12-22", status: "verified"
    },
    usDeMinimis: {
      title: "US duty-free de minimis (USD 800) not available since 29 August 2025; genuine gifts up to USD 100 exempt (courier note)",
      url: "https://sendmyparcel.in/blog/us-customs-duty-parcels-from-india-2026/",
      read: "2026-12-22", status: "secondary"
    },
    us301Proposed: {
      title: "USTR proposal of 25 November 2026: further Section 301 duty up to 25% on Indian goods (17% with a trade deal); hearing 25 January 2027",
      url: "https://www.deccanherald.com/india/explained-india-us-trade-pact-and-tariffs-4233103",
      read: "2026-12-22", status: "proposed"
    },
    lacey: {
      title: "USDA APHIS, Lacey Act plant import page (last modified 16 December 2026)",
      url: "https://www.aphis.usda.gov/plant-imports/lacey-act",
      read: CHECKED, status: "verified"
    },
    eudrAnnex: {
      title: "Commission Delegated Regulation (EU) 2026/2102 amending Annex I of the EU Deforestation Regulation (EU) 2023/1115",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202602102",
      read: CHECKED, status: "verified"
    },
    eudrDates: {
      title: "EU Deforestation Regulation application dates (as amended by (EU) 2025/2650)",
      url: "https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation",
      read: "2026-12-22", status: "verified"
    },
    eudrRisk: {
      title: "Commission Implementing Regulation (EU) 2025/1093 — country risk list (India and the Philippines: low risk)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202501093",
      read: "2026-12-22", status: "verified"
    },
    etsy: {
      title: "Etsy Prohibited Items Policy (read through search results only; one copy says 'effective until 11 August 2026')",
      url: "https://www.etsy.com/legal/prohibited/",
      read: CHECKED, status: "secondary",
      note: "etsy.com refused automated reading. The current wording may differ."
    },
    hts: {
      title: "US Harmonized Tariff Schedule, heading texts (hts.usitc.gov). The first four digits are the international HS heading.",
      url: "https://hts.usitc.gov/",
      read: CHECKED, status: "verified",
      note: "Heading text is US spelling of the HS heading. National 8-digit codes (ITC(HS) India, AHTN Philippines) are not in this tool."
    },
    none: { title: "Not looked up for this tool", url: "", read: "", status: "unverified" }
  };

  /* Material kinds the user picks from. plant = Lacey Act plant product; animal = wildlife product. */
  var KINDS = [
    { id: "wood", label: "Wood (give the species)", plant: true, needsName: true },
    { id: "bamboo", label: "Bamboo, cane or rattan", plant: true, needsName: false },
    { id: "fibre", label: "Plant fibre: jute, coir, abaca, grass, palm leaf", plant: true, needsName: false },
    { id: "veg", label: "Coconut shell, seeds, tagua (vegetable ivory)", plant: true, needsName: false },
    { id: "shell", label: "Shell, mother-of-pearl, capiz (give the species)", animal: true, needsName: true, size: true },
    { id: "coral", label: "Coral (real, any kind)", animal: true, needsName: false },
    { id: "feather", label: "Feathers (give the bird)", animal: true, needsName: true },
    { id: "bone", label: "Bone, horn, antler, teeth (give the animal)", animal: true, needsName: true },
    { id: "ivory", label: "Ivory (elephant, mammoth or other real ivory)", animal: true, needsName: false },
    { id: "turtle", label: "Tortoiseshell / turtle shell (real)", animal: true, needsName: false },
    { id: "leather", label: "Leather or skin (give the animal)", animal: true, needsName: true },
    { id: "textile", label: "Cotton, silk, wool or other textile", needsName: false },
    { id: "metal", label: "Metal (brass, silver, iron …)", needsName: false },
    { id: "stone", label: "Stone or gemstone", needsName: false },
    { id: "ceramic", label: "Clay, terracotta or ceramic", needsName: false },
    { id: "glass", label: "Glass", needsName: false },
    { id: "paper", label: "Paper or papier-mâché", plant: true, needsName: false },
    { id: "resin", label: "Resin or plastic", needsName: false },
    { id: "imitation", label: "Imitation of a restricted material (faux ivory, faux coral …)", needsName: true }
  ];

  /* Species table. appendix: CITES appendix ("I", "II", "III") or "D" (EU Annex D only, not CITES).
     scope: which kinds the entry can match. Aliases are compared after normalising (case, spaces,
     punctuation, plural "s") — add local and trade names here, never in the code. */
  var SPECIES = [
    { id: "dalbergia-nigra", taxon: "Dalbergia nigra", common: "Brazilian rosewood", appendix: "I", src: "eu1383",
      scope: ["wood"], aliases: ["dalbergia nigra", "brazilian rosewood", "jacaranda da bahia"] },
    { id: "dalbergia", taxon: "Dalbergia spp.", common: "Rosewoods (incl. sheesham / Indian rosewood)", appendix: "II", annotation: "#15", src: "eu1383",
      scope: ["wood"], aliases: ["dalbergia", "rosewood", "rose wood", "sheesham", "shisham", "sisham", "sissoo", "indian rosewood", "east indian rosewood", "sonokeling", "bombay blackwood", "cocobolo", "kingwood", "tulipwood", "african blackwood"] },
    { id: "red-sanders", taxon: "Pterocarpus santalinus", common: "Red sanders / red sandalwood", appendix: "II", annotation: "#7", src: "eu1383",
      scope: ["wood"], aliases: ["pterocarpus santalinus", "red sanders", "red sandalwood", "red sanderswood", "raktachandan", "rakta chandan", "lal chandan", "rakt chandan"] },
    { id: "sandalwood", taxon: "Santalum album", common: "East Indian sandalwood", appendix: "D", annotation: "§4", src: "eu1383",
      scope: ["wood"], aliases: ["santalum album", "sandalwood", "sandal wood", "chandan", "chandana", "srigandha", "white sandalwood", "east indian sandalwood"] },
    { id: "agarwood", taxon: "Aquilaria spp. / Gyrinops spp.", common: "Agarwood", appendix: "II", annotation: "#14", src: "eu1383",
      scope: ["wood"], aliases: ["aquilaria", "gyrinops", "agarwood", "agar wood", "oud", "oudh", "gaharu", "aloeswood", "eaglewood"] },
    { id: "elephant", taxon: "Elephantidae (Elephas maximus, Loxodonta spp.)", common: "Elephant ivory", appendix: "I", src: "eu1383",
      scope: ["ivory", "bone"], aliases: ["elephas", "loxodonta", "elephant", "elephant ivory", "ivory"] },
    { id: "mammoth", taxon: "Mammuthus (extinct)", common: "Mammoth ivory", appendix: null, src: "etsy",
      scope: ["ivory", "bone"], aliases: ["mammoth", "mammoth ivory", "fossil ivory"] },
    { id: "hippo", taxon: "Hippopotamus amphibius", common: "Hippopotamus (teeth, ivory)", appendix: "II", src: "eu1383",
      scope: ["ivory", "bone"], aliases: ["hippopotamus", "hippo", "hippo ivory", "hippo teeth"] },
    { id: "rhino", taxon: "Rhinocerotidae spp.", common: "Rhinoceros horn", appendix: "I", src: "eu1383",
      scope: ["bone", "ivory"], aliases: ["rhinoceros", "rhino", "rhino horn"] },
    { id: "sea-turtle", taxon: "Cheloniidae spp., Dermochelys coriacea", common: "Sea turtles (tortoiseshell, hawksbill)", appendix: "I", src: "eu1383",
      scope: ["turtle", "shell", "bone", "leather"], aliases: ["cheloniidae", "eretmochelys", "chelonia", "dermochelys", "hawksbill", "sea turtle", "tortoiseshell", "tortoise shell", "turtle shell", "pawikan", "green turtle", "leatherback", "olive ridley"] },
    { id: "giant-clam", taxon: "Tridacnidae spp.", common: "Giant clams", appendix: "II", src: "eu1383",
      scope: ["shell"], aliases: ["tridacnidae", "tridacna", "hippopus", "giant clam", "taklobo", "kima"] },
    { id: "nautilus", taxon: "Nautilidae spp.", common: "Nautilus", appendix: "II", src: "eu1383",
      scope: ["shell"], aliases: ["nautilidae", "nautilus", "chambered nautilus", "allonautilus"] },
    { id: "queen-conch", taxon: "Strombus gigas", common: "Queen conch", appendix: "II", src: "eu1383",
      scope: ["shell"], aliases: ["strombus gigas", "aliger gigas", "queen conch", "pink conch"] },
    { id: "triton", taxon: "Charonia tritonis", common: "Triton's trumpet", appendix: null, src: "bfarSummary",
      scope: ["shell"], aliases: ["charonia", "triton", "triton trumpet", "tritons trumpet", "trumpet shell"] },
    { id: "helmet", taxon: "Cassis spp.", common: "Helmet shells", appendix: null, src: "bfarSummary",
      scope: ["shell"], aliases: ["cassis", "cassis cornuta", "helmet shell", "horned helmet", "helmet"] },
    { id: "capiz", taxon: "Placuna placenta", common: "Capiz (windowpane oyster)", appendix: null, src: "bfarSummary",
      scope: ["shell"], aliases: ["placuna placenta", "placuna", "capiz", "kapis", "windowpane oyster", "window pane oyster"],
      minSize: { outside: 80, label: "80 mm diameter (FAO 157, 1986)" } },
    { id: "goldlip", taxon: "Pinctada maxima", common: "Gold-lip mother-of-pearl", appendix: null, src: "bfarSummary",
      scope: ["shell"], aliases: ["pinctada maxima", "gold lip", "goldlip", "gold lip mother of pearl", "golden lip", "silver lip"],
      minSize: { outside: 190, inside: 140, label: "19 cm outside or 14 cm inside (FAO 11, 1935)" } },
    { id: "blacklip", taxon: "Pinctada margaritifera", common: "Black-lip mother-of-pearl", appendix: null, src: "bfarSummary",
      scope: ["shell"], aliases: ["pinctada margaritifera", "black lip", "blacklip", "black lip mother of pearl"],
      minSize: { outside: 110, inside: 90, label: "11 cm outside or 9 cm inside (FAO 11, 1935)" } },
    { id: "black-coral", taxon: "Antipatharia spp.", common: "Black corals", appendix: "II", src: "eu1383",
      scope: ["coral"], aliases: ["antipatharia", "black coral"] },
    { id: "stony-coral", taxon: "Scleractinia spp. (and Helioporidae, Tubiporidae, Milleporidae, Stylasteridae)", common: "Stony, blue, organ-pipe, fire and lace corals", appendix: "II", src: "eu1383",
      scope: ["coral"], aliases: ["scleractinia", "stony coral", "hard coral", "blue coral", "heliopora", "organ pipe coral", "organpipe coral", "tubipora", "fire coral", "millepora", "lace coral", "stylasteridae"] },
    { id: "red-coral", taxon: "Corallium japonicum, Pleurocorallium elatius, P. konojoi, P. secundum", common: "Red and pink precious corals (listed by China)", appendix: "III", src: "eu1383",
      scope: ["coral"], aliases: ["corallium", "pleurocorallium", "red coral", "pink coral", "precious coral", "moro coral", "angel skin coral"] },
    { id: "parrots", taxon: "Psittaciformes spp. (except Agapornis roseicollis, Melopsittacus undulatus, Nymphicus hollandicus, Psittacula krameri)", common: "Parrots, macaws, cockatoos", appendix: "II", src: "eu1383",
      scope: ["feather"], aliases: ["psittaciformes", "parrot", "macaw", "cockatoo", "lory", "lorikeet", "amazon parrot", "grey parrot"] },
    { id: "parrots-unlisted", taxon: "Agapornis roseicollis, Melopsittacus undulatus, Nymphicus hollandicus, Psittacula krameri", common: "Peach-faced lovebird, budgerigar, cockatiel, rose-ringed parakeet (not in the CITES lists)", appendix: null, src: "eu1383",
      scope: ["feather"], aliases: ["agapornis roseicollis", "melopsittacus undulatus", "nymphicus hollandicus", "psittacula krameri", "budgerigar", "budgie", "cockatiel", "rose ringed parakeet", "ring necked parakeet", "peach faced lovebird"] },
    { id: "peafowl", taxon: "Pavo cristatus", common: "Indian peafowl (peacock)", appendix: "III", src: "eu1383",
      scope: ["feather"], aliases: ["pavo cristatus", "peacock", "peafowl", "peahen", "indian peafowl", "mor pankh", "morpankh"] },
    { id: "green-peafowl", taxon: "Pavo muticus", common: "Green peafowl", appendix: "II", src: "eu1383",
      scope: ["feather"], aliases: ["pavo muticus", "green peafowl", "green peacock"] },
    { id: "deer-antler", taxon: "Chital (Axis axis) and sambar (Rusa unicolor) shed antlers", common: "Chital and sambar antler", appendix: null, src: "dgftS2",
      scope: ["bone"], aliases: ["chital", "cheetal", "spotted deer", "axis deer", "sambar", "sambhar", "sambar deer"] },
    { id: "pythons", taxon: "Pythonidae spp. (Python molurus is Appendix I)", common: "Python skin", appendix: "II", src: "eu1383",
      scope: ["leather"], aliases: ["pythonidae", "python", "python skin", "snakeskin", "snake skin"] },
    { id: "indian-python", taxon: "Python molurus", common: "Indian python", appendix: "I", src: "eu1383",
      scope: ["leather"], aliases: ["python molurus", "indian python", "indian rock python"] },
    { id: "monitor", taxon: "Varanus spp. (V. bengalensis, V. flavescens and others are Appendix I)", common: "Monitor lizard skin", appendix: "II", src: "eu1383",
      scope: ["leather"], aliases: ["varanus", "monitor lizard", "bayawak"] },
    { id: "bengal-monitor", taxon: "Varanus bengalensis", common: "Bengal monitor", appendix: "I", src: "eu1383",
      scope: ["leather"], aliases: ["varanus bengalensis", "bengal monitor", "indian monitor"] }
  ];

  /* Rules the engine applies. Each one names its source; the engine never states a rule that is not here. */
  var RULES = {
    citesI: { src: "eu1383", text: "CITES Appendix I: commercial trade in wild specimens is in effect not permitted. Do not list or ship." },
    citesII: { src: "eu1383", text: "CITES Appendix II: a CITES export permit from your country's CITES Management Authority is needed before shipping, unless an annotation exempts this product." },
    citesIII: { src: "eu1383", text: "CITES Appendix III (listed by another country): your CITES authority issues a certificate of origin for the shipment." },
    euAnnexD: { src: "eu1383", text: "Not in the CITES lists. Listed in EU Annex D (Regulation (EC) 338/97): an EU buyer may need to file an import notification." },
    ann15: { src: "eu1383", text: "Annotation #15 exempts finished products with up to 10 kg of wood of the listed species per shipment (and finished musical instruments). What counts is the wood of that species in the items, not the gross weight; this tool adds it up across the whole shipment. Weights of different Dalbergia species are not added together." },
    ann7: { src: "eu1383", text: "Annotation #7: the CITES listing covers logs, wood-chips, powder and extracts only, so a finished carving is outside the CITES listing." },
    ann14: { src: "eu1383", text: "Annotation #14: the exemption for finished retail products does not apply to wood chips, beads, prayer beads and carvings — those need a CITES permit." },
    coralNote: { src: "eu1383", text: "Fossil coral, coral sand (fragments up to 2 mm) and some loose dead-coral fragments are outside the listing. Worked coral is not." },
    inWildlife: { src: "dgftS2", text: "India: wild animals and animal articles as defined in the Wild Life (Protection) Act, 1972 are prohibited for export (Schedule 2, Table A). Sea shells of species in the Act's schedules are prohibited; CITES-listed shells follow CITES; other shells are free." },
    inPeacock: { src: "dgftS2", text: "India: peacock tail feathers and handicrafts and articles of peacock tail feathers are prohibited for export (Schedule 2, entries 42 and 43)." },
    inAntler: { src: "dgftS2", text: "India: shavings of shed antlers of chital and sambar, and articles made of them, are prohibited for export (Schedule 2, entries 44 and 45)." },
    inSandal: { src: "dgftS2", text: "India: finished handicraft products of sandalwood are free to export (entry 183); sandalwood in other forms is prohibited or needs a licence (entries 182, 185–187)." },
    inRedSanders: { src: "dgftS2", text: "India: value-added products and handicrafts of red sanders wood need a DGFT export licence, with a certificate of origin from the State's Principal Chief Conservator of Forests (entry 189). Red sanders wood in other forms is prohibited except cultivated stock under licence (entries 188, 188A)." },
    phCoral: { src: "ra10654", text: "Philippines: gathering, possessing, selling or exporting coral, raw or worked, is banned except for research (RA 8550 as amended by RA 10654). The administrative fine is 8 times the value of the corals or PHP 500,000 to PHP 10,000,000, whichever is higher." },
    phTriton: { src: "bfarSummary", text: "Philippines: triton (Charonia tritonis) and helmet (Cassis) shells may not be gathered, sold or exported (BFAR shell orders)." },
    phClam: { src: "bfarSummary", text: "Philippines: wild giant clams of the named species may not be exported (BFAR shell orders). Cultured stock needs BFAR clearance and a CITES permit." },
    phMinSize: { src: "bfarSummary", text: "Philippines: BFAR sets a minimum size for gathering this shell." },
    phAsk: { src: "bfarSummary", text: "Philippines: this species is not in this tool's BFAR data — ask BFAR before export. That is not the same as 'allowed'." },
    antique: { src: "aata", text: "India: an 'antiquity' is an object at least 100 years old. Only the Central Government or its authorised agency may export one (Antiquities and Art Treasures Act, 1972, s 3)." },
    etsyBan: { src: "etsy", text: "Etsy's policy prohibits items from species listed in CITES Appendix I or as threatened or endangered under the US Endangered Species Act, and all ivory including mammoth and fossil ivory — even where the seller holds a permit." },
    euImport: { src: "none", text: "EU: CITES Appendix II species are in Annex B of Regulation (EC) 338/97, and the EU importer needs an EU import permit as well as your export permit — check current rules." },
    etsyMedical: { src: "etsy", text: "Etsy's policy covers any item that claims to treat, prevent, mitigate, cure or diagnose a disease or medical condition." }
  };

  /* Dated settings. Dates are ISO strings; the engine compares them as strings (YYYY-MM-DD sorts correctly). */
  var DATES = {
    rodtepEnd: { value: "2026-12-31", src: "rodtep" },
    eudrLarge: { value: "2026-12-30", src: "eudrDates" },
    eudrSmall: { value: "2027-06-30", src: "eudrDates" },
    usDeMinimisRepeal: { value: "2027-07-01", src: "usDeMinimis" },
    us301Hearing: { value: "2027-01-25", src: "us301Proposed" }
  };

  /* Item types → candidate HS headings per material kind. "*" applies to every material. */
  var ITEMS = [
    { id: "ornament", label: "Statuette, figurine or ornament" },
    { id: "tableware", label: "Tableware or kitchenware (bowl, tray, spoon)" },
    { id: "frame", label: "Picture or mirror frame" },
    { id: "box", label: "Box, casket or jewellery case" },
    { id: "furniture", label: "Furniture (not seats)" },
    { id: "seat", label: "Chair, stool or other seat" },
    { id: "jewellery", label: "Jewellery (earrings, necklace, bangle)" },
    { id: "bag", label: "Bag, purse or wallet" },
    { id: "basket", label: "Basket or woven container" },
    { id: "mat", label: "Mat, screen or woven panel" },
    { id: "wallhanging", label: "Wall hanging, cushion cover or tapestry" },
    { id: "lamp", label: "Lamp or lighting" },
    { id: "toy", label: "Toy or doll" },
    { id: "flowers", label: "Artificial flowers" },
    { id: "sculpture", label: "Original sculpture (fine art, one of a kind)" },
    { id: "painting", label: "Painting done entirely by hand" },
    { id: "other", label: "Other article" }
  ];

  var HEADINGS = {
    "0508": "Coral and similar materials, unworked or simply prepared but not otherwise worked; shells of molluscs, crustaceans or echinoderms and cuttlebone, unworked or simply prepared but not cut to shape",
    "3926": "Other articles of plastics and articles of other materials of headings 3901 to 3914",
    "4202": "Trunks, suitcases … handbags, shopping bags, wallets, purses … and similar containers, of leather, plastics, textile materials, paperboard …",
    "4205": "Other articles of leather or of composition leather",
    "4414": "Wooden frames for paintings, photographs, mirrors or similar objects",
    "4419": "Tableware and kitchenware, of wood",
    "4420": "Wood marquetry and inlaid wood; caskets and cases for jewelry or cutlery and similar articles, of wood; statuettes and other ornaments, of wood; wooden articles of furniture not falling within chapter 94",
    "4421": "Other articles of wood",
    "4601": "Plaits and similar products of plaiting materials … woven, in sheet form, whether or not being finished articles (for example, mats, matting, screens)",
    "4602": "Basketwork, wickerwork and other articles, made directly to shape from plaiting materials or made up from articles of heading 4601; articles of loofah",
    "4823": "Other paper, paperboard … cut to size or shape; other articles of paper pulp, paper, paperboard …",
    "5805": "Hand-woven tapestries of the type Gobelins, Flanders, Aubusson, Beauvais and the like, and needle-worked tapestries, whether or not made up",
    "6304": "Other furnishing articles, excluding those of heading 9404",
    "6701": "Skins and other parts of birds with their feathers or down, feathers, parts of feathers, down and articles thereof",
    "6702": "Artificial flowers, foliage and fruit and parts thereof; articles made of artificial flowers, foliage or fruit",
    "6802": "Worked monumental or building stone (except slate) and articles thereof …",
    "6815": "Articles of stone or of other mineral substances … not elsewhere specified or included",
    "6911": "Tableware, kitchenware, other household articles and toilet articles, of porcelain or china",
    "6912": "Ceramic tableware, kitchenware, other household articles and toilet articles, other than of porcelain or china",
    "6913": "Statuettes and other ornamental ceramic articles",
    "7013": "Glassware of a kind used for table, kitchen, toilet, office, indoor decoration or similar purposes",
    "7018": "Glass beads … statuettes and other ornaments of lamp-worked glass, other than imitation jewelry",
    "7113": "Articles of jewelry and parts thereof, of precious metal or of metal clad with precious metal",
    "7114": "Articles of goldsmiths' or silversmiths' wares and parts thereof, of precious metal or of metal clad with precious metal",
    "7116": "Articles of natural or cultured pearls, precious or semiprecious stones",
    "7117": "Imitation jewelry",
    "8306": "Bells, gongs and the like, nonelectric, of base metal; statuettes and other ornaments, of base metal; photograph, picture or similar frames, of base metal; mirrors of base metal",
    "9401": "Seats (other than those of heading 9402), whether or not convertible into beds, and parts thereof",
    "9403": "Other furniture and parts thereof",
    "9405": "Luminaires and lighting fittings … not elsewhere specified or included",
    "9503": "… dolls, other toys; reduced-scale models … puzzles of all kinds",
    "9601": "Worked ivory, bone, tortoise-shell, horn, antlers, coral, mother-of-pearl and other animal carving material, and articles of these materials",
    "9602": "Worked vegetable or mineral carving material and articles of these materials …",
    "9701": "Paintings, drawings and pastels, executed entirely by hand … other than hand-painted or hand-decorated manufactured articles",
    "9703": "Original sculptures and statuary, in any material"
  };

  var WOODLIKE = { ornament: ["4420"], tableware: ["4419"], frame: ["4414"], box: ["4420"], furniture: ["9403", "4420"], seat: ["9401"], jewellery: ["7117"], other: ["4421"] };
  var ANIMAL = { ornament: ["9601"], box: ["9601"], jewellery: ["7117", "9601"], tableware: ["9601"], other: ["9601", "0508"] };
  var MAP = {
    "*": { lamp: ["9405"], toy: ["9503"], flowers: ["6702"], sculpture: ["9703"], painting: ["9701"] },
    wood: WOODLIKE,
    bamboo: { ornament: ["4602", "4421"], tableware: ["4602", "4419"], basket: ["4602"], mat: ["4601"], frame: ["4414"], box: ["4602", "4420"], furniture: ["9403"], seat: ["9401"], jewellery: ["7117"], other: ["4602", "4421"] },
    fibre: { basket: ["4602"], mat: ["4601"], bag: ["4202", "4602"], ornament: ["4602"], wallhanging: ["6304", "4601"], other: ["4602"] },
    veg: { ornament: ["9602"], tableware: ["9602"], box: ["9602"], jewellery: ["7117"], other: ["9602"] },
    shell: ANIMAL, coral: ANIMAL, bone: ANIMAL, ivory: ANIMAL, turtle: ANIMAL,
    feather: { ornament: ["6701"], jewellery: ["7117", "6701"], other: ["6701"] },
    leather: { bag: ["4202"], other: ["4205"], box: ["4202", "4205"], ornament: ["4205"] }, // 4202 names jewelry boxes of leather
    textile: { wallhanging: ["5805", "6304"], bag: ["4202"], other: ["6304"] },
    metal: { ornament: ["8306", "7114"], frame: ["8306", "7114"], jewellery: ["7113", "7117"] }, // 8306 is base metal only; silver ware is 7114
    stone: { ornament: ["6802", "6815"], tableware: ["6802"], jewellery: ["7116", "7117"], box: ["6802"], other: ["6815"] },
    ceramic: { ornament: ["6913"], tableware: ["6912", "6911"] },
    glass: { ornament: ["7018", "7013"], tableware: ["7013"], jewellery: ["7117"] },
    paper: { ornament: ["4823"], other: ["4823"] },
    resin: { ornament: ["3926"], jewellery: ["7117"], other: ["3926"] }
  };

  /* EU Deforestation Regulation scope for craft headings (Annex I as amended by (EU) 2026/2102).
     "in" = wood goods in the heading are covered; "out" = expressly outside; absent = not settled here. */
  var EUDR = { "4414": "in", "4419": "in", "4420": "in", "4421": "in", "9401": "in", "9403": "in" }; // 9401: ex 9401 61/69/80/91 90 seats of wood, point (xx) of 2026/2102
  var EUDR_PAPER = "articles of paper pulp, paper or paperboard (ex 48) are covered, except those made from recovered (waste and scrap) paper and, by table note 4, those made of bamboo or rattan";
  var EUDR_OUT_KINDS = { bamboo: "bamboo, rattan and similar woody materials are expressly outside", leather: "cattle hides, skins and leather (4101, 4104, 4107) were removed on 18 September 2026; finished leather goods were never listed" };

  /* Listing-claim rules. words: phrases matched after normalising. */
  var CLAIMS = [
    { id: "medical", level: "stop", src: "etsy", channels: ["etsy"],
      words: ["cure", "cures", "cured", "heal", "heals", "healing", "remedy", "therapeutic", "relieves pain", "pain relief", "anti anxiety", "detox", "diagnose", "boosts immunity", "medicinal"],
      text: "Health or medical claim. Remove it: an item that claims to treat, prevent, cure or diagnose a condition falls under Etsy's medical rules and can bring regulator attention in the destination." },
    { id: "medical-other", level: "check", src: "none", channels: ["amazon", "direct"],
      words: ["cure", "cures", "heal", "heals", "healing", "remedy", "therapeutic", "relieves pain", "anti anxiety", "detox", "medicinal"],
      text: "Health or medical claim. This tool holds no rule for this channel — check the marketplace's and the destination's rules on health claims before keeping it." },
    { id: "antique", level: "check", src: "aata", origins: ["IN"],
      words: ["antique", "antiquity", "ancient", "100 years old", "century old", "centuries old", "18th century", "19th century", "heirloom from"],
      text: "Age claim. If the item really is 100 years old or more it is an antiquity and you may not export it. If it is new, do not call it antique." },
    { id: "antique-ph", level: "check", src: "none", origins: ["PH"],
      words: ["antique", "antiquity", "ancient", "100 years old", "century old", "centuries old", "18th century", "19th century"],
      text: "Age claim. Philippine rules on exporting old cultural objects are not in this tool's data — check them, and do not call a new item antique." },
    { id: "cites-cert", level: "check", src: "eu1383",
      words: ["cites certified", "cites approved", "cites compliant", "cites free", "cites legal", "legal ivory", "certified legal", "100 legal", "government approved", "customs approved"],
      text: "Certification claim. CITES does not certify products: a permit covers one shipment. Remove the claim, or quote the permit for that shipment." },
    { id: "duty-free", level: "check", src: "usDeMinimis", dests: ["US"],
      words: ["duty free", "no customs", "no import duty", "no import tax", "no duties", "tax free shipping", "no customs fees", "under 800"],
      text: "Duty claim. Small parcels to the US no longer enter duty free at any value. Say who pays the duty (you or the buyer) instead." },
    { id: "gi", level: "check", src: "none",
      words: ["gi tag", "gi tagged", "gi certified", "geographical indication", "gi registered"],
      text: "GI claim. Only a registered proprietor or authorised user may use a registered Geographical Indication. See the GI Tag Eligibility & Filing Navigator in Open MSME." }
  ];

  /* Words that name a restricted material in a listing. ref = SPECIES id or kind; imitation words soften but do not clear. */
  var MATERIAL_WORDS = [
    { words: ["ivory", "elephant tusk", "tusk"], ref: "elephant", label: "ivory" },
    { words: ["mammoth"], ref: "mammoth", label: "mammoth ivory" },
    { words: ["tortoiseshell", "tortoise shell", "hawksbill", "turtle shell", "pawikan"], ref: "sea-turtle", label: "tortoiseshell" },
    { words: ["coral", "corals", "black coral", "red coral"], ref: "coral", label: "coral" },
    { words: ["rosewood", "rose wood", "sheesham", "shisham", "sissoo", "dalbergia"], ref: "dalbergia", label: "rosewood / sheesham" },
    { words: ["red sandalwood", "red sanders", "raktachandan", "lal chandan"], ref: "red-sanders", label: "red sanders" },
    { words: ["sandalwood", "chandan"], ref: "sandalwood", label: "sandalwood" },
    { words: ["agarwood", "oud", "gaharu"], ref: "agarwood", label: "agarwood" },
    { words: ["giant clam", "taklobo", "tridacna"], ref: "giant-clam", label: "giant clam" },
    { words: ["triton", "helmet shell", "nautilus"], ref: "shell", label: "restricted shell" },
    { words: ["peacock feather", "peacock feathers", "mor pankh", "morpankh"], ref: "peafowl", label: "peacock feather" },
    { words: ["python", "snakeskin", "snake skin", "monitor lizard", "crocodile", "alligator"], ref: "leather", label: "reptile skin" },
    { words: ["rhino horn", "rhinoceros"], ref: "rhino", label: "rhino horn" }
  ];
  var IMITATION_WORDS = ["faux", "imitation", "fake", "vegan", "like", "style", "look", "effect", "replica", "resin", "printed", "coloured", "colored", "colour", "color", "finish", "print", "white", "cream", "tone", "shade", "pink", "orange", "vegetable", "tagua"];

  /* Names read as domestic animals (no wildlife listing). Matching is whole-word after normalising. */
  var DOMESTIC = ["camel", "buffalo", "water buffalo", "carabao", "cattle", "cow", "ox", "bullock", "goat", "sheep", "pig", "chicken", "hen", "rooster", "duck", "goose", "turkey", "horse", "yak"];

  var api = {
    CHECKED: CHECKED, SOURCES: SOURCES, KINDS: KINDS, SPECIES: SPECIES, RULES: RULES, DATES: DATES,
    ITEMS: ITEMS, HEADINGS: HEADINGS, MAP: MAP, EUDR: EUDR, EUDR_PAPER: EUDR_PAPER, EUDR_OUT_KINDS: EUDR_OUT_KINDS,
    CLAIMS: CLAIMS, MATERIAL_WORDS: MATERIAL_WORDS, IMITATION_WORDS: IMITATION_WORDS, DOMESTIC: DOMESTIC
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CRAFT_RULES = api;
})(typeof self !== "undefined" ? self : this);
