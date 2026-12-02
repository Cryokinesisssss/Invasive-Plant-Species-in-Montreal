// ============================================================
// home.js — home page text in French and English (index.html)
// Same idea as section 0 of app.js (the map): one object with an fr and
// an en version, an EN | FR toggle, and the choice remembered in
// localStorage under the same key ("lang"), so the home page and the map
// always open in the same language. French is the default.
// Elements in index.html are marked:
//   data-i18n="key"       → plain text
//   data-i18n-html="key"  → text with links / bold (HTML)
//   data-i18n-attr="attr:key;…" → attributes (aria-label, content…)
// ============================================================
const HOME_I18N = {
  // ------------------------------------------------------------ FRANÇAIS
  fr: {
    locale: 'fr-CA',
    'meta.title': 'Plantes envahissantes à Montréal',
    'meta.description': 'Une carte interactive des observations de plantes envahissantes à Montréal, avec les niveaux de risque du Québec, des projets de lutte locaux et un catalogue des espèces.',
    'nav.brand': 'Plantes envahissantes à Montréal',
    'nav.home': 'Accueil', 'nav.map': 'Carte', 'nav.catalog': 'Catalogue des espèces',
    'nav.projects': 'Projets', 'nav.about': 'À propos', 'nav.lang': 'Langue',
    'hero.title': 'Les plantes envahissantes à Montréal',
    'hero.tagline': 'Où les plantes envahissantes ont été observées sur l’île, et comment le Québec évalue leur risque.',
    'hero.open': 'Ouvrir la carte',
    'about.title': 'À propos',
    'about.text': 'Les plantes envahissantes se répandent dans les espaces verts de Montréal. Certaines sont établies partout ' +
      'sur l’île, alors que d’autres commencent à peine à apparaître. Cette carte montre où chaque espèce a été ' +
      'observée, à partir des observations d’iNaturalist et de Sentinelle (Québec), avec le niveau de risque ' +
      'attribué par le ministère de l’Environnement du Québec.',
    'about.whoTitle': 'Pour qui',
    'about.who': 'Les gens de Montréal qui fréquentent les parcs et veulent savoir ce qui y pousse, ' +
      'ainsi que les étudiants et chercheurs qui consultent les observations d’espèces et les niveaux de risque.',
    'eee.title': 'Qu’est-ce qu’une espèce exotique envahissante?',
    'eee.defn': 'Selon le gouvernement du Québec, une espèce exotique envahissante est <strong>un végétal, un animal ou un microorganisme ' +
      'introduit hors de son aire de répartition naturelle</strong>, dont l’établissement ou la propagation peut ' +
      '<strong>menacer l’environnement, l’économie ou la société</strong>.',
    'eee.howTitle': 'Comment arrivent-elles?',
    'eee.how': 'Surtout par les <strong>activités humaines</strong>, volontaires ou accidentelles : le commerce international, ' +
      'les embarcations et le matériel nautique mal nettoyés, ou des plantes de jardin ou d’aquarium abandonnées dans la nature. ' +
      'Le réchauffement du climat pourrait aider certaines espèces à survivre et à se reproduire.',
    'eee.whyTitle': 'Pourquoi est-ce un problème?',
    'eee.why': 'Elles peuvent <strong>déplacer les espèces indigènes</strong> et altérer les habitats naturels. Leur contrôle est souvent ' +
      'difficile et coûteux, et certaines nuisent à la santé ou aux activités de plein air, comme le canot et la randonnée. ' +
      'Une fois établies, il est souvent impossible de les éradiquer : la <strong>prévention</strong> reste le meilleur moyen de lutter.',
    'eee.notTitle': 'Exotique ne veut pas dire envahissante',
    'eee.not': 'Certaines espèces exotiques font partie du paysage depuis longtemps, comme le <strong>pissenlit</strong> : elles ne sont ' +
      'ni surveillées ni contrôlées. Une espèce est considérée comme envahissante quand elle menace l’environnement, l’économie ou la société.',
    'eee.source': 'Source : <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes/propos-especes" target="_blank" rel="noopener">À propos des espèces exotiques envahissantes</a>, gouvernement du Québec (mis à jour le 29 septembre 2026).',
    'feat.title': 'Sur la carte',
    'feat.filters': 'Filtres', 'feat.filtersText': 'Espèce, niveau de risque, arrondissement ou ville, année, précision de la localisation et photos.',
    'feat.views': 'Affichages', 'feat.viewsText': 'Points colorés selon le risque, points regroupés, densité, ou nombre d’espèces observées dans chaque arrondissement.',
    'feat.summaries': 'Résumés par arrondissement', 'feat.summariesText': 'Cliquez sur un arrondissement ou une ville pour voir ses observations, ses projets et ses espèces par niveau de risque.',
    'feat.trends': 'Tendances', 'feat.trendsText': 'Graphiques des observations par année ou par mois. Cliquez sur une année pour filtrer la carte.',
    'feat.projects': 'Projets locaux', 'feat.projectsText': 'Projets de lutte menés par la Ville, les arrondissements et des organismes locaux, avec des liens vers leurs sources. Vous en connaissez un? Suggérez-le à partir de la carte.',
    'feat.catalog': 'Catalogue des espèces', 'feat.catalogText': 'Photos, statut au Québec et classification de chaque espèce.',
    'risk.title': 'Niveaux de risque',
    'risk.lede': 'Le Québec classe les plantes envahissantes selon leur risque connu pour la biodiversité et l’environnement.',
    'risk.high': 'Élevé', 'risk.highText': 'Menace importante pour la biodiversité et le fonctionnement des écosystèmes.',
    'risk.moderate': 'Modéré', 'risk.moderateText': 'Peut nuire à certaines espèces indigènes ou à certains écosystèmes, sans impacts graves.',
    'risk.low': 'Faible', 'risk.lowText': 'Impacts limités sur la biodiversité et les écosystèmes.',
    'risk.unknown': 'Risque indéterminé', 'risk.unknownText': 'Les impacts au Québec ne sont pas encore assez connus pour évaluer le risque. Affichées en gris lorsqu’on les active dans le filtre Risque.',
    'risk.note': 'Le Québec désigne aussi 26 espèces prioritaires pour la lutte. La priorité tient compte d’autres facteurs, comme la ' +
      'santé humaine : une espèce prioritaire peut donc avoir un risque modéré ou faible. Consultez les ' +
      '<a href="https://bibliotheque.cecile-rouleau.gouv.qc.ca/documents/archives/pgq/E5E862_E86_2026.pdf" target="_blank" rel="noopener noreferrer">critères de risque</a> ' +
      'et les <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes/lutter-especes" target="_blank" rel="noopener noreferrer">espèces prioritaires</a> du Québec.',
    'obs.title': 'D’où viennent les observations',
    'obs.lede': 'La carte combine deux types d’observations, affichées avec des symboles différents.',
    'obs.inatSub': '(cercles sur la carte)',
    'obs.inat': 'N’importe qui peut photographier une plante avec l’application ou le site iNaturalist; la photo, la date et ' +
      'l’endroit deviennent une observation, puis d’autres utilisateurs vérifient l’identification. Cette carte ' +
      'n’utilise que les observations de <strong>qualité recherche</strong> : celles qui ont une photo, une date et un ' +
      'endroit, et pour lesquelles la plupart des identificateurs s’entendent sur l’espèce. Comme elles proviennent de ' +
      'bénévoles, les parcs et sentiers fréquentés en comptent davantage.',
    'obs.sentSub': '(carrés sur la carte)',
    'obs.sent': 'Sentinelle est l’outil du gouvernement du Québec pour signaler les espèces envahissantes, géré par le ' +
      'MELCCFP (le ministère de l’Environnement). Toute personne qui trouve une espèce envahissante peut la photographier ' +
      'et indiquer où elle se trouve; des professionnels du ministère valident et approuvent chaque signalement avant ' +
      'qu’il soit ajouté. Il y a beaucoup moins d’observations que sur iNaturalist et, comme pour iNaturalist, elles ' +
      'dépendent de qui les signale : ce n’est donc pas un inventaire complet.',
    'do.title': 'Agir contre les plantes envahissantes',
    'do.lede': 'Vous avez trouvé une plante qui vous semble envahissante? Signalez-la avec <a href="https://www.environnement.gouv.qc.ca/biodiversite/especes-exotiques-envahissantes/sentinelle.htm" target="_blank" rel="noopener"><strong>Sentinelle</strong></a>, l’outil du gouvernement du Québec, ou sur ' +
      '<a href="https://www.inaturalist.org/" target="_blank" rel="noopener"><strong>iNaturalist</strong></a>; elle pourra ensuite apparaître sur cette carte. ' +
      'Pour l’identifier et l’enlever, commencez par la page du gouvernement du Québec, puis consultez celle de votre ville.',
    'do.guidance': 'Les conseils du Québec et de votre ville',
    'do.none': function (cities, date) { return cities + ' n’ont pas encore de page sur les plantes envahissantes; leur service de l’environnement ou des travaux publics peut vous aider. Liens vérifiés en ' + date + '.'; },
    'do.checked': 'novembre 2026',
    'lim.title': 'Limites',
    'lim.survey': '<strong>Pas un inventaire complet.</strong> Un secteur sans observations ne veut pas dire que l’espèce n’y est pas.',
    'lim.counts': '<strong>Les décomptes reflètent les signalements.</strong> Le nombre d’observations, la densité et les espèces par arrondissement dépendent du nombre de signalements, pas de l’abondance d’une plante.',
    'lim.accuracy': '<strong>Précision de la localisation.</strong> Par défaut, les observations sont précises à 100 m près : contour plein à moins de 10 m, pointillé de 10 à 100 m. Les observations sans précision indiquée sont masquées, sauf si vous les activez (Filtres d’observation → Précision de la localisation); elles apparaissent alors en anneaux vides. Les observations dont l’emplacement est masqué sont toujours exclues.',
    'lim.projects': '<strong>L’emplacement des projets est approximatif.</strong> Un repère peut indiquer un parc ou l’adresse d’un organisme plutôt que le lieu exact des travaux.',
    'lim.green': 'Les <strong>espaces verts</strong> (parcs, cimetières, terrains de golf) ne sont pas affichés comme couche distincte.',
    'src.title': 'Sources',
    'src.inat': 'Observations de qualité recherche des contributeurs d’iNaturalist, mises à jour chaque jour',
    'src.inatAfter': '. Les noms d’utilisateur, crédits photo et licences sont indiqués dans chaque fenêtre.',
    'src.updated': function (date) { return ' (dernière mise à jour le ' + date + ')'; },
    'src.sent': 'Observations d’espèces envahissantes du MELCCFP (Québec), limitées à la région de Montréal. CC BY 4.0.',
    'src.list': 'MELCCFP (Québec). Sert aux niveaux de risque, au statut au Québec et aux espèces prioritaires.',
    'src.mtl': '<a href="https://www.app.geo.ca/en-ca/map-browser/record/9797a946-9da8-41ec-8815-f6b276dec7e9" target="_blank" rel="noopener">Limites administratives</a> et ' +
      '<a href="https://montreal.ca/articles/lutter-contre-les-especes-vegetales-exotiques-envahissantes-94413" target="_blank" rel="noopener">projets de lutte contre les plantes envahissantes</a>. CC BY 4.0.',
    'src.fine': 'Sentinelle, la liste du Québec, les données de Montréal et les sources des projets ont été vérifiées pour la dernière fois en octobre 2026. ' +
      'Les photos ne sont affichées que si leur licence permet la réutilisation; les descriptions des observations ne sont pas reproduites. ' +
      'Les suggestions de projets sont stockées dans Firebase (serveurs à Montréal); aucun nom ni courriel n’est recueilli.',
    'cta.map': 'Ouvrir la carte', 'cta.catalog': 'Catalogue des espèces',
    'footer': 'Données : contributeurs iNaturalist · Gouvernement du Québec (MELCCFP) · Ville de Montréal'
  },

  // ------------------------------------------------------------ ENGLISH
  en: {
    locale: 'en-CA',
    'meta.title': 'Invasive Plant Species in Montréal',
    'meta.description': 'An interactive map of invasive plant observations in Montréal, with Québec risk levels, local control projects and a species catalog.',
    'nav.brand': 'Invasive Plant Species in Montreal',
    'nav.home': 'Home', 'nav.map': 'Map', 'nav.catalog': 'Species Catalog',
    'nav.projects': 'Projects', 'nav.about': 'About', 'nav.lang': 'Language',
    'hero.title': 'Invasive plants in Montréal',
    'hero.tagline': 'Where invasive plant species have been recorded on the island, and how Québec rates their risk.',
    'hero.open': 'Open the map',
    'about.title': 'About',
    'about.text': 'Invasive plants are spreading through Montréal’s green spaces. Some are established across ' +
      'the island, while others are only starting to appear. This map shows where each species has ' +
      'been recorded, using iNaturalist and Québec Sentinelle observations, along with the risk level ' +
      'assigned by Québec’s Ministère de l’Environnement.',
    'about.whoTitle': 'Who it’s for',
    'about.who': 'People in Montréal who spend time in parks and want to know what’s growing there, ' +
      'and students or researchers looking at species records and risk levels.',
    'eee.title': 'What is an invasive alien species?',
    'eee.defn': 'According to the Québec government, an invasive alien species is <strong>a plant, animal or micro-organism ' +
      'introduced outside its natural range</strong>, whose establishment or spread can ' +
      '<strong>threaten the environment, the economy or society</strong>.',
    'eee.howTitle': 'How do they get here?',
    'eee.how': 'Mostly through <strong>human activity</strong>, on purpose or by accident: international trade, ' +
      'poorly cleaned boats and boating gear, or garden and aquarium plants dumped in the wild. ' +
      'A warming climate could help some species survive and reproduce.',
    'eee.whyTitle': 'Why is it a problem?',
    'eee.why': 'They can <strong>push out native species</strong> and change natural habitats. Controlling them is often ' +
      'difficult and costly, and some harm health or outdoor activities like canoeing and hiking. ' +
      'Once established, they are often impossible to eradicate, so <strong>prevention</strong> is the best defence.',
    'eee.notTitle': 'Alien ≠ invasive',
    'eee.not': 'Some alien species have been part of the landscape for a long time, like the <strong>dandelion</strong>; they are ' +
      'neither monitored nor controlled. A species counts as invasive when it threatens the environment, the economy or society.',
    'eee.source': 'Source: <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes/propos-especes" target="_blank" rel="noopener">À propos des espèces exotiques envahissantes</a> (in French), Government of Québec (updated September 29, 2026).',
    'feat.title': 'What’s on the map',
    'feat.filters': 'Filters', 'feat.filtersText': 'Species, risk level, borough or city, year, location accuracy and photos.',
    'feat.views': 'Map views', 'feat.viewsText': 'Points colored by risk, grouped points, a density view, or the number of species recorded in each borough.',
    'feat.summaries': 'Borough summaries', 'feat.summariesText': 'Click a borough or city to see its observation and project counts and species by risk level.',
    'feat.trends': 'Observation trends', 'feat.trendsText': 'Charts of records by year or by month. Click a year to filter the map.',
    'feat.projects': 'Local projects', 'feat.projectsText': 'Control projects run by the city, boroughs and local organizations, with links to their sources. Know of one? Suggest it from the map.',
    'feat.catalog': 'Species catalog', 'feat.catalogText': 'Photos, Québec status and taxonomy for each species.',
    'risk.title': 'Risk levels',
    'risk.lede': 'Québec classifies invasive plants by their known risk to biodiversity and the environment.',
    'risk.high': 'High', 'risk.highText': 'A major threat to biodiversity and to how ecosystems function.',
    'risk.moderate': 'Moderate', 'risk.moderateText': 'May harm some native species or ecosystems, without severe impacts.',
    'risk.low': 'Low', 'risk.lowText': 'Limited impact on biodiversity and ecosystems.',
    'risk.unknown': 'Undetermined risk', 'risk.unknownText': 'Impacts in Québec are not yet well enough understood to rate. Shown in grey when turned on in the Risk filter.',
    'risk.note': 'Québec also lists 26 priority species for control. Priority considers other factors, such as ' +
      'human health, so a priority species can still be moderate or low risk. See Québec’s ' +
      '<a href="https://bibliotheque.cecile-rouleau.gouv.qc.ca/documents/archives/pgq/E5E862_E86_2026.pdf" target="_blank" rel="noopener noreferrer">risk criteria</a> ' +
      'and <a href="https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes/lutter-especes" target="_blank" rel="noopener noreferrer">priority species</a>.',
    'obs.title': 'Where the observations come from',
    'obs.lede': 'The map combines two kinds of records, shown with different symbols.',
    'obs.inatSub': '(circles on the map)',
    'obs.inat': 'Anyone can photograph a plant with the iNaturalist app or website; the photo, date and ' +
      'location become an observation, and other users then check the identification. This map ' +
      'only uses <strong>research-grade</strong> observations: ones with a photo, a date and a ' +
      'location, where most identifiers agree on the species. Because records come from ' +
      'volunteers, busy parks and trails have more of them.',
    'obs.sentSub': '(squares on the map)',
    'obs.sent': 'Sentinelle is the Québec government’s tool for reporting invasive species, run by the ' +
      'MELCCFP (the province’s environment ministry). Anyone who finds an invasive species can ' +
      'photograph it and report where it is; ministry professionals validate and approve each ' +
      'report before it is added. There are far fewer records than on iNaturalist, and like ' +
      'iNaturalist they depend on who reports, so they aren’t a complete survey.',
    'do.title': 'Taking action against invasive plants',
    'do.lede': 'Found a plant you think is invasive? Report it with <a href="https://www.environnement.gouv.qc.ca/biodiversite/especes-exotiques-envahissantes/sentinelle.htm" target="_blank" rel="noopener"><strong>Sentinelle</strong></a>, the Québec government’s tool, or on ' +
      '<a href="https://www.inaturalist.org/" target="_blank" rel="noopener"><strong>iNaturalist</strong></a>; it may then appear on this map. ' +
      'To identify and remove it, start with the Québec government’s page, then check your city’s.',
    'do.guidance': 'Québec’s and your city’s guidance',
    'do.none': function (cities, date) { return cities + ' don’t have a page on invasive plants yet; their environment or public works department can help. Links checked ' + date + '.'; },
    'do.checked': 'November 2026',
    'lim.title': 'Limitations',
    'lim.survey': '<strong>Not a complete survey.</strong> An area with no observations doesn’t mean the species isn’t there.',
    'lim.counts': '<strong>Counts reflect reporting.</strong> Record counts, density and species per borough depend on how much people report, not how abundant a plant is.',
    'lim.accuracy': '<strong>Location accuracy.</strong> By default, observations are within 100 m: solid outlines within 10 m, dashed ones 10–100 m. Records with no recorded accuracy are hidden unless you turn them on (Observation filters → Location accuracy), where they appear as hollow rings. Records with hidden locations are always excluded.',
    'lim.projects': '<strong>Project locations are approximate.</strong> A marker may show a park or an organization’s address, not the exact work site.',
    'lim.green': '<strong>Green spaces</strong> (parks, cemeteries, golf courses) aren’t shown as a separate layer.',
    'src.title': 'Sources',
    'src.inat': 'Research-grade observations by iNaturalist contributors, updated daily',
    'src.inatAfter': '. Usernames, photo credits and licenses are shown in each popup.',
    'src.updated': function (date) { return ' (last on ' + date + ')'; },
    'src.sent': 'Invasive species records from the MELCCFP (Québec), filtered to the Montréal region. CC BY 4.0.',
    'src.list': 'MELCCFP (Québec). Used for risk levels, Québec status and priority species.',
    'src.mtl': '<a href="https://www.app.geo.ca/en-ca/map-browser/record/9797a946-9da8-41ec-8815-f6b276dec7e9" target="_blank" rel="noopener">Administrative boundaries</a> and ' +
      '<a href="https://montreal.ca/en/articles/controlling-invasive-alien-plant-species-to-protect-native-plants-94413" target="_blank" rel="noopener">invasive plant control projects</a>. CC BY 4.0.',
    'src.fine': 'Sentinelle, the Québec list, the Montréal datasets and project sources were last checked in October 2026. ' +
      'Photos are only shown when their license allows reuse; observation descriptions are not reproduced. ' +
      'Project suggestions are stored in Firebase (Montréal servers); no names or emails are collected.',
    'cta.map': 'Open the map', 'cta.catalog': 'Species catalog',
    'footer': 'Data: iNaturalist contributors · Gouvernement du Québec (MELCCFP) · Ville de Montréal'
  }
};

// ---- Current language: ?lang= in the address, else the saved choice, else French ----
let PAGE_LANG = 'fr';
try {
  const saved = localStorage.getItem('lang');
  if (saved === 'en' || saved === 'fr') PAGE_LANG = saved;
} catch (e) { /* storage blocked: stay in French */ }
(function () {
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'fr') {
    PAGE_LANG = q;
    try { localStorage.setItem('lang', q); } catch (e) { /* ignore */ }
  }
})();
document.documentElement.lang = PAGE_LANG;

function ht(key) {
  let v = HOME_I18N[PAGE_LANG][key];
  if (v === undefined) v = HOME_I18N.en[key];
  if (typeof v === 'function') return v.apply(null, Array.prototype.slice.call(arguments, 1));
  return v === undefined ? key : v;
}

// ---- Fill the page ----
document.title = ht('meta.title');
document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = ht(el.getAttribute('data-i18n')); });
document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = ht(el.getAttribute('data-i18n-html')); });
document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
  el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
    const kv = pair.split(':');
    if (kv.length === 2) el.setAttribute(kv[0].trim(), ht(kv[1].trim()));
  });
});

// ---- EN | FR toggle ----
document.querySelectorAll('[data-lang]').forEach(function (btn) {
  const on = btn.getAttribute('data-lang') === PAGE_LANG;
  btn.classList.toggle('is-active', on);
  btn.setAttribute('aria-pressed', String(on));
  btn.addEventListener('click', function () {
    const lang = btn.getAttribute('data-lang');
    if (lang === PAGE_LANG) return;
    try { localStorage.setItem('lang', lang); } catch (e) { /* not saved, still switch */ }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.location.replace(url.toString());
  });
});

// ---- Date of the last automated iNaturalist refresh ----
fetch('data/refresh_metadata.json', { cache: 'no-store' })
  .then(function (r) { return r.ok ? r.json() : null; })
  .then(function (m) {
    if (!m || !m.last_updated || isNaN(Date.parse(m.last_updated))) return;
    document.getElementById('home-updated').textContent = ht('src.updated',
      new Date(m.last_updated).toLocaleDateString(ht('locale'), { year: 'numeric', month: 'long', day: 'numeric' }));
  })
  .catch(function () {});
