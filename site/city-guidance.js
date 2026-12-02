// ============================================================
// city-guidance.js — each municipality's own page about invasive plants
// Used by the home page ("What you can do") and the map's borough / city
// panel. Only pages that are actually about invasive plants are listed;
// every link was opened and checked in November 2026. url_fr / name_fr /
// offers_fr are used when the page is in French.
//
// Keys are the municipality names exactly as in the boundary data
// (limites-administratives-agglomeration NOM). The 19 boroughs are all
// City of Montréal, so they share MONTREAL_GUIDANCE.
// ============================================================

const GUIDANCE_CHECKED = 'November 2026';

const MONTREAL_GUIDANCE = {
  name: 'Montréal (all 19 boroughs)',
  name_fr: 'Montréal (les 19 arrondissements)',
  url: 'https://montreal.ca/en/articles/controlling-invasive-alien-plant-species-to-protect-native-plants-94413',
  url_fr: 'https://montreal.ca/articles/lutter-contre-les-especes-vegetales-exotiques-envahissantes-94413',
  offers: 'Main species, how the city controls them, current park projects, volunteering',
  offers_fr: 'Principales espèces, méthodes de lutte de la Ville, projets en cours dans les parcs, bénévolat'
};

const CITY_GUIDANCE = {
  'Côte-Saint-Luc': {
    url: 'https://cotesaintluc.org/en/urban-greening/removing-invasive-species',
    url_fr: 'https://cotesaintluc.org/fr/verdissement/especes-envahissantes/',
    offers: 'Identifying, removing and disposing of invasive plants; reporting them on public land',
    offers_fr: 'Reconnaître, enlever et jeter les plantes envahissantes; les signaler sur les terrains publics'
  },
  'Dorval': {
    url: 'https://www.ville.dorval.qc.ca/en/environment-and-road-maintenance/environment/invasive-exotic-plants-iep',
    url_fr: 'https://www.ville.dorval.qc.ca/fr/environnement-et-voirie/environnement/plantes-exotiques-envahissantes-pee',
    offers: 'Identifying garden invasives, removal methods and disposal',
    offers_fr: 'Reconnaître les envahissantes au jardin, méthodes d’enlèvement et élimination'
  },
  'Pointe-Claire': {
    url: 'https://www.pointe-claire.ca/en/wildlife-flora-and-species/urban-flora/invasive-harmful-species',
    url_fr: 'https://www.pointe-claire.ca/faune-flore-et-especes/flore-urbaine/espece-nocives-envahissantes',
    offers: 'Pages on buckthorn, wild parsnip, ragweed and poison ivy',
    offers_fr: 'Pages sur le nerprun, le panais sauvage, l’herbe à poux et l’herbe à la puce'
  },
  'Dollard-des-Ormeaux': {
    url: 'https://ville.ddo.qc.ca/en/live/environment/green-line/invasive-alien-species/',
    url_fr: 'https://ville.ddo.qc.ca/vivre/environnement/les-especes-exotiques-envahissantes/',
    offers: 'Green Line: free advice from an eco-technician (April to October) on buckthorn, Japanese knotweed and other invasives',
    offers_fr: 'Ligne verte : conseils gratuits d’un écotechnicien (d’avril à octobre) sur le nerprun, la renouée du Japon et d’autres envahissantes'
  },
  'Kirkland': {
    // English only: the French version of this page couldn't be confirmed
    url: 'https://www.ville.kirkland.qc.ca/sustainable-development-/the-undesirable',
    offers: '"The undesirable" section: giant hogweed, alongside other pests (emerald ash borer, ragweed…)',
    offers_fr: 'Section « The undesirable » (en anglais) : la berce du Caucase, parmi d’autres nuisibles (agrile du frêne, herbe à poux…)'
  },
  'Westmount': {
    // English only: the French version of this page couldn't be confirmed
    url: 'https://westmount.org/en/services/municipal-services/parks-and-public-trees#invasive-plants',
    offers: 'Invasive Plants section: preventing their spread, controlling Japanese knotweed, disposal',
    offers_fr: 'Section « Invasive Plants » (en anglais) : prévenir la propagation, lutter contre la renouée du Japon, élimination'
  },
  "Baie-D'Urfé": {
    url: 'https://www.baie-durfe.qc.ca/en/our-departments/page/invasive-species',
    url_fr: 'https://www.baie-durfe.qc.ca/fr/nos-departements/page/especes-exotiques-envahissantes',
    offers: 'Identifying buckthorn, common reed and giant hogweed',
    offers_fr: 'Reconnaître le nerprun, le roseau commun et la berce du Caucase'
  }
};

// Linked cities with no dedicated page (checked November 2026)
const CITIES_WITHOUT_GUIDANCE = [
  'Beaconsfield', 'Hampstead', "L'Île-Dorval",
  'Mont-Royal', 'Montréal-Est', 'Montréal-Ouest', 'Sainte-Anne-de-Bellevue',
  'Senneville'
];

const QUEBEC_GUIDANCE = {
  name: 'Gouvernement du Québec',
  url: 'https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes/propos-especes',
  offers: 'The most complete source: what invasive species are, the provincial list of species and the rules (in French)',
  offers_fr: 'La source la plus complète : ce que sont les espèces envahissantes, la liste provinciale et les règles'
};

// Guidance for one boundary feature's municipality, or null if it has none
function guidanceForPlace(nom, type) {
  if ((type || '').trim() === 'Arrondissement') return MONTREAL_GUIDANCE;
  const g = CITY_GUIDANCE[(nom || '').trim()];
  return g ? Object.assign({ name: (nom || '').trim() }, g) : null;
}

// ---- Home page: fill the "Your city's guidance" list ----
(function renderHomeGuidance() {
  const list = document.getElementById('city-guidance-list');
  if (!list) return;
  const esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // Québec's page comes first and is highlighted: it is the most complete source,
  // and many city pages only cover one or two species
  const rows = [Object.assign({ featured: true }, QUEBEC_GUIDANCE), MONTREAL_GUIDANCE].concat(
    Object.keys(CITY_GUIDANCE).sort(function (a, b) { return a.localeCompare(b, 'fr'); })
      .map(function (k) { return Object.assign({ name: k }, CITY_GUIDANCE[k]); }));
  const fr = typeof PAGE_LANG === 'string' && PAGE_LANG === 'fr';   // set by site/home.js
  list.innerHTML = rows.map(function (g) {
    return '<li' + (g.featured ? ' class="is-featured"' : '') + '>' +
      (g.featured ? '<em class="guidance-tag">' + (fr ? 'Commencez ici' : 'Start here') + '</em>' : '') +
      '<a href="' + esc(fr && g.url_fr ? g.url_fr : g.url) + '" target="_blank" rel="noopener">' + esc(fr && g.name_fr ? g.name_fr : g.name) + '</a>' +
      '<span>' + esc(fr && g.offers_fr ? g.offers_fr : g.offers) + '</span></li>';
  }).join('');
  const none = document.getElementById('city-guidance-none');
  if (none) {
    none.textContent = typeof ht === 'function'
      ? ht('do.none', CITIES_WITHOUT_GUIDANCE.join(', '), ht('do.checked'))
      : CITIES_WITHOUT_GUIDANCE.join(', ') + ' don’t have a page on invasive plants yet; ' +
        'their environment or public works department can help. Links checked ' + GUIDANCE_CHECKED + '.';
  }
})();
