// ============================================================
// species.js — Species Catalog page
//
// Section index (use this to find things fast at the demo):
//   A. SPECIES data                    → the species array (high/mod/low/watch)
//   B. Observation counts              → fetch places.geojson + sentinel
//   C. Tier metadata + projects        → TIER_META, PROJECTS
//   D. DOM handles                     → listEl, taxPanel, projPanel
//   E. Filter state                    → catFilters (tier/presence/rank/search)
//   F. Helpers                         → initialsFor, escapeHtml, renderPhoto, renderCounts, rankOf
//   G. render()                        → the main render loop (what "rebuilds cards")
//   H. renderCard(s)                   → one card's HTML
//   I. Taxonomy panel                  → showTaxonomy()
//   J. Projects panel                  → showProjects()
//   K. Card active highlight           → markActiveCard()
//   L. Panel close buttons
//   M. Filter UI popovers               → open/close behaviour
//   N. Popover checkboxes               → tier / presence / rank
//   O. Summaries                       → "All" / "N selected" labels
//   P. Live search suggestions          → keyboard + click
//   Q. Reset                            → Reset button
//   R. Initial render
// ============================================================


// ============================================================
// 0. LANGUAGE — this page's text in French and English (site/lang.js
//    picks the language: French by default, same saved choice as the map).
//    Species names and descriptions in French come from species-data.js
//    (common_fr, desc_fr, wiki_fr).
// ============================================================
const CATALOG_TEXT = {
  fr: {
    'page.title': 'Catalogue des espèces — Plantes envahissantes à Montréal',
    'nav.brand': 'Plantes envahissantes à Montréal', 'nav.home': 'Accueil', 'nav.map': 'Carte',
    'nav.catalog': 'Catalogue des espèces', 'nav.projects': 'Projets', 'nav.about': 'À propos', 'nav.lang': 'Langue',
    'head.title': 'Espèces envahissantes du Québec',
    'head.source': 'Liste des espèces du <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes-animales/liste-especes#note3" target="_blank" rel="noopener noreferrer">ministère de l’Environnement du Québec</a>. ' +
      'Il s’agit d’espèces envahissantes ou potentiellement envahissantes au Québec; leur présence varie selon la région ' +
      '(les observations à Montréal sont affichées sur la <a href="../map.html">carte</a>). ' +
      'Le Québec désigne aussi 26 plantes prioritaires pour la lutte; cette désignation est distincte des niveaux de risque du catalogue.',
    'f.aria': 'Filtrer les espèces', 'f.search': 'Rechercher une espèce…',
    'f.risk': 'Risque', 'f.allRisk': 'Tous les niveaux de risque',
    'risk.high': 'Risque élevé', 'risk.moderate': 'Risque modéré', 'risk.low': 'Risque faible',
    'risk.watchFilter': 'Risque indéterminé (espèces à surveiller)',
    'f.riskInfo': 'Que signifient ces niveaux de risque?',
    'f.statusPrefix': '', 'f.status': 'Statut', 'f.allStatus': 'Tous les statuts',
    'pres.Established': 'Établie', 'pres.Absent': 'Absente', 'pres.Single observation': 'Observation ponctuelle',
    'f.statusInfo': 'Que signifie le statut au Québec?',
    'f.rank': 'Rang', 'f.allRank': 'Tous les rangs',
    'rank.species': 'Espèces', 'rank.hybrid': 'Hybrides', 'rank.subspecies': 'Sous-espèces', 'rank.genus': 'Genres (spp.)',
    'f.sort': 'Trier', 'f.sortAria': 'Trier les espèces par',
    'sort.default': 'Niveau de risque', 'sort.obsDesc': 'Observations : décroissant', 'sort.obsAsc': 'Observations : croissant',
    'sort.projDesc': 'Projets : décroissant', 'sort.projAsc': 'Projets : croissant',
    'f.priority': 'Espèces prioritaires<span class="hide-phone"> seulement</span>',
    'f.reset': 'Réinitialiser',
    'sum.all': 'Tous', 'sum.selected': function (n) { return n + (n > 1 ? ' choisis' : ' choisi'); },
    'pp.title': 'Projets et initiatives', 'tax.title': 'Classification scientifique', 'common.close': 'Fermer',
    'footer': 'Liste des espèces basée sur la <em>Liste des espèces exotiques envahissantes</em> du Québec. ' +
      'Classifications tirées de Wikipédia; descriptions tirées de Wikipédia en français lorsqu’elles existent.',
    'tier.high': 'Risque élevé', 'tier.moderate': 'Risque modéré', 'tier.low': 'Risque faible',
    'tier.watch': 'Risque indéterminé – espèces à surveiller',
    'card.addPhoto': 'photo à venir',
    'list.count': function (n, total) { return n + ' sur ' + total + ' espèces'; },
    'list.empty': 'Aucune espèce ne correspond à ces filtres.',
    'card.ban': 'Culture et vente interdites (REFEE)', 'card.noDesc': 'Description à venir.',
    'card.unknownOnly': 'Précision inconnue seulement', 'card.viewMap': 'Voir sur la carte',
    'card.noRecords': 'Aucune observation à Montréal', 'card.notOnMap': 'Absente de la carte',
    'card.viewProjects': 'Voir les projets et initiatives', 'card.noProjectsTip': 'Aucun projet pour l’instant',
    'card.noProjects': 'Aucun projet répertorié',
    'card.qc': 'Québec : ', 'card.priorityTip': 'L’une des 26 espèces prioritaires du Québec', 'card.priority': 'Prioritaire au Québec',
    'card.taxonomy': 'Voir la classification scientifique', 'card.wiki': 'Wikipédia ↗',
    'tax.Kingdom': 'Règne', 'tax.Clade': 'Clade', 'tax.Division': 'Division', 'tax.Class': 'Classe',
    'tax.Order': 'Ordre', 'tax.Family': 'Famille', 'tax.Genus': 'Genre', 'tax.Species': 'Espèce',
    'tax.values': {
      Tracheophytes: 'Trachéophytes', Angiosperms: 'Angiospermes', Gymnosperms: 'Gymnospermes',
      Eudicots: 'Eudicotylédones', Monocots: 'Monocotylédones', Commelinids: 'Commélinidées',
      Rosids: 'Rosidées', Asterids: 'Astéridées', 'Core eudicots': 'Eudicotylédones vraies'
    },
    'tax.mapTip': function (n) { return 'Voir les ' + n + ' observations de ce groupe sur la carte'; },
    'tax.mapHint': 'Cliquez sur un groupe pour voir toutes ses observations sur la carte.',
    'pp.none': 'Aucun projet ni initiative répertorié pour cette espèce pour l’instant.',
    'pp.details': 'Détails du projet ↗', 'pp.update': 'Mise à jour du projet ↗',
    'pp.sites': 'Sites :', 'pp.work': 'Travaux :', 'pp.untitled': 'Projet sans titre', 'pp.more': 'Détails du projet',
    'search.none': 'Aucun résultat'
  },
  en: {
    'page.title': 'Species Catalog — Invasive Plant Species in Montreal',
    'nav.brand': 'Invasive Plant Species in Montreal', 'nav.home': 'Home', 'nav.map': 'Map',
    'nav.catalog': 'Species Catalog', 'nav.projects': 'Projects', 'nav.about': 'About', 'nav.lang': 'Language',
    'head.title': 'Invasive species of Québec',
    'head.source': 'Species list from the <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes-animales/liste-especes#note3" target="_blank" rel="noopener noreferrer">Québec Ministère de l’Environnement</a>. ' +
      'These are invasive or potentially invasive species in Québec; presence varies by region ' +
      '(observations in Montréal are shown on the <a href="../map.html">map</a>). ' +
      'Québec also identifies 26 priority plant species for control; this designation is separate from the catalog’s risk levels.',
    'f.aria': 'Filter species', 'f.search': 'Search species…',
    'f.risk': 'Risk', 'f.allRisk': 'All risk tiers',
    'risk.high': 'High risk', 'risk.moderate': 'Moderate risk', 'risk.low': 'Low risk',
    'risk.watchFilter': 'Undetermined risk (species to watch)',
    'f.riskInfo': 'What do these risk levels mean?',
    'f.statusPrefix': 'Québec ', 'f.status': 'Status', 'f.allStatus': 'All statuses',
    'pres.Established': 'Established', 'pres.Absent': 'Absent', 'pres.Single observation': 'Occasional observation',
    'f.statusInfo': 'What does the Québec status mean?',
    'f.rank': 'Rank', 'f.allRank': 'All ranks',
    'rank.species': 'Species', 'rank.hybrid': 'Hybrids', 'rank.subspecies': 'Subspecies', 'rank.genus': 'Genus (spp.)',
    'f.sort': 'Sort', 'f.sortAria': 'Sort species by',
    'sort.default': 'Risk tier', 'sort.obsDesc': 'Observations: high to low', 'sort.obsAsc': 'Observations: low to high',
    'sort.projDesc': 'Projects: high to low', 'sort.projAsc': 'Projects: low to high',
    'f.priority': 'Priority<span class="hide-phone"> species</span> only',
    'f.reset': 'Reset',
    'sum.all': 'All', 'sum.selected': function (n) { return n + ' selected'; },
    'pp.title': 'Projects & initiatives', 'tax.title': 'Scientific classification', 'common.close': 'Close',
    'footer': 'Species list based on Québec’s <em>Liste des espèces exotiques envahissantes</em>. Classifications and descriptions from Wikipedia.',
    'tier.high': 'High risk', 'tier.moderate': 'Moderate risk', 'tier.low': 'Low risk',
    'tier.watch': 'Undetermined risk — species to watch',
    'card.addPhoto': 'add photo',
    'list.count': function (n, total) { return n + ' of ' + total + ' species'; },
    'list.empty': 'No species match these filters.',
    'card.ban': 'Cultivation & sale prohibited (REFEE)', 'card.noDesc': 'Description coming soon.',
    'card.unknownOnly': 'Unknown accuracy only', 'card.viewMap': 'View in map',
    'card.noRecords': 'No records in Montréal', 'card.notOnMap': 'Not on map',
    'card.viewProjects': 'View projects & initiatives', 'card.noProjectsTip': 'No projects yet',
    'card.noProjects': 'No projects recorded',
    'card.qc': 'Québec: ', 'card.priorityTip': '1 of Québec’s 26 priority species', 'card.priority': 'Québec priority',
    'card.taxonomy': 'View scientific classification', 'card.wiki': 'Wikipedia ↗',
    'tax.Kingdom': 'Kingdom', 'tax.Clade': 'Clade', 'tax.Division': 'Division', 'tax.Class': 'Class',
    'tax.Order': 'Order', 'tax.Family': 'Family', 'tax.Genus': 'Genus', 'tax.Species': 'Species',
    'tax.values': {},
    'tax.mapTip': function (n) { return 'Show the ' + n + ' records in this group on the map'; },
    'tax.mapHint': 'Click a group to see all of its records on the map.',
    'pp.none': 'No projects or initiatives recorded for this species yet.',
    'pp.details': 'Original project details ↗', 'pp.update': 'Project update ↗',
    'pp.sites': 'Sites:', 'pp.work': 'Work:', 'pp.untitled': 'Untitled project', 'pp.more': 'Project details',
    'search.none': 'No matches'
  }
};
function ct(key) { return pt.apply(null, [CATALOG_TEXT].concat(Array.prototype.slice.call(arguments))); }
applyPageText(CATALOG_TEXT);

// ============================================================
// A. SPECIES DATA — the species list (tier, names, photo, taxonomy) lives in
//    species-data.js, loaded before this file; SPECIES is defined there.
// ============================================================

SPECIES.forEach(function (species) {
  species.priority = PRIORITY_SPECIES.has(species.sci);
  // French page: French common name and description where we have them
  species.common_en = species.common;
  if (PAGE_LANG === 'fr') {
    if (species.common_fr) species.common = species.common_fr;
    if (species.desc_fr) species.desc = species.desc_fr;
  }
});


// ============================================================
// B. OBSERVATION COUNTS — auto-loaded from the two GeoJSON files
// ============================================================
const OBS_COUNTS = {};

// ---- B1. Photo licenses, keyed by iNaturalist observation id ----
const PHOTO_LICENSES = {};
const LICENSE_URLS = {
  'CC0':         'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC-BY':       'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-SA':    'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC-BY-ND':    'https://creativecommons.org/licenses/by-nd/4.0/',
  'CC-BY-NC':    'https://creativecommons.org/licenses/by-nc/4.0/',
  'CC-BY-NC-SA': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  'CC-BY-NC-ND': 'https://creativecommons.org/licenses/by-nc-nd/4.0/'
};

// License for a catalog photo, only if it is the same photo as the observation's
function photoLicenseFor(s) {
  const obs = /\/observations\/(\d+)/.exec(s.photoCreditUrl || '');
  const photo = /\/photos\/(\d+)\//.exec(s.photo || '');
  if (!obs || !photo) return null;
  const lic = PHOTO_LICENSES[obs[1]];
  let code;
  if (lic && lic.photoId === photo[1]) code = String(lic.code).toUpperCase();
  else if (s.photoLicense) code = String(s.photoLicense).toUpperCase();   // set by hand for photos not on the map
  else return null;
  return {
    label: code === 'CC0' ? 'CC0' : code.replace(/^CC-/, 'CC '),   // "CC-BY-NC" -> "CC BY-NC"
    url: LICENSE_URLS[code] || ''
  };
}

function normLatin(s) {
  return (s || '').toLowerCase().trim()
    .replace(/\s+(var\.|subsp\.|f\.|forma)\s+\S+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function bumpCount(sci, key) {
  if (!sci) return;
  if (!OBS_COUNTS[sci]) OBS_COUNTS[sci] = { inat: 0, sentinel: 0, unknownAcc: 0 };
  OBS_COUNTS[sci][key]++;
}

Promise.all([
  fetch('../data/places.geojson').then(function (r) { return r.json(); }).catch(function () { return { features: [] }; }),
  fetch('../data/sentinel_wgs84.geojson').then(function (r) { return r.json(); }).catch(function () { return { features: [] }; })
]).then(function (results) {
  var inat = results[0];
  var sent = results[1];

  // Photo licenses for the catalog photos (they come from these observations)
  (inat.features || []).forEach(function (f) {
    var p = f.properties || {};
    if (!p.id || !p.photo_license || !p.image_url) return;
    var m = /\/photos\/(\d+)\//.exec(p.image_url);
    PHOTO_LICENSES[String(p.id)] = { code: p.photo_license, photoId: m ? m[1] : null };
  });

  var byNorm = {};
  SPECIES.forEach(function (s) { byNorm[normLatin(s.sci)] = s.sci; });
  byNorm[normLatin('Phragmites australis australis')] = 'Phragmites australis subsp. australis';

  var byBinomial = {};
  SPECIES.forEach(function (s) {
    var b = normLatin(s.sci).split(' ').slice(0, 2).join(' ');
    if (!byBinomial[b]) byBinomial[b] = s.sci;
  });
  // Catalog name for a raw Latin name; falls back to genus + species so
  // subspecies records ("Lamium galeobdolon argentatum") count toward their entry.
  function catalogSci(raw) {
    return byNorm[normLatin(raw)] ||
      byBinomial[normLatin(raw).split(' ').slice(0, 2).join(' ')] || null;
  }

  (inat.features || []).forEach(function (f) {
    // Skip obscured-coordinate records, matching the map
    var obscured = f.properties.coordinates_obscured;
    if (obscured === true || obscured === 'true' || obscured === 'True') return;
    // …and records whose license doesn't allow reuse, also matching the map
    // (app.js hasReusableObservationLicense), so counts here equal dots there
    var lic = String(f.properties.license || '').trim().toLowerCase();
    if (lic === '' || lic === 'arr' || lic === 'all rights reserved') return;
    var raw = (f.properties.scientific_name || '').trim();
    // Records without a recorded accuracy are hidden on the map by default,
    // so count them separately from the normal iNaturalist count
    var pa = f.properties.positional_accuracy, ppa = f.properties.public_positional_accuracy;
    var unknownAcc = (pa === null || pa === undefined || pa === '') &&
                     (ppa === null || ppa === undefined || ppa === '');
    bumpCount(catalogSci(raw) || raw, unknownAcc ? 'unknownAcc' : 'inat');
  });

  (sent.features || []).forEach(function (f) {
    var raw = (f.properties.scientific_name || f.properties['Nom_espece_latin'] || '').trim();
    var key = catalogSci(raw);
    if (key) bumpCount(key, 'sentinel');
  });

  if (typeof render === 'function') render();
}).catch(function (err) {
  console.error('Could not load observation counts:', err);
});


// ============================================================
// C. TIER METADATA + PROJECTS — tier labels and per-species projects
// ============================================================
const TIER_META = {
  high: { label: ct('tier.high'), className: 'tier-high' },
  moderate: { label: ct('tier.moderate'), className: 'tier-moderate' },
  low: { label: ct('tier.low'), className: 'tier-low' },
  watch:    { label: ct('tier.watch'), className: 'tier-watch' }
};

let projectRecords = [];

function projectsFor(s) {
  return projectRecords.filter(function (project) {
    const species = project.properties && project.properties.species;
    return Array.isArray(species) && species.some(function (item) {
      return item && normLatin(item.scientific) === normLatin(s.sci);
    });
  });
}

fetch('../data/projects.geojson')
  .then(function (response) {
    if (!response.ok) throw new Error('HTTP ' + response.status + ' loading projects.geojson');
    return response.json();
  })
  .then(function (data) {
    if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
      throw new Error('projects.geojson must be a GeoJSON FeatureCollection');
    }
    projectRecords = data.features.filter(function (feature) {
      return feature && feature.type === 'Feature' && feature.properties;
    });
    render();
  })
  .catch(function (err) {
    console.error('Could not load catalog project data:', err);
  });


// ============================================================
// D. DOM HANDLES — the elements the script talks to
// ============================================================
const listEl   = document.getElementById('species-list');
const countEl  = document.getElementById('species-count');

const taxPanel = document.getElementById('taxonomy-panel');
const taxBody  = document.getElementById('tax-body');
const taxClose = document.getElementById('tax-close');

const projPanel = document.getElementById('projects-panel');
const projBody  = document.getElementById('pp-body');
const projClose = document.getElementById('pp-close');


// ============================================================
// E. FILTER STATE — the single source of truth for catalog filters
// ============================================================
const catFilters = {
  search: '',
  tier: new Set(),
  presence: new Set(),
  rank: new Set(),
  priorityOnly: false,
  sort: 'default'
};


// ============================================================
// F. HELPERS — initials, escaping, photo + counts, rank detection
// ============================================================
function initialsFor(s) {
  const source = s.common || s.sci || '?';
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, '&quot;');
}

// ---- F1. Photo (or placeholder with tier colour) ----
function renderPhoto(s) {
  const hasPhoto = typeof s.photo === 'string' && s.photo.length > 0;
  const license  = hasPhoto ? photoLicenseFor(s) : null;
  const credit   = (s.photoCredit || '') + (s.photoCredit && license ? ' · ' + license.label : '');
  const creditEl = credit
    ? (s.photoCreditUrl
        ? '<a class="species-credit" href="' + s.photoCreditUrl +
          '" target="_blank" rel="noopener noreferrer">' + credit + '</a>'
        : '<span class="species-credit">' + credit + '</span>')
    : '';

  if (!hasPhoto) {
    const meta = TIER_META[s.tier];
    return (
      '<div class="species-photo species-photo-placeholder ' + meta.className + '">' +
        '<span class="spp-initials">' + initialsFor(s) + '</span>' +
        '<span class="spp-hint">' + ct('card.addPhoto') + '</span>' +
        creditEl +
      '</div>'
    );
  }

  return (
    '<div class="species-photo">' +
      '<img class="species-photo-zoom" src="' + s.photo + '" data-full="' + escapeAttr(s.photo) + '"' +
        ' data-caption="' + escapeAttr(s.common + (s.photoCredit ? ' — ' + s.photoCredit.replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]*>/g, '') : '')) + '"' +
        (license ? ' data-license="' + escapeAttr(license.label) + '" data-license-url="' + escapeAttr(license.url) + '"' : '') +
        ' alt="' + escapeAttr(s.common) + '" loading="lazy" tabindex="0" role="button"' +
        ' />' +
      creditEl +
    '</div>'
  );
}

// ---- F2. Counts (iNat + Sentinelle pills) ----
function renderCounts(s) {
  const c = OBS_COUNTS[s.sci];
  if (!c || (c.inat === 0 && c.sentinel === 0)) return '';

  function fmt(n) {
    if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k';
    return String(n);
  }

  const inatPart = c.inat > 0
    ? '<span class="species-count-pill" title="iNaturalist">' +
        '<span class="sc-dot sc-dot-inat"></span>' + fmt(c.inat) +
      '</span>'
    : '';
  const sentPart = c.sentinel > 0
    ? '<span class="species-count-pill" title="Sentinelle">' +
        '<span class="sc-dot sc-dot-sentinel"></span>' + fmt(c.sentinel) +
      '</span>'
    : '';

  return '<div class="species-counts">' + inatPart + sentPart + '</div>';
}

function observationTotal(s) {
  const counts = OBS_COUNTS[s.sci];
  return counts ? counts.inat + counts.sentinel : 0;
}

// ---- F3. Rank detection (species / hybrid / subspecies / genus) ----
function rankOf(s) {
  if (s.rank) return s.rank;
  const sci = (s.sci || '').toLowerCase();
  if (sci.indexOf('×') !== -1 || sci.indexOf(' x ') !== -1) return 'hybrid';
  if (sci.indexOf('subsp.') !== -1)                         return 'subspecies';
  if (sci.indexOf('spp.')   !== -1)                         return 'genus';
  return 'species';
}

function normalizeSearchText(text) {
  return (text || '').toLowerCase().replace(/×/g, 'x');
}


// ============================================================
// G. render() — THE MAIN RENDER LOOP
//    Filters SPECIES, sorts by tier, and rebuilds the whole list.
//    This is the function that "rebuilds every card from scratch".
// ============================================================
function render() {
  const q     = normalizeSearchText(catFilters.search).trim();
  const tiers = catFilters.tier;
  const pres  = catFilters.presence;
  const ranks = catFilters.rank;

  const filtered = SPECIES.filter(function (s) {
    if (catFilters.priorityOnly && !s.priority) return false;
    if (tiers.size && !tiers.has(s.tier)) return false;
    if (pres.size  && !pres.has(s.presence)) return false;
    if (ranks.size) {
      const r = rankOf(s);
      if (!ranks.has(r)) return false;
    }
    if (q) {
      const hay = normalizeSearchText(s.common + ' ' + (s.common_en || '') + ' ' + (s.common_fr || '') + ' ' + s.sci);
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  const tierOrder = { high: 0, moderate: 1, low: 2, watch: 3 };
  filtered.sort(function (a, b) {
    if (catFilters.sort !== 'default') {
      const sortByObservations = catFilters.sort.indexOf('observations-') === 0;
      const direction = catFilters.sort.endsWith('-asc') ? 1 : -1;
      const countA = sortByObservations ? observationTotal(a) : projectsFor(a).length;
      const countB = sortByObservations ? observationTotal(b) : projectsFor(b).length;
      if (countA !== countB) return (countA - countB) * direction;
    }

    const d = tierOrder[a.tier] - tierOrder[b.tier];
    return d !== 0 ? d : a.common.localeCompare(b.common);
  });

  countEl.textContent = ct('list.count', filtered.length, SPECIES.length);

  if (!filtered.length) {
    listEl.innerHTML = '<p class="species-empty">' + ct('list.empty') + '</p>';
    return;
  }

  let html = '';
  let currentTier = null;
  filtered.forEach(function (s) {
    if (catFilters.sort === 'default' && s.tier !== currentTier) {
      currentTier = s.tier;
      const meta = TIER_META[s.tier];
      html += '<h2 class="species-tier-heading ' + meta.className + '">' + meta.label +
        '</h2>';
    }
    html += renderCard(s);
  });
  listEl.innerHTML = html;

  // ---- G1. Rewire the buttons on the freshly built cards ----
  listEl.querySelectorAll('.species-tax-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      showTaxonomy(SPECIES[idx]);
    });
  });
  listEl.querySelectorAll('.species-project-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      showProjects(SPECIES[idx]);
    });
  });
}


// ============================================================
// H. renderCard(s) — ONE CARD'S HTML
// ============================================================
function renderCard(s) {
  const idx     = SPECIES.indexOf(s);
  // French page: the French Wikipedia article when there is one
  const wikiUrl = PAGE_LANG === 'fr' && s.wiki_fr
    ? 'https://fr.wikipedia.org/wiki/' + encodeURIComponent(s.wiki_fr.replace(/ /g, '_'))
    : 'https://en.wikipedia.org/wiki/' + s.wiki;
  const meta    = TIER_META[s.tier];
  const projs   = projectsFor(s);
  const hasProj = projs.length > 0;

  const presenceLabel = ct('pres.' + s.presence);

  const banPill = s.ban
    ? '<button type="button" class="pill pill-ban" data-info="refee">' + escapeHtml(ct('card.ban')) + '</button>'
    : '';

  const descHtml = s.desc
    ? '<p class="species-desc">' + s.desc + '</p>'
    : '<p class="species-desc species-desc-empty">' + ct('card.noDesc') + '</p>';

  const counts = OBS_COUNTS[s.sci];
  const hasObs = counts && (counts.inat > 0 || counts.sentinel > 0 || counts.unknownAcc > 0);
  // Only unknown-accuracy records: open the map with that option already on
  const onlyUnknown = hasObs && counts.inat === 0 && counts.sentinel === 0;
  // Only Sentinelle records: open the map with the Sentinelle layer on
  const onlySentinel = hasObs && counts.inat === 0 && !counts.unknownAcc && counts.sentinel > 0;
  const mapBtn = hasObs
    ? '<a class="species-map-btn" href="../map.html?species=' + encodeURIComponent(s.sci) +
        (onlyUnknown ? '&accuracy=all' : '') + (onlySentinel ? '&source=sentinel' : '') + '"' +
        (onlyUnknown ? ' title="' + escapeAttr(ct('card.unknownOnly')) + '"' : '') + '>' + ct('card.viewMap') + '</a>'
    : '<span class="species-map-btn is-empty" title="' + escapeAttr(ct('card.noRecords')) + '">' + ct('card.notOnMap') + '</span>';

  const projectBtn = hasProj
    ? '<button class="species-project-btn" data-idx="' + idx + '" type="button">' +
        escapeHtml(ct('card.viewProjects')) + ' <span class="spb-count">' + projs.length + '</span>' +
      '</button>'
    : '<button class="species-project-btn is-empty" type="button" disabled ' +
        'title="' + escapeAttr(ct('card.noProjectsTip')) + '">' +
        ct('card.noProjects') +
      '</button>';

  return (
    '<article class="species-card">' +
      renderPhoto(s) +
      renderCounts(s) +
      '<div class="species-body">' +
        '<div class="species-card-head">' +
          '<h3 class="species-name">' + s.common + '</h3>' +
          '<button type="button" class="species-tier-badge ' + meta.className + '" data-info="risk">' + meta.label + '</button>' +
        '</div>' +
        '<p class="species-sci"><em>' + s.sci + '</em></p>' +
        '<div class="species-pills">' +
          '<button type="button" class="pill pill-status" data-info="presence">' + ct('card.qc') + presenceLabel + '</button>' +
          (s.priority
            ? '<button type="button" class="pill pill-priority" data-info="priority" title="' + escapeAttr(ct('card.priorityTip')) + '">' + ct('card.priority') + '</button>'
            : '') +
          banPill +
        '</div>' +
        descHtml +
        '<div class="species-actions">' +
          mapBtn +
          '<button class="species-tax-btn" data-idx="' + idx + '" type="button">' + ct('card.taxonomy') + '</button>' +
          projectBtn +
          '<a class="species-wiki" href="' + wikiUrl + '" target="_blank" rel="noopener noreferrer">' + ct('card.wiki') + '</a>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}


// ============================================================
// I. TAXONOMY PANEL — "View scientific classification"
// ============================================================
const TAX_ROWS = [
  ['Kingdom',  'kingdom'],
  ['Clade',    'clade'],
  ['Clade',    'clade2'],
  ['Clade',    'clade3'],
  ['Clade',    'clade4'],
  ['Division', 'division'],
  ['Class',    'class'],
  ['Order',    'order'],
  ['Family',   'family'],
  ['Genus',    'genus'],
  ['Species',  'species']
];

// Taxonomy rows that can open the map filtered to that whole group
// (same groups as the map's species search; app.js applyRequestedTaxon).
// Kingdom / Tracheophytes cover nearly everything, and the species row
// already has "View in map", so those stay plain text.
const TAX_MAP_LEVEL = { clade2: 'Group', clade3: 'Group', clade4: 'Group', class: 'Class', order: 'Order', family: 'Family', genus: 'Genus' };
const TAX_NOT_LINKED = { 'Core eudicots': true, Commelinids: true };
function inTaxon(sp, key, value) {
  const t = sp.tax || {};
  if (t[key] === value) return true;
  // the map counts grasses and relatives ("Commelinids") as monocots
  return key === 'clade3' && value === 'Monocots' && t.clade3 === 'Commelinids';
}
// iNaturalist records on the map for every catalog species in the taxon
function taxonRecordCount(key, value) {
  let n = 0;
  SPECIES.forEach(function (sp) {
    if (!inTaxon(sp, key, value)) return;
    const c = OBS_COUNTS[sp.sci];
    if (c) n += c.inat;
  });
  return n;
}

function showTaxonomy(s) {
  projPanel.hidden = true;
  const header = '<div class="tax-species">' +
      '<div class="tax-common">' + s.common + '</div>' +
      '<div class="tax-sci"><em>' + s.sci + '</em></div>' +
    '</div>';

  let rows = '';
  const t = s.tax || {};
  TAX_ROWS.forEach(function (pair) {
    const label = ct('tax.' + pair[0]);
    const key   = pair[1];
    const value = t[key];
    if (!value) return;
    const italic = (key === 'genus' || key === 'species');
    const shown = ct('tax.values')[value] || value;   // clade names in French where they differ
    let valueHtml = italic ? '<em>' + value + '</em>' : shown;
    // Clickable when the group has records in Montréal: opens the map filtered to it
    const level = TAX_MAP_LEVEL[key];
    if (level && !TAX_NOT_LINKED[value]) {
      const n = taxonRecordCount(key, value);
      if (n > 0) {
        valueHtml = '<a class="tax-link" href="../map.html?taxon=' + encodeURIComponent(level + ':' + value) + '" ' +
          'title="' + escapeAttr(ct('tax.mapTip', pfmt(n))) + '">' + valueHtml + '</a>';   // count in the tooltip only
      }
    }

    rows += '<div class="tax-row">' +
              '<span class="tax-label">' + label + '</span>' +
              '<span class="tax-value">' + valueHtml + '</span>' +
            '</div>';
  });

  taxBody.innerHTML = header + '<div class="tax-rows">' + rows + '</div>' +
    (rows.indexOf('tax-link') !== -1 ? '<p class="tax-hint">' + ct('tax.mapHint') + '</p>' : '');
  taxPanel.hidden = false;

  markActiveCard(s);
  revealPanel(taxPanel);
}


// ============================================================
// J. PROJECTS PANEL — "View projects & initiatives"
// ============================================================
function showProjects(s) {
  const projs = projectsFor(s);

  let html = '<div class="pp-species">' +
      '<div class="pp-common">' + s.common + '</div>' +
      '<div class="pp-sci"><em>' + s.sci + '</em></div>' +
    '</div>';

  if (!projs.length) {
    html += '<p class="pp-empty">' + ct('pp.none') + '</p>';
  } else {
    html += '<ul class="pp-list">';
    projs.forEach(function (project) {
      const p = localizedProject(project.properties, PAGE_LANG);   // French fields when in French
      const org = p.organization ? '<span class="pp-org">' + escapeHtml(p.organization) +
        (p.year ? ' · ' + escapeHtml(p.year) : '') + '</span>' : '';
      let links = '';
      if (p.project_url && /^https?:\/\//i.test(p.project_url)) {
        links += '<a class="pp-link" href="' + escapeAttr(p.project_url) +
          '" target="_blank" rel="noopener noreferrer">' + ct('pp.details') + '</a>';
      }
      if (p.source_url && /^https?:\/\//i.test(p.source_url)) {
        links += '<a class="pp-link" href="' + escapeAttr(p.source_url) +
          '" target="_blank" rel="noopener noreferrer">' + ct('pp.update') + '</a>';
      }
      const details = [];
      if (p.project_area) details.push('<div class="pp-detail"><strong>' + ct('pp.sites') + '</strong> ' + escapeHtml(p.project_area) + '</div>');
      if (Array.isArray(p.actions) && p.actions.length) {
        details.push('<div class="pp-detail"><strong>' + ct('pp.work') + '</strong><ul>' +
          p.actions.map(function (action) { return '<li>' + escapeHtml(action) + '</li>'; }).join('') +
          '</ul></div>');
      }
      html += '<li class="pp-item">' +
                '<div class="pp-item-head">' +
                  '<span class="pp-item-name">' + escapeHtml(p.name || ct('pp.untitled')) + '</span>' +
                  org +
                '</div>' +
                (p.description ? '<p class="pp-description">' + escapeHtml(p.description) + '</p>' : '') +
                (details.length ? '<details class="pp-more"><summary>' + ct('pp.more') + '</summary>' + details.join('') + '</details>' : '') +
                (links ? '<div class="pp-links">' + links + '</div>' : '') +
              '</li>';
    });
    html += '</ul>';
  }

  projBody.innerHTML = html;
  taxPanel.hidden = true;
  projPanel.hidden = false;

  markActiveCard(s);
  revealPanel(projPanel);
}


// On phones the list and the open panel sit side by side (see .has-panel in
// style.css), so the panel stays next to the card instead of jumping to the bottom.
const layoutEl = document.querySelector('.species-layout');
const PHONE_QUERY = window.matchMedia('(max-width: 999px)');
function syncLayoutPanelState() {
  if (!layoutEl) return;
  layoutEl.classList.toggle('has-panel', !taxPanel.hidden || !projPanel.hidden);
}
function revealPanel(panel) {
  syncLayoutPanelState();
  panel.scrollTop = 0;
  // Reset any offset from a previous selection
  taxPanel.style.marginTop = '';
  projPanel.style.marginTop = '';

  if (!PHONE_QUERY.matches) return;   // desktop: fixed side panel, nothing to do

  // Line the panel up with the selected card (cards re-flow narrower once the
  // panel column appears, so measure after the layout change).
  const card = listEl.querySelector('.species-card.active');
  if (!card || !layoutEl) return;
  requestAnimationFrame(function () {
    const layoutTop = layoutEl.getBoundingClientRect().top;
    const cardTop = card.getBoundingClientRect().top - layoutTop;
    // Don't let the panel hang past the end of the list
    const maxTop = Math.max(0, listEl.offsetHeight - panel.offsetHeight);
    panel.style.marginTop = Math.min(cardTop, maxTop) + 'px';
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}


// ============================================================
// K. CARD ACTIVE HIGHLIGHT — mark the card whose panel is open
// ============================================================
function markActiveCard(s) {
  listEl.querySelectorAll('.species-card').forEach(function (c) {
    c.classList.remove('active');
    const h = c.querySelector('.species-name');
    if (h && h.textContent === s.common) c.classList.add('active');
  });
}


// ============================================================
// L. PANEL CLOSE BUTTONS — taxonomy + projects
// ============================================================
if (taxClose) {
  taxClose.addEventListener('click', function () {
    taxPanel.hidden = true;
    taxPanel.style.marginTop = '';
    syncLayoutPanelState();
    listEl.querySelectorAll('.species-card').forEach(function (c) {
      c.classList.remove('active');
    });
  });
}

if (projClose) {
  projClose.addEventListener('click', function () {
    projPanel.hidden = true;
    projPanel.style.marginTop = '';
    syncLayoutPanelState();
    listEl.querySelectorAll('.species-card').forEach(function (c) {
      c.classList.remove('active');
    });
  });
}


// ============================================================
// M. FILTER UI POPOVERS — open/close behaviour for the filter bar
// ============================================================
function closeAllPopovers() {
  document.querySelectorAll('.fp-panel').forEach(function (p) { p.hidden = true; });
  document.querySelectorAll('.fp-btn').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  hideSearchSuggest();
}

document.querySelectorAll('.fp').forEach(function (wrap) {
  const btn   = wrap.querySelector('.fp-btn');
  const panel = wrap.querySelector('.fp-panel');
  if (!btn || !panel) return;
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    const wasOpen = !panel.hidden;
    closeAllPopovers();
    if (!wasOpen) { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
  });
  panel.addEventListener('click', function (e) { e.stopPropagation(); });
});

document.addEventListener('click', closeAllPopovers);
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeAllPopovers();
});


// ============================================================
// N. POPOVER CHECKBOXES — tier / presence / rank
// ============================================================
function bindPopoverChecks(selector, setRef, syncFn, updateFn) {
  document.querySelectorAll(selector).forEach(function (cb) {
    cb.addEventListener('change', function () {
      const v = cb.getAttribute('data-value');
      if (cb.checked) setRef.add(v);
      else setRef.delete(v);
      if (syncFn) syncFn();
      if (updateFn) updateFn();
      render();
    });
  });
}

// ---- N1. Tier filter ----
bindPopoverChecks(
  '#cf-tier-list input[data-value]',
  catFilters.tier,
  function () {
    const all = document.getElementById('cf-tier-all');
    const boxes = document.querySelectorAll('#cf-tier-list input[data-value]');
    const checked = Array.from(boxes).filter(function (b) { return b.checked; }).length;
    if (all) all.checked = boxes.length > 0 && checked === boxes.length;
  },
  updateCatSummaries
);

const tierAll = document.getElementById('cf-tier-all');
if (tierAll) tierAll.addEventListener('change', function (e) {
  const on = e.target.checked;
  catFilters.tier.clear();
  document.querySelectorAll('#cf-tier-list input[data-value]').forEach(function (cb) {
    cb.checked = on;
    if (on) catFilters.tier.add(cb.getAttribute('data-value'));
  });
  updateCatSummaries();
  render();
});

// ---- N2. Presence filter ----
bindPopoverChecks(
  '#cf-presence-list input[data-value]',
  catFilters.presence,
  function () {
    const all = document.getElementById('cf-presence-all');
    const boxes = document.querySelectorAll('#cf-presence-list input[data-value]');
    const checked = Array.from(boxes).filter(function (b) { return b.checked; }).length;
    if (all) all.checked = boxes.length > 0 && checked === boxes.length;
  },
  updateCatSummaries
);

const presenceAll = document.getElementById('cf-presence-all');
if (presenceAll) presenceAll.addEventListener('change', function (e) {
  const on = e.target.checked;
  catFilters.presence.clear();
  document.querySelectorAll('#cf-presence-list input[data-value]').forEach(function (cb) {
    cb.checked = on;
    if (on) catFilters.presence.add(cb.getAttribute('data-value'));
  });
  updateCatSummaries();
  render();
});

// ---- N3. Rank filter ----
bindPopoverChecks(
  '#cf-rank-list input[data-value]',
  catFilters.rank,
  function () {
    const all = document.getElementById('cf-rank-all');
    const boxes = document.querySelectorAll('#cf-rank-list input[data-value]');
    const checked = Array.from(boxes).filter(function (b) { return b.checked; }).length;
    if (all) all.checked = boxes.length > 0 && checked === boxes.length;
  },
  updateCatSummaries
);

const rankAll = document.getElementById('cf-rank-all');
if (rankAll) rankAll.addEventListener('change', function (e) {
  const on = e.target.checked;
  catFilters.rank.clear();
  document.querySelectorAll('#cf-rank-list input[data-value]').forEach(function (cb) {
    cb.checked = on;
    if (on) catFilters.rank.add(cb.getAttribute('data-value'));
  });
  updateCatSummaries();
  render();
});


// ============================================================
// O. SUMMARIES — "All" / "N selected" labels on the filter buttons
// ============================================================
function updateCatSummaries() {
  const tierSum = document.getElementById('cf-tier-summary');
  if (tierSum) {
    const n = catFilters.tier.size;
    tierSum.textContent = n === 0 ? ct('sum.all') : ct('sum.selected', n);
    tierSum.classList.toggle('is-set', n > 0);
  }
  const presSum = document.getElementById('cf-presence-summary');
  if (presSum) {
    const n = catFilters.presence.size;
    presSum.textContent = n === 0 ? ct('sum.all') : ct('sum.selected', n);
    presSum.classList.toggle('is-set', n > 0);
  }
  const rankSum = document.getElementById('cf-rank-summary');
  if (rankSum) {
    const n = catFilters.rank.size;
    rankSum.textContent = n === 0 ? ct('sum.all') : ct('sum.selected', n);
    rankSum.classList.toggle('is-set', n > 0);
  }
}


// ============================================================
// P. LIVE SEARCH SUGGESTIONS — keyboard + click
// ============================================================
const searchInput = document.getElementById('species-search');
const sortSelect = document.getElementById('species-sort');
const priorityFilter = document.getElementById('cf-priority');
const suggestBox  = document.getElementById('species-search-suggest');
let suggestIndex  = -1;
const requestedSpeciesName = new URLSearchParams(window.location.search).get('species');
// Map data can use trinomials without a rank ("Phragmites australis australis"),
// so fall back to matching on genus + species.
function binomial(name) {
  return normLatin(name).split(' ').slice(0, 2).join(' ');
}
const requestedSpecies = requestedSpeciesName && (
  SPECIES.find(function (species) {
    return normLatin(species.sci) === normLatin(requestedSpeciesName) ||
      normalizeSearchText(species.common) === normalizeSearchText(requestedSpeciesName);
  }) ||
  SPECIES.find(function (species) {
    return binomial(species.sci) === binomial(requestedSpeciesName);
  })
);
if (requestedSpecies) {
  catFilters.search = requestedSpecies.common;
  searchInput.value = requestedSpecies.common;
}

if (sortSelect) {
  sortSelect.addEventListener('change', function () {
    catFilters.sort = sortSelect.value;
    render();
  });
}

if (priorityFilter) {
  priorityFilter.addEventListener('change', function () {
    catFilters.priorityOnly = priorityFilter.checked;
    render();
  });
}

function hideSearchSuggest() {
  if (suggestBox) suggestBox.hidden = true;
  suggestIndex = -1;
}

function showSearchSuggest(query) {
  if (!suggestBox) return;
  const q = normalizeSearchText(query).trim();
  if (!q) { hideSearchSuggest(); return; }

  const matches = SPECIES.filter(function (s) {
    return normalizeSearchText(s.common + ' ' + (s.common_en || '') + ' ' + (s.common_fr || '') + ' ' + s.sci).indexOf(q) !== -1;
  }).slice(0, 8);

  if (!matches.length) {
    suggestBox.innerHTML = '<div class="ss-empty">' + ct('search.none') + '</div>';
    suggestBox.hidden = false;
    return;
  }

  suggestBox.innerHTML = matches.map(function (s, i) {
    const meta = TIER_META[s.tier];
    return '<button type="button" class="ss-item' + (i === suggestIndex ? ' active' : '') + '" ' +
             'data-idx="' + SPECIES.indexOf(s) + '">' +
             '<span class="ss-common">' + escapeHtml(s.common) + '</span>' +
             '<span class="ss-sci"><em>' + escapeHtml(s.sci) + '</em></span>' +
             '<span class="ss-tier ' + meta.className + '">' + meta.label + '</span>' +
           '</button>';
  }).join('');
  suggestBox.hidden = false;

  suggestBox.querySelectorAll('.ss-item').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      const sp = SPECIES[idx];
      searchInput.value = sp.common;
      catFilters.search = sp.common;
      hideSearchSuggest();
      render();
    });
  });
}

if (searchInput) {
  searchInput.addEventListener('input', function (e) {
    catFilters.search = e.target.value;
    render();
    showSearchSuggest(e.target.value);
  });
  searchInput.addEventListener('focus', function () {
    if (searchInput.value.trim()) showSearchSuggest(searchInput.value);
  });
  searchInput.addEventListener('keydown', function (e) {
    if (suggestBox && !suggestBox.hidden) {
      const items = suggestBox.querySelectorAll('.ss-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        suggestIndex = Math.min(suggestIndex + 1, items.length - 1);
        items.forEach(function (it, i) { it.classList.toggle('active', i === suggestIndex); });
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        suggestIndex = Math.max(suggestIndex - 1, 0);
        items.forEach(function (it, i) { it.classList.toggle('active', i === suggestIndex); });
        return;
      }
      if (e.key === 'Enter' && suggestIndex >= 0 && items[suggestIndex]) {
        e.preventDefault();
        items[suggestIndex].click();
        return;
      }
      if (e.key === 'Escape') {
        hideSearchSuggest();
        return;
      }
    }
  });
}

document.addEventListener('click', function (e) {
  if (suggestBox && !suggestBox.hidden) {
    if (!suggestBox.contains(e.target) && e.target !== searchInput) hideSearchSuggest();
  }
});


// ============================================================
// Q. RESET — the Reset button clears every catalog filter
// ============================================================
const resetBtn = document.getElementById('cf-reset');
if (resetBtn) resetBtn.addEventListener('click', function () {
  catFilters.search = '';
  catFilters.tier.clear();
  catFilters.presence.clear();
  catFilters.rank.clear();
  catFilters.priorityOnly = false;
  catFilters.sort = 'default';

  document.querySelectorAll('#cf-tier-list input[data-value], #cf-presence-list input[data-value], #cf-rank-list input[data-value]').forEach(function (cb) {
    cb.checked = false;
  });
  const tAll = document.getElementById('cf-tier-all');
  const pAll = document.getElementById('cf-presence-all');
  const rAll = document.getElementById('cf-rank-all');
  if (tAll) tAll.checked = false;
  if (pAll) pAll.checked = false;
  if (rAll) rAll.checked = false;

  if (searchInput) searchInput.value = '';
  if (priorityFilter) priorityFilter.checked = false;
  if (sortSelect) sortSelect.value = 'default';
  hideSearchSuggest();

  updateCatSummaries();
  render();
});


// ============================================================
// R. INITIAL RENDER
// ============================================================
render();
updateCatSummaries();
if (requestedSpecies) {
  const speciesCard = Array.from(listEl.querySelectorAll('.species-card')).find(function (card) {
    const name = card.querySelector('.species-name');
    return name && name.textContent === requestedSpecies.common;
  });
  if (speciesCard) {
    speciesCard.classList.add('active');
    speciesCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// ============================================================
// S. LIGHTBOX — click a species photo → full-size image
//    (same look as the map's popup lightbox; styles in style.css)
// ============================================================
function openPhotoLightbox(img) {
  const full = img.getAttribute('data-full');
  if (!full) return;
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML =
    '<div class="lightbox-content"><img src="' + escapeAttr(full) + '" alt="">' +
    '<button class="lightbox-close" type="button" aria-label="' + escapeAttr(ct('common.close')) + '">×</button>' +
    '<div class="lightbox-caption"></div></div>';
  const captionEl = overlay.querySelector('.lightbox-caption');
  captionEl.textContent = img.getAttribute('data-caption') || '';
  const licenseLabel = img.getAttribute('data-license');
  if (licenseLabel) {
    captionEl.appendChild(document.createTextNode(' · '));
    const licenseUrl = img.getAttribute('data-license-url');
    const el = document.createElement(licenseUrl ? 'a' : 'span');
    el.textContent = licenseLabel;
    if (licenseUrl) {
      el.href = licenseUrl;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
    captionEl.appendChild(el);
  }
  const returnFocus = document.activeElement;
  function close() {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    if (returnFocus && returnFocus.focus) returnFocus.focus();
  }
  function onKey(ev) { if (ev.key === 'Escape') close(); }
  overlay.addEventListener('click', function (ev) {
    if (ev.target === overlay || ev.target.classList.contains('lightbox-close')) close();
  });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
  overlay.querySelector('.lightbox-close').focus();
}

document.addEventListener('click', function (e) {
  const img = e.target.closest('.species-photo-zoom');
  if (img) openPhotoLightbox(img);
});
document.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList &&
      e.target.classList.contains('species-photo-zoom')) {
    e.preventDefault();
    openPhotoLightbox(e.target);
  }
});
