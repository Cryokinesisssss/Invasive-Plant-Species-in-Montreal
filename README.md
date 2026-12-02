# Invasive Plants in Montréal · Plantes envahissantes à Montréal

A bilingual (French first, English) web map of invasive plant observations on
the island of Montréal. Each observation is coloured by the risk level that
Québec's environment ministry (MELCCFP) gives the species.

**Live site:** https://cryokinesisssss.github.io/Invasive-Plant-Species-in-Montreal/

| Page | File | What it shows |
| --- | --- | --- |
| Home | [`index.html`](index.html) | What the map is for, risk levels, what you can do, limitations, sources |
| Map | [`map.html`](map.html) | Observations, borough summaries, trends, projects, "near me", CSV download |
| Species catalog | [`site/species.html`](site/species.html) | Photo, description and classification for each species |
| Projects | [`site/projects.html`](site/projects.html) | Every mapped project and approved reader suggestion |

---

## 1. Purpose

- **The project:** this map shows research-grade iNaturalist observations and
  Sentinelle records of invasive plants in Montréal. Each one is classified by
  the risk tier that Québec's Ministère de l'Environnement assigns to the species.
- **Who it's for:** nature enthusiasts, students, researchers and residents who
  want to know what invasive plants grow in Montréal, where they are, and how
  serious they are.
- **Core action:** filter observations by risk tier and borough to see which
  invasive species are recorded where.
- **Second angle:** the map also shows what cities and organizations are doing
  about invasive plants (projects layer), and links to each city's guidance on
  what residents can do.

## 2. Data sources and licences

| Dataset | Provider | Licence | Used for |
| --- | --- | --- | --- |
| [iNaturalist observations](https://www.inaturalist.org/) | iNaturalist observers | Per record (CC0, CC BY, CC BY-NC…) | Observation points, refreshed daily. First accessed October 19, 2026 |
| [Liste des espèces exotiques envahissantes](https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes-animales/liste-especes#note3) | MELCCFP | Public government list | Risk tier, presence in Québec, priority status |
| [Sentinelle – Espèces exotiques envahissantes](https://www.donneesquebec.ca/recherche/dataset/especes-exotiques-envahissantes) | MELCCFP (Données Québec) | CC BY 4.0 | Second observation layer. Accessed October 20, 2026 |
| [Limites administratives de l'agglomération de Montréal](https://www.app.geo.ca/en-ca/map-browser/record/9797a946-9da8-41ec-8815-f6b276dec7e9) | Ville de Montréal | CC BY 4.0 | Borough and city boundaries |
| Species names, photos and descriptions | iNaturalist API, Wikipedia (EN and FR) | Per photo licence; Wikipedia text CC BY-SA | Species catalog, French common names |
| Basemap | OpenFreeMap, OpenMapTiles, OpenStreetMap contributors | ODbL / free to use with attribution | Background map |
| Projects | City and organization web pages, linked in each popup | Linked, not copied | Projects layer ([`data/projects.geojson`](data/projects.geojson)) |

**How each source was processed:**
- **iNaturalist:** photo licences are looked up separately through the iNaturalist
  API. A photo is shown only when its own licence allows reuse and the required
  attribution is available.
- **Sentinelle:** records were reprojected from EPSG:32198 to WGS 84 (EPSG:4326),
  filtered to Montréal's administrative region, and matched to the project's
  species list to get a risk tier.

**Colours:** red = high risk, orange = moderate, yellow = low,
grey = undetermined ("species to watch", hidden by default).

## 3. Implementation

### Data pipeline
- [`scripts/update_observations.py`](scripts/update_observations.py) downloads
  observations from the iNaturalist API in two queries:
  - research-grade records with positional accuracy under 100 m
  - records with no accuracy recorded. These stay hidden on the map unless
    "Include records with unknown accuracy" is turned on.
- [`scripts/run_data_pipeline.py`](scripts/run_data_pipeline.py) runs the cells
  of [`notebooks/ChecksPassed.ipynb`](notebooks/ChecksPassed.ipynb). It:
  - builds `data/places.geojson`
  - removes points outside the Montréal boroughs and cities
  - gives each record its risk tier
  - runs the final checks: the feature count matches the cleaned rows, every
    point is inside the Montréal box, required fields are filled, and the risk
    tiers add up to the total.
- [`.github/workflows/refresh-inaturalist-data.yml`](.github/workflows/refresh-inaturalist-data.yml)
  runs both scripts every day at 06:17 UTC and commits the data if it changed.
  It can also be started by hand from the Actions tab.
  - The map's status badge shows the date of the last refresh.
  - It also shows how many newly qualifying records were added since the
    previous refresh. That is not the same as the number observed that day.

### Website
- **Plain HTML, CSS and JavaScript.** There is no build step. GitHub Pages
  serves the files as they are.
- **Libraries, loaded from CDNs:**
  - Leaflet 1.9.4, with markercluster and leaflet.heat
  - MapLibre GL, with maplibre-gl-leaflet, for the OpenFreeMap basemap
  - Turf, for point-in-polygon tests
  - Firebase, for reader suggestions
- **[`site/app.js`](site/app.js)** runs the map:
  - filters (risk, species or taxon group, borough, year, accuracy, photo,
    presence, priority species)
  - map views (risk points, density, borough shading), popups and the legend
  - the borough summary and trends panel
  - **Near me:** your location or a spot you pick, within 250 m to 2 km
  - **CSV download** of the filtered records
- **[`site/species-data.js`](site/species-data.js)** holds the shared species
  list (names in both languages, descriptions, taxonomy). The catalog, the
  projects page and the map search all read it.
- **[`site/memory.js`](site/memory.js) and [`site/remember.js`](site/remember.js)**
  handle the "Suggest a project" form and reading back approved suggestions
  (see section 6).

### Two languages
- **French is the default.** An EN | FR toggle is on every page.
  - The choice is saved in `localStorage` under `lang`.
  - A `?lang=en` or `?lang=fr` in the address overrides it.
- **Map text:** all of it is in one `I18N = { fr: {…}, en: {…} }` object at
  the top of `app.js`, including popups, the legend, dialogs and the suggest form.
- **Other pages:** each keeps its text in the same `{fr, en}` shape.
  - Home page: [`site/home.js`](site/home.js)
  - Catalog and projects pages: [`site/lang.js`](site/lang.js) plus the page's own script
- **Data in French:**
  - Projects carry `*_fr` fields in `projects.geojson`.
  - Species carry `common_fr` and `desc_fr`.
  - Approved reader suggestions can be given `name_fr`, `description_fr`,
    `project_area_fr` and `actions_fr` in the Firebase console.
- **Who wrote the translations:** an AI drafted them, and I reviewed them line by line.

### How to run locally
1. Open the folder in VS Code.
2. Right-click `index.html` → **Open with Live Server**. Run it from the project
   folder so that `data/` resolves.
3. To refresh the data, run:
   - `python scripts/update_observations.py`
   - then `python scripts/run_data_pipeline.py`

   Both need internet access and take a few minutes.

## 4. Design decisions

- **Risk tier drives the colour.** Readers' first question is "how serious is
  this plant?", so colour carries risk. Location precision is shown separately,
  with a solid outline (within 10 m) or a dashed one (10–100 m).
- **Undetermined-risk species are off by default.** They are listed in the
  legend as "species to watch" and can be turned on. This keeps the default
  map about the species the ministry has classified.
- **Only reusable data is shown.** The map drops:
  - observations whose licence is blank or "All Rights Reserved"
  - observations whose coordinates iNaturalist obscures (those can be off by
    about 27 km)

  The source CSV and GeoJSON keep every row. The catalog counts use the same
  rule, so they match the map.
- **Points are drawn on a canvas** instead of thousands of separate map
  elements, so the map stays fast on phones.
- **Near me happens in the browser.** The location is used once to draw the
  circle and is never saved or sent. People outside Montréal, or who refuse
  location access, can pick a spot on the map instead.
- **The CSV matches the screen.** It contains exactly what passes the current
  filters, with iNaturalist and Sentinelle in the same columns. Each row keeps
  its licence and observer, so people who reuse it can give credit.
  - Projects are left out, because they aren't observations.
  - Headers and values are in French when the page is in French.
- **Features I decided against:**
  - **Satellite basemap:** Esri's terms required a paid subscription, and I
    found no open Montréal orthophoto service.
  - **"New / first records" layer:** I left it out because many iNaturalist
    records are excluded (licence, unknown accuracy, obscured), so a "first
    record" on this map might not be the real first record.
- **The About content lives on a home page,** not in a pop-up over the map.
  See the fix card in the appendix.

## 5. Limitations

- **Not a complete survey.** An area with no observations doesn't mean the
  species isn't there.
- **Counts reflect reporting, not abundance.** Density and species per borough
  depend on how much people report, for example near popular parks and trails.
- **Some records are excluded.** Records without a reusable licence or with
  obscured coordinates never appear. Records with unknown accuracy appear only
  when turned on.
- **Location accuracy.** Most points are within 100 m, not exact.
- **Projects are approximate.** A marker may show a park or an office address
  rather than the exact work site. Project links are checked by hand (see
  `sources_last_checked` in `projects.geojson`) and can go out of date.
- **Only iNaturalist updates automatically.** The species list, Sentinelle,
  boundaries and projects are updated by hand.
- **Translations are partly machine-drafted.** French species names come from
  iNaturalist and French Wikipedia, so a few species may show their English or
  Latin name.
- **Not in this iteration:** green spaces (parks, cemeteries, golf courses) are
  not a separate layer, because they would clutter the map at this zoom.

## 6. Stored user data and how it is handled

The site has no accounts, analytics or cookies of its own. Three kinds of data
are stored:

| What | Where | Who can see it | How long |
| --- | --- | --- | --- |
| Language choice (`lang`) and "near me" distance (`nearRadius`) | The reader's own browser (`localStorage`) | Only that browser. Never sent anywhere | Until the reader clears site data |
| Reader project suggestions | Firebase Firestore, collection `project_submissions`, region `northamerica-northeast1` (Montréal) | Nobody until I approve one. Then anyone (shown on the map and projects page) | See below |
| Anonymous Firebase sign-in ID | Firebase Authentication, plus the reader's browser | Me (in the Firebase console) | Created only when someone opens the suggest form. Kept until deleted |

**Suggestions in detail:**
- **What is asked for:** the form asks for a project name, organization, years,
  description, species, a source link and a map location. It also has two
  optional fields, project area and actions. It does not ask for names, emails
  or home addresses, and says so on the form.
- **Anonymous sign-in:** each browser gets a random anonymous ID. This is the
  only thing linking a suggestion to a browser. The Firebase sign-in service may
  process it outside Canada.
- **Review:** every suggestion is saved with `status: "pending"` and nobody can
  read it. I review it in the Firebase console, where I can:
  - fix typos or formatting (the form warns that fields may be edited)
  - add French versions of the fields
  - set it to `approved`, after which it appears on the map marked "Suggested by
    a reader and reviewed"
- **Rules:** [`firestore.rules`](firestore.rules) only accepts the expected
  fields, with:
  - length limits
  - an `https://` source link
  - a location inside the Montréal area
  - `status: "pending"`

  The website can't edit or delete a suggestion. The Firebase config in
  `site/remember.js` is public by design; the rules are what protect the database.
- **How long it's kept:**
  - Rejected suggestions are deleted when I review them.
  - Pending ones that are never reviewed will be deleted at the end of the course.
  - Approved ones stay while the project is on the map.
  - If the site is taken down, I'll delete the database.
- **Readers can't delete what they sent.** To have a suggestion removed, TBD

**Near me:** the browser asks for permission before sharing a location. The
coordinates stay in the page's memory to draw the circle. They are never
written to storage or sent to a server. Picking a spot on the map doesn't use
location at all.

**CSV download:** the file is built in the reader's browser from data already
loaded on the page. Nothing is sent or logged.

## 7. AI disclosure

I used AI tools throughout. The earlier, lab-by-lab disclosures are kept in the
appendix: DeepSeek and GitHub Copilot for Labs 1–5, and Claude Code for the A3
About page.

**After A3 (final iteration)**

- **Tool and model:** Claude Code (VS Code extension), model Claude Opus 5.5.
  - It edited the files in this repo directly.
  - It tested changes in a headless browser with screenshots.
  - Its commits end with a `Co-Authored-By: Claude` line.
- **What I asked it to build:**
  - French-first translation of every page, with the EN | FR toggle
  - search by taxon group, and clickable taxa in the catalog that open the map
    filtered to that group
  - Near me, pick a spot, and distance choices
  - the CSV download
  - the suggest-form edit notice
  - legend and layout fixes
- **What I decided or changed:**
  - I asked for French first, following the lab instructions.
  - I removed the counts next to the taxa because they looked messy.
  - I chose "near me" over a "first records" feature after pointing out that
    excluded iNaturalist records would make it inaccurate.
  - I asked for a choice of distance and a way to pick a spot directly.
  - I asked for French CSV headers in French mode.
- **How I checked it:**
  - opened each page in both languages
  - clicked through filters, near me and the download
  - compared the CSV row count with the map's count
- **What stayed mine:** the project idea, the risk tiers and species list, the
  colours and design direction, the story text, which features to build or drop,
  and reviewing the French.
- **What I don't fully understand yet:** What I don't understand is how clicks are handled. Several parts of the map react to the same click, so the order they hear it matters. For example, stopPropagation (app.js:3935) stops a borough click from also closing its panel. A close second is that the data files load in a random order, so the code has to check that each one has arrived before using it.

---

# Appendix: course lab records

These are the lab write-ups as I submitted them, kept for the record.

### AI disclosure (Labs 1–5)
Lane: Guided (Green), I pasted each piece into my own files and ran it myself.

Tools and models: DeepSeek (deepseek-chat / V3) in the free web chat window for the bulk of the pipeline and map code. GitHub Copilot in VS Code for small corrections and fixes along the way.

What I delegated: I used DeepSeek one piece at a time to build the CSV→GeoJSON pipeline in build_geojson.py — the row loop, the clean/to_float/to_bool helpers, the risk-tier lookup and the licence filter — and the Leaflet map logic in app.js: the filter state, passesFilters, the popup HTML, and the borough click/highlight handlers. I also asked it for the species catalog logic in species.js. I used Copilot in VS Code for smaller corrections — fixing a path, adjusting a CSS value, tidying a function after I'd run it. Each time I copied the code into VS Code, ran it through Live Server, and checked the console before moving on.

What came back, and what I changed or rejected: The first pipeline left 33 rows as "unknown". I wrote a diagnostic script, saw the missing subspecies taxon IDs (5903, 1611981, 487107, 707386, 462124), and added them myself until unknown = 0. I changed the licence logic so every observation is kept but ND/SA/blank photos are dropped, that decision was mine. The one I remember most: every time I clicked a city or borough, a black border appeared. I kept rejecting DeepSeek's attempts to remove it, because none of them were what I wanted, and I tried to remove it myself. I didn't succeed. I went back to DeepSeek a while later with a clearer description of the problem, and that attempt worked.

How I tested it: The notebook's final check cell asserts that the feature count equals the cleaned row count, every geometry falls inside the Montréal bounding box, required properties are populated, and the risk tiers sum to the total in which all four pass. I also ran the classification diagnostic until unknown = 0, and clicked through the map after each change.

What stayed human: The risk tiers and TAXON_INFO, the licence policy, the story text, the colors, the "About this map" section.

What I don't yet understand: Clicking a borough works, it outlines and the side panel fills in with the right counts. But I don't fully understand how that click reaches renderSelectionPanel without the map's own click handler also firing and closing the panel. I know L.DomEvent.stopPropagation(e) is involved, because I hit the bug where the panel opened and immediately closed, and adding it fixed it. I just couldn't explain the event order from memory.

After the demo (LAB 5):
 - What is this map about? "This map is about invasive plant species in Montreal and their levels of risk"
 - What do the darkest (or the different) colours mean? "The different colors display levels of risk for species, the darkest colors are the most high risk"

### A3 card and three tests, before any code
### A3 feature: Invasive plant species related projects
For A3 I will add projects as points that would describe various projects ways cities or organizations are working with the invasive plants, so that my reader can learn more about what is happening in the city in terms of invasive plant species prevention/control/etc.
It has depth because it (computes / responds / brings in) provides another angle, rather than just showing all the invasive species, it would show what is currently or has been done about it.
I will know it works when i have a point and a pop up of atleast one project.
My edge case is when a project source discusses invasive plants but does not name a specific species. The project should still appear on the map, while its pop-up explains that no species was specified and it is not assigned to a species catalog entry.


Test 1. I click a project point on the map.. PASSED
 Expected: A pop-up appears with the project or organization name, a short description, and a link to the source article.
Test 2. I select a borough or city from the map filter. PASSED
 Expected: The observation panel shows the number of project points located inside the selected boundary.
Test 3. I click a project point whose source does not identify a specific invasive species. PASSED
 Expected: Its pop-up says the source does not identify a specific species, and the project is not listed under a species in the catalog. 

### LAB 7


Test 1. Click a project point; its popup shows the project or organization name, a description, and a source link. PASSED.

Test 2. Select a borough or city; the panel shows the number of project points inside it. PASSED.

Test 3. Click a project whose source doesn’t name a species; its popup explains this, and it isn’t linked to a species in the catalog. PASSED.


### Pre-flight report (Lab 7)
| Check | Result | What I did |
| --- | --- | --- |
| 1. Cold start | pass / fault: PASS | fixed in commit "..." / known issue |
| 2. Read every label | PASS | ... |
| 3. Ask twice | PASS | ... |
| 4. The edge | PASS | ... |
| 5. The data does not come | PASS | Added a message that lets the user know that a file failed to load |
| 6. On a phone (size view and my phone) | PASS | fixed layout ish   |
| 7. Mouse in my pocket | PASS | ... |
| 8. Accessibility audit | 96/100, some points in my A3 layer did not pass | ... |


### A3 Part 3


#### Fix card: About this map

| | |
| --- | --- |
| **Finding** | Initial understanding of the map could have been much better (what I observed). Details were very scattered and was not found in one place |
| **Severity** | 3 |
| **Fix** | Added a home page (`index.html`) whose About section holds that content, rewritten shorter and split into sections: About, What's on the map, Risk levels, Limitations, Sources. The map moved to `map.html` and opens from the home page. "About" is in the top navigation on every page. The pop-up was removed. |
| **Commits** | `a99eca0` (home page, map moved to `map.html`), `c2e3bd3` (About text updated for the new map features) |
| **Recheck** | First impression. "Look at this page for 1 minute. What is it, and who is it for?" (PASS) |

**Before** (old pop-up over the map, commit `aafc9df`):

![Before: About this map pop-up covering the map](docs/img/about-before.png)

**After** (home page with the About section):

![After: home page with the About section](docs/img/about-after.png)

#### My feature: the About page

The About content now lives on the home page, [`index.html`](index.html), instead of in a pop-up over the map.

| Where | What it does |
| --- | --- |
| [`index.html` lines 20–28](index.html#L20-L28) | Top navigation. "About" is a link to `#about` that scrolls directly to the About section. |
| [`index.html` lines 33–48](index.html#L33-L48) | Title, one-line description, and a blurred preview of the map that you can click to explore, which takes you to map.html. |
| [`index.html` lines 51–70](index.html#L51-L70) | The About section that shows what the map is about and who it's for. |
| [`index.html` lines 75–111](index.html#L75-L111) | Shows the "What's on the map" section: six small cards (filters, map views, borough summaries, observation trends, local projects, species catalog). |
| [`index.html` lines 116–185](index.html#L116-L185) | Risk levels, Limitations and Sources: originally a long block of text was split into its own sections. |
| [`index.html` lines 9–12](index.html#L9-L12) | Old links that pointed at the map with `?species=` (for example from the species catalog) are sent on to `map.html`, so they still work after the map moved. |
| [`index.html` lines 196–206](index.html#L196-L206) | Reads `data/refresh_metadata.json` and adds the date of the last iNaturalist update to the Sources section. |
| [`site/style.css` lines 2993–3280](site/style.css#L2993-L3280) | Section 23, the home page layout: the hero, the blurred preview, the cards, and the phone layout. |



**One thing I don't fully understand yet:** How the data of the last iNaturalist updates to the Source section

#### A3 AI disclosure

**Tool and model:** Claude Code (VS Code extension), model Claude Opus 5.5. It edited the files in this repo directly. Each commit it made ends with a `Co-Authored-By: Claude` line (sometimes the commit would not work so I got tired of that and just asked Claude to commit for me)

**What I asked for the fix:** I asked whether moving everything from the "About this map" pop-up into a home page with a click-through to the map was a good idea, and how to do it. Then I asked it to build it, without pushing.

**What came back:** A new `index.html` home page with a blurred map preview that opens the map, plus About, Risk levels, Limitations and Sources sections. The map moved to `map.html`, and old `?species=` links redirect there.

**What I kept or changed, and why:**
- The first version mostly pasted the pop-up text across. I said I wanted it to look clean, not be a direct paste, and that some parts were too wordy.
- I removed the "How it works" and "Browse the species catalog" parts because I didn't think they were needed.
- I had the top section made smaller so the About section shows without scrolling.
- After later map changes, I had the About text updated so it matches what the map does.

**How my tests checked it:**
- After each change I opened the pages in the browser. Claude also took screenshots in a headless browser to check that the home page loads, the About link jumps to the section, and the map opens.

**What stayed mine:**
- The decision to move the About content to a home page.
- Which parts to cut and the tone corrections.
- The original "About this map" story text it was based on.
- Changing the colors and text formatting.
- Sizes of certain things
- The wording

#### What my map remembers
- My map remembers user suggested projects/initiatives that they can add in a map. The suggestions are either approved or revoked. 
- It is kept in Firebase. The region is northamerica-northeast1. Rejected suggestions are deleted after i review them. Pending ones that are never reviewed will probably be deleted by the end of the course. Approved ones will stay as long as the project is on the map. If the site needs to be taken down that I'll delete the database.
- The reader can't clear it. They can only suggest a point and I have to approve or revoke them. 
- The files that do most of the work are remember.js and memory.js. I understand that line 88-97 reads back what was remembered (suggested projects from user) and then it sees whether the status == "approved", and updates it live when I approve one. 