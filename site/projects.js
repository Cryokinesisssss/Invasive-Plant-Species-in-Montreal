// ============================================================
// PROJECTS PAGE — every project & initiative as a filterable list
// ------------------------------------------------------------
// Reads the same data as the map: data/projects.geojson plus approved
// reader suggestions (site/remember.js). Each project's borough
// or city comes from its point (Turf point-in-polygon).
// ============================================================
// ============================================================
// LANGUAGE — this page's text in French and English (site/lang.js picks
// the language: French by default, same saved choice as the map).
// Species names in French come from species-data.js (common_fr).
// Project text in French comes from the *_fr fields (localizedProject in lang.js).
// ============================================================
const PROJECTS_TEXT = {
  fr: {
    'page.title': 'Projets et initiatives — Plantes envahissantes à Montréal',
    'nav.brand': 'Plantes envahissantes à Montréal', 'nav.home': 'Accueil', 'nav.map': 'Carte',
    'nav.catalog': 'Catalogue des espèces', 'nav.projects': 'Projets', 'nav.about': 'À propos', 'nav.lang': 'Langue',
    'head.title': 'Projets et initiatives',
    'head.lede': 'Actions locales contre les plantes envahissantes dans la région de Montréal, menées par la Ville, les arrondissements et des organismes locaux. Liste non exhaustive.',
    'head.learn': 'En savoir plus',
    'f.aria': 'Filtrer les projets', 'f.search': 'Rechercher un projet…',
    'f.place': 'Arrondissement / ville', 'f.placeAria': 'Arrondissement ou ville', 'f.allPlaces': 'Tous les secteurs',
    'f.species': 'Espèces', 'f.allSpecies': 'Toutes les espèces',
    'f.status': 'Statut', 'f.all': 'Tous', 'f.ongoing': 'En cours', 'f.past': 'Terminés',
    'f.reset': 'Réinitialiser',
    'footer': 'Projets vérifiés à la main à partir de leurs sources; les suggestions des lecteurs apparaissent après vérification. ' +
      'Vous en connaissez un? Utilisez « Suggérer un projet » sur la <a href="../map.html">carte</a>.',
    'marker.site': 'Site du projet', 'marker.area': 'Secteur du projet (approximatif)', 'marker.organization': 'Adresse de l’organisme',
    'place.Arrondissement': 'Arrondissement', 'place.Ville liée': 'Ville', 'place.outside': 'Hors de l’agglomération',
    'card.untitled': 'Projet sans titre', 'card.ongoing': 'En cours', 'card.past': 'Terminé',
    'card.community': 'Projet communautaire', 'card.species': 'Espèces visées', 'card.notSpecified': 'Non précisé',
    'card.speciesNotSpecified': '(espèce non précisée)', 'card.more': 'Sites du projet et travaux de restauration',
    'card.sites': 'Sites :', 'card.work': 'Travaux :', 'card.marker': 'Repère :',
    'card.reader': 'Suggéré par un lecteur et vérifié', 'card.map': 'Voir sur la carte',
    'card.details': 'Détails du projet ↗', 'card.update': 'Mise à jour du projet ↗',
    'count.all': function (n) { return n + ' projets'; },
    'count.some': function (n, total) { return n + ' sur ' + total + ' projets'; },
    'list.empty': 'Aucun projet ne correspond à ces filtres.', 'list.loading': 'Chargement des projets…',
    'list.error': 'Impossible de charger les projets. Réessayez plus tard.'
  },
  en: {
    'page.title': 'Projects & initiatives — Invasive Plant Species in Montreal',
    'nav.brand': 'Invasive Plant Species in Montreal', 'nav.home': 'Home', 'nav.map': 'Map',
    'nav.catalog': 'Species Catalog', 'nav.projects': 'Projects', 'nav.about': 'About', 'nav.lang': 'Language',
    'head.title': 'Projects & initiatives',
    'head.lede': 'Local work to control invasive plants in the Montréal area, by the city, boroughs and local organizations. Not a complete list.',
    'head.learn': 'Learn more',
    'f.aria': 'Filter projects', 'f.search': 'Search projects…',
    'f.place': 'Borough / City', 'f.placeAria': 'Borough or city', 'f.allPlaces': 'All places',
    'f.species': 'Species', 'f.allSpecies': 'All species',
    'f.status': 'Status', 'f.all': 'All', 'f.ongoing': 'Ongoing', 'f.past': 'Past',
    'f.reset': 'Reset',
    'footer': 'Projects checked by hand from their sources; reader suggestions appear after review. ' +
      'Know of one? Use “Suggest a project” on the <a href="../map.html">map</a>.',
    'marker.site': 'Project site', 'marker.area': 'Project area (approximate)', 'marker.organization': 'Organization address',
    'place.Arrondissement': 'Borough', 'place.Ville liée': 'City', 'place.outside': 'Outside the agglomeration',
    'card.untitled': 'Untitled project', 'card.ongoing': 'Ongoing', 'card.past': 'Past',
    'card.community': 'Community project', 'card.species': 'Associated species', 'card.notSpecified': 'Not specified',
    'card.speciesNotSpecified': '(species not specified)', 'card.more': 'Project sites and restoration work',
    'card.sites': 'Sites:', 'card.work': 'Work:', 'card.marker': 'Marker:',
    'card.reader': 'Suggested by a reader and reviewed', 'card.map': 'Show on map',
    'card.details': 'Original project details ↗', 'card.update': 'Project update ↗',
    'count.all': function (n) { return n + ' projects'; },
    'count.some': function (n, total) { return n + ' of ' + total + ' projects'; },
    'list.empty': 'No projects match these filters.', 'list.loading': 'Loading projects…',
    'list.error': 'Could not load the projects. Please try again later.'
  }
};
function pjt(key) { return pt.apply(null, [PROJECTS_TEXT].concat(Array.prototype.slice.call(arguments))); }
applyPageText(PROJECTS_TEXT);
// French species names by Latin name (from species-data.js)
const FR_NAME_BY_SCI = {};
if (typeof SPECIES !== 'undefined') SPECIES.forEach(function (s) {
  if (s.common_fr) FR_NAME_BY_SCI[String(s.sci).toLowerCase().split(' ').slice(0, 2).join(' ')] = s.common_fr;
});
function projectSpeciesName(s) {
  if (PAGE_LANG === 'fr' && s && s.scientific) {
    const fr = FR_NAME_BY_SCI[String(s.scientific).toLowerCase().split(' ').slice(0, 2).join(' ')];
    if (fr) return fr;
  }
  return s ? s.common : '';
}

(function () {
  const listEl = document.getElementById('pj-list');
  const countEl = document.getElementById('pj-count');
  const searchEl = document.getElementById('pj-search');
  const boroughEl = document.getElementById('pj-borough');
  const speciesEl = document.getElementById('pj-species');
  const statusEl = document.getElementById('pj-status');

  const MARKER_LABEL = {
    site: pjt('marker.site'),
    area: pjt('marker.area'),
    organization: pjt('marker.organization')
  };
  const TYPE_LABEL = { 'Arrondissement': 'Borough', 'Ville liée': 'City' };
  const NAME_EN = { 'Montréal': 'Montreal', 'Montréal-Est': 'Montreal East', 'Montréal-Ouest': 'Montreal West', 'Mont-Royal': 'Mount Royal' };
  const THIS_YEAR = new Date().getFullYear();

  let baseProjects = [];
  let readerProjects = [];
  let boundaries = null;

  // ---------- helpers ----------
  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }
  function isWebLink(u) { return typeof u === 'string' && /^https?:\/\//i.test(u); }

  function latinBinomial(name) {
    const parts = String(name || '').toLowerCase().replace(/×/g, ' x ').split(/\s+/)
      .filter(function (w) { return w && w !== 'x'; });
    if (!parts.length) return '';
    if (!parts[1] || parts[1] === 'spp.' || parts[1] === 'sp.') return parts[0];
    return parts[0] + ' ' + parts[1];
  }

  // Ongoing if the years say active / present / seasonal, or the last year is this year or later
  function statusOf(year) {
    const y = String(year || '').toLowerCase();
    if (/active|present|ongoing|seasonal/.test(y)) return 'ongoing';
    const years = y.match(/\b(19|20)\d{2}\b/g);
    if (!years) return '';
    return Number(years[years.length - 1]) >= THIS_YEAR ? 'ongoing' : 'past';
  }

  // Borough or city the project's point falls in
  function placeOf(feature) {
    const g = feature.geometry;
    if (!boundaries || !window.turf || !g || g.type !== 'Point') return null;
    const pt = turf.point(g.coordinates);
    const b = boundaries.features.find(function (f) { return turf.booleanPointInPolygon(pt, f); });
    if (!b) return { name: pjt('place.outside'), type: '' };
    const nom = (b.properties.NOM || '').trim();
    // French: official French names; English: the usual English ones
    return { name: PAGE_LANG === 'fr' ? nom : (NAME_EN[nom] || nom), type: (b.properties.TYPE || '').trim() ? pjt('place.' + (b.properties.TYPE || '').trim()) : '' };
  }

  function speciesKey(s) {
    if (!s) return '';
    if (s.unspecified || !s.scientific) return 'common:' + String(s.common || '').toLowerCase();
    return latinBinomial(s.scientific);
  }

  // ---------- data ----------
  function allProjects() {
    return baseProjects.concat(readerProjects).map(function (f) {
      if (!f._place) f._place = placeOf(f);
      return f;
    });
  }

  // ---------- filter options ----------
  function fillOptions() {
    const projects = allProjects();
    const keepBorough = boroughEl.value;
    const keepSpecies = speciesEl.value;

    const places = new Map();
    projects.forEach(function (f) {
      if (f._place) places.set(f._place.name, f._place.type);
    });
    boroughEl.length = 1;
    Array.from(places.keys()).sort(function (a, b) { return a.localeCompare(b); }).forEach(function (name) {
      const type = places.get(name);
      boroughEl.add(new Option(name + (type ? ' (' + type + ')' : ''), name));
    });

    const species = new Map();
    projects.forEach(function (f) {
      ((f.properties && f.properties.species) || []).forEach(function (s) {
        const key = speciesKey(s);
        if (!key || species.has(key)) return;
        species.set(key, s.unspecified ? s.common + ' ' + pjt('card.speciesNotSpecified') : projectSpeciesName(s));
      });
    });
    speciesEl.length = 1;
    Array.from(species.entries()).sort(function (a, b) { return a[1].localeCompare(b[1]); }).forEach(function (e) {
      speciesEl.add(new Option(e[1], e[0]));
    });

    boroughEl.value = keepBorough;
    speciesEl.value = keepSpecies;
  }

  // ---------- one card ----------
  function cardHtml(f) {
    const p0 = f.properties || {};
    const status = statusOf(p0.year);                 // worked out from the English year text
    const p = localizedProject(p0, PAGE_LANG);         // French fields when in French
    let html = '<article class="project-card">';
    html += '<div class="project-card-head"><h2>' + escapeHtml(p.name || pjt('card.untitled')) + '</h2>' +
      (status ? '<span class="project-status project-status-' + status + '">' + (status === 'ongoing' ? pjt('card.ongoing') : pjt('card.past')) + '</span>' : '') +
      '</div>';
    html += '<div class="project-card-meta">' +
      escapeHtml(p.organization || pjt('card.community')) + (p.year ? ' · ' + escapeHtml(p.year) : '') + '</div>';
    if (f._place) {
      html += '<div class="project-card-place">' + escapeHtml(f._place.name) +
        (f._place.type ? ' <span>(' + escapeHtml(f._place.type) + ')</span>' : '') + '</div>';
    }
    if (p.description) html += '<p class="project-card-desc">' + escapeHtml(p.description) + '</p>';

    const species = Array.isArray(p.species) ? p.species : [];
    html += '<div class="project-species"><strong>' + pjt('card.species') + '</strong>';
    if (!species.length) {
      html += '<div class="project-species-none">' + pjt('card.notSpecified') + '</div>';
    } else {
      html += '<ul>';
      species.forEach(function (s) {
        if (!s || !s.common) return;
        if (s.unspecified) {
          html += '<li class="project-species-other">' + escapeHtml(s.common) + ' <em>' + pjt('card.speciesNotSpecified') + '</em></li>';
        } else if (s.in_catalog === false || !s.scientific) {
          html += '<li class="project-species-other">' + escapeHtml(projectSpeciesName(s)) +
            (s.scientific ? ' <em>(' + escapeHtml(s.scientific) + ')</em>' : '') + '</li>';
        } else {
          html += '<li><a class="project-species-link" href="species.html?species=' + encodeURIComponent(s.scientific) + '">' +
            escapeHtml(projectSpeciesName(s)) + ' <em>(' + escapeHtml(s.scientific) + ')</em></a></li>';
        }
      });
      html += '</ul>';
    }
    html += '</div>';

    const actions = Array.isArray(p.actions) ? p.actions : [];
    if (p.project_area || actions.length) {
      html += '<details class="project-more"><summary>' + pjt('card.more') + '</summary>';
      if (p.project_area) html += '<div class="project-detail"><strong>' + pjt('card.sites') + '</strong> ' + escapeHtml(p.project_area) + '</div>';
      if (actions.length) {
        html += '<div class="project-detail"><strong>' + pjt('card.work') + '</strong><ul>' +
          actions.map(function (a) { return '<li>' + escapeHtml(a) + '</li>'; }).join('') + '</ul></div>';
      }
      html += '</details>';
    }
    if (MARKER_LABEL[p.marker_type]) {
      html += '<div class="project-location-note"><strong>' + pjt('card.marker') + '</strong> ' + MARKER_LABEL[p.marker_type] + '</div>';
    }
    if (p.reader_submitted) html += '<div class="project-reader-note">' + pjt('card.reader') + '</div>';

    html += '<div class="project-card-links">';
    if (f.geometry && f.geometry.type === 'Point') {
      html += '<a class="species-map-btn" href="../map.html?project=' + encodeURIComponent(p0.name || '') + '">' + pjt('card.map') + '</a>';
    }
    if (isWebLink(p.project_url)) {
      html += '<a class="pp-link" href="' + escapeAttr(p.project_url) + '" target="_blank" rel="noopener noreferrer">' + pjt('card.details') + '</a>';
    }
    if (isWebLink(p.source_url)) {
      html += '<a class="pp-link" href="' + escapeAttr(p.source_url) + '" target="_blank" rel="noopener noreferrer">' + pjt('card.update') + '</a>';
    }
    html += '</div></article>';
    return html;
  }

  // ---------- render ----------
  function render() {
    const q = searchEl.value.trim().toLowerCase();
    const borough = boroughEl.value;
    const species = speciesEl.value;
    const status = statusEl.value;
    const all = allProjects();

    const shown = all.filter(function (f) {
      const p = f.properties || {};
      if (borough && (!f._place || f._place.name !== borough)) return false;
      if (species && !(p.species || []).some(function (s) { return speciesKey(s) === species; })) return false;
      if (status && statusOf(p.year) !== status) return false;
      if (q) {
        const text = [p.name, p.organization, p.description, p.project_area,
          p.name_fr, p.organization_fr, p.description_fr, p.project_area_fr,
          f._place && f._place.name].concat((p.species || []).map(function (s) { return s && (s.common + ' ' + projectSpeciesName(s) + ' ' + (s.scientific || '')); }))
          .join(' ').toLowerCase();
        if (text.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      // Ongoing first, then by name
      const sa = statusOf(a.properties.year) === 'ongoing' ? 0 : 1;
      const sb = statusOf(b.properties.year) === 'ongoing' ? 0 : 1;
      return sa - sb || String(a.properties.name).localeCompare(String(b.properties.name));
    });

    countEl.textContent = shown.length === all.length
      ? pjt('count.all', all.length)
      : pjt('count.some', shown.length, all.length);
    listEl.innerHTML = shown.length
      ? shown.map(cardHtml).join('')
      : '<p class="projects-empty">' + pjt('list.empty') + '</p>';
  }

  [boroughEl, speciesEl, statusEl].forEach(function (el) { el.addEventListener('change', render); });
  searchEl.addEventListener('input', render);
  document.getElementById('pj-reset').addEventListener('click', function () {
    searchEl.value = ''; boroughEl.value = ''; speciesEl.value = ''; statusEl.value = '';
    render();
  });

  function refresh() { fillOptions(); render(); }

  // ---------- load ----------
  listEl.innerHTML = '<p class="projects-empty">' + pjt('list.loading') + '</p>';
  Promise.all([
    fetch('../data/projects.geojson').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' loading projects.geojson');
      return r.json();
    }),
    fetch('../data/limites-administratives-agglomeration.GEOjson')
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
  ]).then(function (results) {
    baseProjects = (results[0].features || []).filter(function (f) { return f && f.properties; });
    boundaries = results[1];
    refresh();
  }).catch(function (err) {
    console.error(err);
    listEl.innerHTML = '<p class="projects-empty">' + pjt('list.error') + '</p>';
  });

  if (window.ReaderProjects) {
    window.ReaderProjects.watchApproved(function (features) {
      readerProjects = features;
      if (baseProjects.length) refresh();
    });
  }
})();
