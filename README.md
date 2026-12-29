# Craft export & Etsy compliance checker

A free, single-page pre-check for handicraft sellers in **India and the Philippines**. Say what an
item is made of, where it is going and how you sell it, and the checker:

- flags **restricted materials**: CITES-listed woods, shells, corals, feathers, ivory and skins, plus your
  own country's export bans and licences (India: DGFT export policy; Philippines: the Fisheries Code and BFAR
  shell orders);
- suggests the **likely 4-digit HS heading**, and tells you when the code you planned is not one of the candidates;
- reads your **listing text** for risky claims ("ivory", "antique", "cures", "duty free", "CITES certified");
- builds a **pre-ship checklist** for the route (India courier CSB-V, export incentives, BFAR clearance, US duty,
  the US Lacey Act, the EU Deforestation Regulation).

Every flag shows the rule and the source it came from, and whether that source is official text, a
secondary summary, unverified or only proposed. Part of **Open MSME**, free open-source tools for micro and
small businesses in India and the Philippines.

## Who it's for

Cross-border craft sellers on Etsy and Amazon Global Selling, and direct exporters shipping woodwork, shell
and capiz work, bamboo and rattan, bone and horn, feathers and mixed-material crafts.

## How it could mislead you, and what it does about it

These six were designed against first, and each has tests in `test/check.test.cjs`.

| Risk | What the tool does |
|---|---|
| A species it does not know reads as allowed | Says *not in this tool's data — check the current CITES list*. A blank species is a *check*, never a pass. The best verdict is *no flag from this tool's data*, which says it is not a clearance. |
| One material typed several ways (sheesham, shisham, rose-wood, *Dalbergia sissoo*) | Names are compared with case, accents, spaces, punctuation and plural *s* removed; the longest matching name wins (*red sandalwood* is red sanders, not sandalwood); the matched name and any look-alikes are shown. |
| A size or weight left blank, on a limit, or typed with a stray comma | Blank is not zero. Capiz 80 mm passes, 79.9 mm stops. Rosewood weight is added across rows because the 10 kg limit is per shipment, in exact grams; 0 kg asks again. The rule does not add different Dalbergia species together, but trade names do not reliably say the species, so the tool adds every rosewood row and says so when the names differ. `1,5` and `80,5` are refused; only real thousands commas (1,000 / 1,00,000) are read. |
| A rule that has changed shown as current | No "under USD 800 ships duty free", no INR 10 lakh courier cap, no deforestation pack for leather, bamboo or rattan, incentives after 31 Dec 2026 shown as *validity not confirmed*, the proposed US duty marked *proposed*. All dates sit in one data file. |
| One HS code shown as the answer | Candidates only, at 4 digits, with the heading text; your own code is compared and a mismatch is flagged. National 8-digit codes are left to you and your broker. |
| A listing that says what the materials do not | *Ivory*, *tortoiseshell*, *coral* and similar words in the listing but not in the materials are flagged; *faux ivory* and *ivory white* are a check, not a stop; medical, antique, duty-free and certification claims are flagged. |

## The rules it implements

All rules, species, dates and headings are in **one file, `assets/rules.js`**, each with its source.
"Status" is what the UI shows next to each flag.

| Rule | Source | Read | Status |
|---|---|---|---|
| CITES Appendices I, II, III after CoP20 (in force 5 March 2026), incl. annotations #7, #14, #15, the "10 kg per shipment" interpretation (per species) and the coral note | [Commission Regulation (EU) 2026/1383, Annex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202601383) — the EU's copy of the CITES lists; cites.org refused automated reading | 2026-12-29 | official text |
| CoP20 in-force date 5 March 2026 | [ITTC trade note](https://ittcnet.org/insights/cites-cop20-amendments-permit-requirements-2026/) | 2026-12-29 | secondary |
| India export policy: wild animal articles, sea shells, peacock tail feathers, chital/sambar antler, sandalwood handicrafts, red sanders | [DGFT ITC(HS) Schedule 2 — Export Policy](https://content.dgft.gov.in/Website/dgftprod/2edbfb65-4e05-4419-8e2b-cab6cf16d56e/Schedule2_EP.pdf) (ITC(HS) 2018 edition, file dated 24 Dec 2021) | 2026-12-29 | official text, older edition |
| India: export of antiquities (100 years) — Antiquities and Art Treasures Act, 1972, ss 2 and 3 | [India Code](https://www.indiacode.nic.in/bitstream/123456789/1693/1/A1972-52.pdf) | 2026-12-29 | official text |
| India courier export: CSB-V at any value, INR 10 lakh cap removed from 1 April 2026 (Notifications 33/2026, 34/2026-Customs (N.T.), Circular 17/2026) | [TaxGuru](https://taxguru.in/custom-duty/rs-10-lakh-cap-removed-courier-exports-boost-e-commerce-trade-1st-april-2026.html) | 2026-12-22 | secondary |
| RoDTEP / RoSCTL to 31 Dec 2026; Let Export Order date decides (Circular 55/2026) | [RASP International](https://raspinternational.in/blog/rodtep-extended-december-2026/) | 2026-12-22 | secondary |
| Philippines: coral ban and fine, RA 8550 as amended by RA 10654 | [Lawphil, RA 10654](https://lawphil.net/statutes/repacts/ra2015/ra_10654_2015.html) | 2026-12-22 | official text |
| Philippines: triton, helmet shell, wild giant clam; capiz 80 mm; gold-lip and black-lip mother-of-pearl sizes (FAO 157, 158, 168, 168-2, 11) | [BFAR Summary of Export Regulations (2021)](https://www.bfar.da.gov.ph/wp-content/uploads/2021/06/Summary-of-Export-Regulations.pdf) | 2026-12-22 | secondary (a 2021 summary) |
| Philippines: BFAR online export clearance, 4 Dec 2026 | [GMA News](https://www.gmanetwork.com/news/money/economy/1012133/bfar-launches-digital-export-clearance-system/story/) | 2026-12-22 | secondary |
| US: Section 301 duty 10% on most goods of India from 24 July 2026 (91 FR 47318) | [Federal Register](https://www.federalregister.gov/citation/91-FR-47318) | 2026-12-22 | official text |
| US: no USD 800 de minimis since 29 Aug 2025; gifts to USD 100; statutory repeal 1 July 2027 | [SendMyParcel note](https://sendmyparcel.in/blog/us-customs-duty-parcels-from-india-2026/) | 2026-12-22 | secondary |
| US: proposed further Section 301 duty up to 25% (17% with a deal), hearing 25 Jan 2027 | [Deccan Herald](https://www.deccanherald.com/india/explained-india-us-trade-pact-and-tariffs-4233103) | 2026-12-22 | proposed, not in force |
| US Lacey Act plant declaration, Phase VII, disclaimer G (≤5% weight, ≤2.9 kg) | [USDA APHIS Lacey Act page](https://www.aphis.usda.gov/plant-imports/lacey-act) (modified 16 Dec 2026) | 2026-12-29 | official text |
| EU Deforestation Regulation scope: wood 4414, 4419, 4420, 4421, wooden seats ex 9401 and wooden furniture 9403 in; paper articles ex 48 in unless made from recovered paper (shown as a check, since the tool cannot tell the pulp); leather, bamboo, rattan out (Delegated Regulation (EU) 2026/2102) | [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202602102) | 2026-12-29 | official text |
| EUDR start dates 30 Dec 2026 / 30 June 2027 (Regulation (EU) 2023/1115 as amended by 2025/2650) | [EU Access2Markets](https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation) | 2026-12-22 | official text |
| India and the Philippines low risk (Implementing Regulation (EU) 2025/1093) | [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202501093) | 2026-12-22 | official text |
| Etsy: Appendix I / US ESA species, all ivory incl. mammoth, medical claims | [Etsy Prohibited Items Policy](https://www.etsy.com/legal/prohibited/) — read through search results only; etsy.com refused automated reading | 2026-12-29 | secondary |
| HS heading texts | [US Harmonized Tariff Schedule](https://hts.usitc.gov/) (4-digit = international HS heading) | 2026-12-29 | official text |

Shown in the tool as **unverified — check current rules** (not looked up for this tool): the IEC requirement,
which body issues the CITES permit in each country, the EU import permit for Annex B species, the US Fish and
Wildlife Service declaration, the "essential character" note for mixed materials, Amazon's rules, and the
Philippine rules on exporting old cultural objects.

## Install and run

A static page: no build step, no dependencies, no network calls.

```sh
python3 -m http.server 8137      # then open http://localhost:8137/
node --test                      # the tests (Node 20 or later)
```

Your answers are saved in this browser's `localStorage` only (key `omsme-craft-export-372-v1`). Anyone who
can use this browser profile on this computer can read them. Nothing is sent anywhere.

## Scope and accuracy: what it does NOT do

- It is a **pre-check, not a clearance**. It does not issue, replace or apply for a CITES permit, a DGFT licence,
  a BFAR clearance or a customs ruling, and it never says an item is compliant.
- **The species table is small** (rosewoods, red sanders, sandalwood, agarwood, ivory, rhino, hippo, sea turtles,
  giant clams, nautilus, queen conch, corals, parrots, peafowl, pythons, monitor lizards, and the Philippine and
  Indian national entries). Everything else is reported as *not in this tool's data*.
- It does **not hold the Wild Life (Protection) Act schedules**, so for wild animal material from India it can only
  tell you that scheduled species are prohibited and ask you to check.
- **India's Schedule 2** was read in the ITC(HS) 2018 edition (file of December 2021); later DGFT notifications are
  not reflected. The BFAR shell rules come from a 2021 summary.
- Destinations: the **US and the EU** only. For any other country it says it holds no rules.
- HS headings are **4-digit candidates** for common craft items; it does not give national 8-digit codes or duty rates,
  and it does not compute any duty, incentive or fee.
- The listing scan reads a **fixed word list**, not meaning. A claim worded differently will be missed.
- Amazon's restricted-products rules were not checked.

MIT licensed. Part of Open MSME.
