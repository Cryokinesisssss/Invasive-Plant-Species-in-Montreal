// ============================================================
// app.js — Montreal invasive species map
//
// Section index (use this to find things fast at the demo):
//   0.  Language                        → I18N (fr / en text), t(), EN | FR toggle
//   1.  Map setup                       → starting view / maxBounds
//   2.  Risk → style mapping            → dot colours (RISK_STYLE)
//   3.  Filter state                    → what the filters change
//   4.  Species index                   → species list for the popover
//   5.  Observation filter              → passesFilters() for iNat dots
//   5b. Sentinelle filter               → passesSentinelFilters()
//   6.  Render observations             → clustered iNaturalist popups
//   7.  Initial load                    → fetch places.geojson
//   8.  Popover open/close              → dropdown behaviour
//   9.  Summary badges                  → "All" / "N selected" labels
//   10. Species list (popover)          → search + checkboxes
//   11. Risk checkboxes                 → risk filter UI
//   11b.Year filter                     → year filter UI
//   12. Borough list (popover)          → borough filter UI
//   13. Simple toggles                  → precision / photo / iNat / Sentinelle
//   14. Reset                           → Reset button
//   14b.Download                        → CSV of the filtered records
//   15. Legend                          → bottom-left legend
//   15b.Near me                         → locate / pick a spot, species within a distance
//   16. Names / highlights              → borough outline highlight
//   17. Borough stats panel             → click a borough → panel
//   18. Load boundaries                 → fetch boundaries + click handler
//   19. Lightbox                        → click thumbnail → full image
//   20. Sentinelle layer                → toggleable clustered second dataset
//   21. Community projects              → data/projects.geojson + reader suggestions
// ============================================================


// ============================================================
// 0. LANGUAGE — all of the map's page text, in French and English
//    French is the default; the EN | FR toggle in the top bar switches
//    and the choice is remembered in localStorage. To change any wording,
//    edit it here: I18N.fr and I18N.en have the same keys.
//    Entries written as functions take a number (or values) and handle
//    plurals. Data from the sources (project descriptions, place names
//    typed by observers) stays in its original language.
// ============================================================
const DIALOG_URLS = {
  riskGuidance: 'https://bibliotheque.cecile-rouleau.gouv.qc.ca/documents/archives/pgq/E5E862_E86_2026.pdf',
  qcList: 'https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes-animales/liste-especes',
  refee: 'https://www.publicationsduquebec.gouv.qc.ca/fileadmin/gazette/pdf_encrypte/lois_reglements/2026F/88027.pdf',
  sentinel: 'https://www.donneesquebec.ca/recherche/dataset/especes-exotiques-envahissantes'
};
const SW = function (tier) {   // a coloured swatch for the risk dialog
  return '<span class="swatch" style="background:var(--risk-' + tier + ');border-color:var(--risk-' + tier + '-line)"></span>';
};
const LINK = function (url, text) {
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + text + '</a>';
};

const I18N = {
  // ------------------------------------------------------------ FRANÇAIS
  fr: {
    locale: 'fr-CA',
    // top bar
    'nav.brand': 'Plantes envahissantes à Montréal',
    'nav.home': 'Accueil', 'nav.map': 'Carte', 'nav.catalog': 'Catalogue des espèces',
    'nav.projects': 'Projets', 'nav.about': 'À propos', 'nav.lang': 'Langue',
    // filter bar
    'f.aria': 'Filtrer les observations',
    'f.species': 'Espèces', 'f.speciesSearch': 'Rechercher un nom commun ou latin…', 'f.allSpecies': 'Toutes les espèces',
    'f.risk': 'Risque', 'f.allRisk': 'Tous les niveaux de risque',
    'f.riskInfo': 'Que signifient ces niveaux de risque?',
    'f.borough': 'Arrondissement', 'f.boroughCity': ' / ville', 'f.boroughAll': 'Tous',
    'f.boroughsMtl': 'Arrondissements de Montréal',
    'f.year': 'Année', 'f.allYears': 'Toutes les années',
    'f.mapView': 'Affichage',
    'mode.risk': 'Points par risque', 'mode.clusters': 'Points regroupés',
    'mode.density': 'Densité des observations', 'mode.boroughs': 'Espèces par arrondissement',
    'f.obsFilters': 'Filtres d’observation', 'f.filtersShort': 'Filtres',
    'f.accuracy': 'Précision de la localisation',
    'acc.precise': 'Précise (≤ 10 m)', 'acc.approx': 'Approximative (10–100 m)', 'acc.unknown': 'Inconnue (non indiquée)',
    'f.accNote': 'S’applique aux observations iNaturalist. Celles dont la précision est inconnue sont masquées par défaut.',
    'f.photoOnly': 'Avec photo seulement',
    'f.qcStatus': 'Statut au Québec', 'f.whatsThis': 'Qu’est-ce que c’est?',
    'pres.Established': 'Établie', 'pres.Absent': 'Absente', 'pres.Single observation': 'Observation ponctuelle',
    'f.presNote': 'Les observations Sentinelle n’ont pas de statut au Québec et sont masquées tant que ce filtre est actif.',
    'f.priorityOnly': 'Espèces prioritaires au Québec seulement',
    'f.priorityInfo': 'Qu’est-ce qu’une espèce prioritaire?',
    'f.layers': 'Couches', 'f.layersShort': 'Couches',
    'layer.inat': 'Observations iNaturalist', 'layer.sentinel': 'Observations Sentinelle',
    'layer.projects': 'Projets et initiatives',
    'f.reset': 'Réinitialiser',
    'f.download': 'CSV',
    'f.downloadTitle': 'Télécharger les observations filtrées (CSV, sans les projets)',
    'f.downloadNone': 'Aucune observation',
    // filter summaries on the buttons
    'sum.speciesAll': 'Toutes', 'sum.species': function (n) { return n + (n > 1 ? ' choisies' : ' choisie'); },
    'sum.riskAll': 'Tous', 'sum.riskAllWatch': 'Tous + à surveiller', 'sum.riskWatchOnly': 'À surveiller',
    'sum.riskNone': 'Aucun', 'sum.risk': function (n, watch) { return n + (watch ? ' + à surveiller' : (n > 1 ? ' choisis' : ' choisi')); },
    'sum.boroughAll': 'Tous', 'sum.boroughsMtl': 'Arrondissements de Montréal',
    'sum.boroughsMore': function (n) { return 'Arrondissements + ' + n + (n > 1 ? ' autres' : ' autre'); },
    'sum.boroughs': function (n) { return n + (n > 1 ? ' choisis' : ' choisi'); },
    'sum.yearAll': 'Toutes', 'sum.years': function (n) { return n + ' choisies'; },
    'sum.obsAll': 'Tous', 'sum.obsOn': function (n) { return n + (n > 1 ? ' actifs' : ' actif'); },
    'sum.layersOn': function (n) { return n + (n > 1 ? ' actives' : ' active'); },
    // sidebar
    'sb.show': 'Afficher le panneau', 'sb.hide': 'Masquer le panneau',
    'sb.summary': 'Résumé', 'sb.trends': 'Tendances',
    'bp.minimize': 'Réduire le panneau', 'common.close': 'Fermer',
    'status.loading': 'Chargement des observations…', 'status.unavailable': 'Données indisponibles',
    'status.obs': function (n) { return n + (n === '0' || n === '1' ? ' observation' : ' observations'); },
    'status.of': function (n) { return 'sur ' + n; },
    'status.species': function (n) { return n + (n === '0' || n === '1' ? ' espèce' : ' espèces'); },
    'status.updated': 'Données iNaturalist mises à jour : ',
    'status.noRefresh': 'aucune mise à jour réussie pour l’instant',
    'status.newObs': function (n) { return n + (n === '0' || n === '1' ? ' nouvelle observation' : ' nouvelles observations') + ' depuis la mise à jour précédente'; },
    'status.boroughs': function (n) { return n + (n > 1 ? ' arrondissements' : ' arrondissement'); },
    'status.cities': function (n) { return n + (n > 1 ? ' villes' : ' ville'); },
    'err.observations': 'Impossible de charger les observations (places.geojson). La carte reste vide tant que la requête échoue.',
    'err.boundaries': 'Impossible de charger les limites des arrondissements et villes. La carte s’affiche, mais les filtres et décomptes par secteur sont indisponibles.',
    'err.sentinel': 'Impossible de charger les données Sentinelle. La carte reste disponible, mais cette couche est désactivée.',
    'err.projects': 'Impossible de charger les projets. Les repères et détails des initiatives sont indisponibles.',
    'map.attribution': 'Données : contributeurs ' + LINK('https://www.inaturalist.org/', 'iNaturalist') + ' · ' +
      LINK('https://www.donneesquebec.ca/recherche/dataset/especes-exotiques-envahissantes', 'MELCCFP') + ' (CC BY 4.0) · ' +
      LINK('https://donnees.montreal.ca/', 'Ville de Montréal') + ' (CC BY 4.0) · <a href="./#about">À propos</a>',
    'map.zoomIn': 'Zoom avant', 'map.zoomOut': 'Zoom arrière',
    // "Near me" (locate button)
    'near.button': 'Ce qui pousse près de moi',
    'near.locating': 'Recherche de votre position…',
    'near.denied': 'L’accès à votre position a été refusé. Autorisez-le dans votre navigateur pour utiliser ce bouton.',
    'near.unavailable': 'Impossible de trouver votre position pour l’instant. Réessayez dans un moment.',
    'near.unsupported': 'Votre navigateur ne permet pas de trouver votre position.',
    'near.outside': 'Vous semblez être hors de l’agglomération de Montréal, que couvre cette carte.',
    'near.title': function (d) { return 'Dans un rayon de ' + d; },
    'near.distance': 'Distance',
    'near.summary': function (obs, sp) { return obs + (obs === '1' ? ' observation' : ' observations') + ' · ' + sp + (sp === '1' ? ' espèce' : ' espèces'); },
    'near.none': 'Aucune observation dans ce rayon avec les filtres actuels.',
    'near.more': function (n) { return '+ ' + n + (n > 1 ? ' autres espèces' : ' autre espèce'); },
    'near.private': 'Votre position reste dans votre navigateur : elle n’est ni enregistrée ni envoyée.',
    'near.filters': 'Selon les filtres actuels.',
    'near.pick': 'Choisir un endroit sur la carte',
    'near.pickOther': 'Choisir un autre endroit',
    'near.picking': 'Cliquez sur la carte pour choisir un endroit (Échap pour annuler).',
    'near.pickOutside': 'Cet endroit est hors de la région couverte par la carte. Choisissez un endroit dans l’agglomération de Montréal.',
    // trend chart
    'trend.year.title': 'Observations par année', 'trend.year.subtitle': 'Cliquez sur une année pour filtrer la carte.',
    'trend.year.context': 'Les décomptes incluent les deux sources et suivent les autres filtres, sauf le filtre d’année.',
    'trend.month.title': 'Observations par mois', 'trend.month.subtitle': 'Le moment de l’année où ces plantes sont observées.',
    'trend.month.context': 'Les décomptes incluent les deux sources et suivent tous les filtres, y compris l’année.',
    'trend.close': 'Fermer le graphique', 'trend.view': 'Affichage du graphique',
    'trend.byYear': 'Par année', 'trend.byMonth': 'Par mois', 'trend.sources': 'Sources du graphique',
    'trend.caveat': 'Il s’agit d’observations signalées, pas d’une mesure de l’abondance des plantes. Les variations peuvent refléter l’effort d’observation autant que des changements dans la répartition des plantes.',
    'trend.emptyMonth': 'Aucune observation datée ne correspond aux filtres actuels.',
    'trend.emptyYear': 'Aucune observation datée n’est disponible.',
    'trend.before2013': 'Avant 2013',
    'trend.rowLabel': function (label, inat, sent) { return label + ' : ' + inat + ' observations iNaturalist et ' + sent + ' Sentinelle'; },
    'trend.rowClick': ' Cliquez pour filtrer la carte.',
    'months.short': ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    'months.full': ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    // risk labels
    'risk.high': 'Risque élevé', 'risk.moderate': 'Risque modéré', 'risk.low': 'Risque faible',
    'risk.unknown': 'Risque indéterminé', 'risk.unknownSub': '(espèces à surveiller)',
    // observation popups
    'pop.noPhoto': 'Pas de photo', 'pop.photoCredit': 'Crédit photo : ',
    'pop.observed': 'Date', 'pop.by': 'Par', 'pop.place': 'Lieu', 'pop.qcStatus': 'Statut au Québec',
    'pop.regulation': 'Réglementation', 'pop.banned': 'Culture et vente interdites',
    'pop.approx': 'Localisation approximative (10–100 m)',
    'pop.unknownAcc': 'Précision inconnue (non indiquée par l’observateur)',
    'pop.photoUnverified': 'Photo omise : sa licence n’a pas pu être vérifiée.',
    'pop.photoNoReuse': function (lic) { return 'Photo omise : la licence ' + lic + ' ne permet pas la réutilisation.'; },
    'pop.allRights': 'Tous droits réservés', 'pop.viewInat': 'Voir sur iNaturalist ↗',
    'pop.obsLicense': 'Licence de l’observation :', 'pop.observation': 'Observation',
    'pop.region': 'Région', 'pop.presence': 'Présence', 'pop.category': 'Catégorie', 'pop.unknownName': 'Inconnue',
    // species search and list
    'sp.noneInArea': 'Aucune espèce observée dans la zone choisie', 'sp.noMatches': 'Aucun résultat',
    'sp.watchTag': 'indéterminé', 'sp.watchTitle': 'Risque indéterminé (espèce à surveiller)',
    'sp.onMap': function (n) { return n + (n > 1 ? ' espèces sur la carte' : ' espèce sur la carte'); },
    'tax.Group': 'Groupe', 'tax.Class': 'Classe', 'tax.Order': 'Ordre', 'tax.Family': 'Famille', 'tax.Genus': 'Genre',
    'tax.common': {
      Angiosperms: 'plantes à fleurs', Eudicots: 'dicotylédones', Monocots: 'monocotylédones',
      Gymnosperms: 'conifères', Pinopsida: 'conifères', Polypodiopsida: 'fougères',
      Charophyceae: 'characées', Rosids: 'rosidées', Asterids: 'astéridées',
      Amaranthaceae: 'amarantacées', Apiaceae: 'apiacées (ombellifères)', Apocynaceae: 'apocynacées',
      Araceae: 'aracées', Asteraceae: 'astéracées (composées)', Balsaminaceae: 'balsaminacées (impatientes)',
      Berberidaceae: 'berbéridacées (épines-vinettes)', Betulaceae: 'bétulacées (bouleaux, aulnes)', Boraginaceae: 'boraginacées',
      Brassicaceae: 'brassicacées (crucifères, moutardes)', Butomaceae: 'butomacées', Cabombaceae: 'cabombacées',
      Caprifoliaceae: 'caprifoliacées (chèvrefeuilles)', Celastraceae: 'célastracées', Characeae: 'characées',
      Elaeagnaceae: 'éléagnacées', Fabaceae: 'fabacées (légumineuses)', Haloragaceae: 'haloragacées (myriophylles)',
      Hydrocharitaceae: 'hydrocharitacées', Iridaceae: 'iridacées', Lamiaceae: 'lamiacées (menthes)',
      Lythraceae: 'lythracées (salicaires)', Marsileaceae: 'marsiléacées', Menyanthaceae: 'ményanthacées',
      Onagraceae: 'onagracées', Pinaceae: 'pinacées (pins)', Poaceae: 'poacées (graminées)',
      Polygonaceae: 'polygonacées (renouées)', Pontederiaceae: 'pontédériacées', Potamogetonaceae: 'potamogétonacées (potamots)',
      Primulaceae: 'primulacées', Ranunculaceae: 'renonculacées', Rhamnaceae: 'rhamnacées (nerpruns)',
      Rosaceae: 'rosacées (rosiers)', Rubiaceae: 'rubiacées', Salviniaceae: 'salviniacées',
      Sapindaceae: 'sapindacées (érables)', Simaroubaceae: 'simaroubacées', Ulmaceae: 'ulmacées (ormes)',
      Vitaceae: 'vitacées (vignes)'
    },
    // legend
    'leg.choroTitle': 'Espèces observées par arrondissement',
    'leg.species': function (range) { return range + ' espèces'; },
    'leg.none': 'Aucune observation',
    'leg.choroNote': 'Suit les filtres. Les décomptes dépendent de l’effort d’observation dans chaque secteur.',
    'leg.densityTitle': 'Densité des observations signalées',
    'leg.fewer': 'Moins d’observations', 'leg.more': 'Plus d’observations',
    'leg.densityNote': 'Montre où les observations sont signalées (iNaturalist et Sentinelle, selon les couches actives), pas l’abondance des plantes.',
    'leg.risk': 'Risque', 'leg.learnMore': 'en savoir plus',
    'leg.riskMoreAria': 'En savoir plus sur les niveaux de risque',
    'leg.high': 'Élevé', 'leg.moderate': 'Modéré', 'leg.low': 'Faible', 'leg.undetermined': 'Indéterminé',
    'leg.watchHide': 'Risque indéterminé (espèces à surveiller) : toucher pour masquer',
    'leg.watchShow': 'Risque indéterminé (espèces à surveiller) : toucher pour afficher',
    'leg.precise': 'Précise', 'leg.approx': 'Approx.', 'leg.accUnknown': 'Précision inconnue',
    'leg.observations': 'Observations', 'leg.circle': '(cercle)', 'leg.square': '(carré)',
    'leg.projects': 'Projets et initiatives',
    'leg.projectsMoreAria': 'En savoir plus sur les projets et initiatives',
    // boroughs and cities
    'place.Arrondissement': 'Arrondissement', 'place.Ville liée': 'Ville',
    'place.boroughs': 'Arrondissements', 'place.cities': 'Villes liées',
    'choro.tip': function (n, recs) { return n + (n > 1 ? ' espèces' : ' espèce') + '</strong> · ' + recs; },
    'choro.records': function (n) { return n + (n === '0' || n === '1' ? ' observation' : ' observations'); },
    // selection panel
    'sel.union': 'Arrondissements de Montréal (19)', 'sel.all': 'Toutes les observations',
    'sel.more': function (n) { return ' + ' + n + (n > 1 ? ' autres' : ' autre'); },
    'sel.unnamed': '(sans nom)',
    'sel.speciesSelected': function (n) { return n + ' espèces choisies'; },
    'sel.offTitle': 'Masquées sur la carte; activez-les sous Risque', 'sel.off': '(masqué)',
    'sel.projects': 'Projets et initiatives', 'sel.unavailable': 'Indisponible', 'sel.loading': 'Chargement…',
    'sel.orgUnknown': 'Organisme non précisé', 'sel.orgNote': 'Regroupés par organisme responsable.',
    'sel.guidance': function (name) { return 'Ce que dit ' + name + ' sur les plantes envahissantes ↗'; },
    'sel.guidanceNone': 'Que faire contre les plantes envahissantes',
    // project popups
    'proj.site': 'Site du projet', 'proj.siteTip': 'Là où les travaux ont lieu',
    'proj.area': 'Secteur du projet (approximatif)', 'proj.areaTip': 'Emplacements exacts non cartographiés',
    'proj.org': 'Adresse de l’organisme', 'proj.orgTip': 'Bureau ou point de rencontre',
    'proj.untitled': 'Projet sans titre', 'proj.community': 'Projet communautaire',
    'proj.species': 'Espèces visées', 'proj.notSpecified': 'Non précisé',
    'proj.speciesNotSpecified': '(espèce non précisée)',
    'proj.more': 'Sites du projet et travaux de restauration',
    'proj.sites': 'Sites :', 'proj.work': 'Travaux :', 'proj.marker': 'Repère :',
    'proj.reader': 'Suggéré par un lecteur et vérifié',
    'proj.checked': 'Sources du projet vérifiées : ',
    'proj.details': 'Détails du projet ↗', 'proj.update': 'Mise à jour du projet ↗',
    'proj.noSource': 'Lien source pas encore ajouté.',
    'proj.learnMore': 'En savoir plus sur les projets',
    'proj.count': function (n) { return n + ' projets'; },
    // explainer dialogs (data-info="…")
    dialogs: {
      priority: {
        title: 'Qu’est-ce qu’une espèce prioritaire au Québec?',
        body:
          '<p>Pour orienter et concentrer les efforts de lutte, le Québec désigne <strong>26 plantes envahissantes comme prioritaires</strong> ' +
            'dans la lutte contre les espèces exotiques envahissantes.</p>' +
          '<ul class="info-list">' +
            '<li><strong>Qui est inclus :</strong> les espèces à risque élevé pour la biodiversité et l’environnement, ainsi que certaines ' +
              'espèces à risque modéré ou faible, en raison de leurs effets sur la santé humaine, de préoccupations locales ou de l’état des connaissances.</li>' +
            '<li><strong>Priorité et risque sont distincts :</strong> une espèce prioritaire peut avoir un niveau de risque modéré ou faible.</li>' +
            '<li><strong>Exigences possibles :</strong> ces espèces peuvent aussi faire l’objet d’exigences, par exemple dans les ' +
              'projets encadrés par la Loi sur la qualité de l’environnement.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Source : ' + LINK(DIALOG_URLS.qcList, 'Liste des principales espèces exotiques envahissantes') +
            ', Gouvernement du Québec (liste mise à jour le 29 septembre 2026).</p>'
      },
      refee: {
        title: 'Que signifie « Culture et vente interdites »?',
        body:
          '<p>Cette espèce figure au <em>Règlement sur les espèces floristiques exotiques envahissantes</em> (REFEE) du Québec. ' +
            'Il vise 31 espèces de plantes, y compris leurs sous-espèces, variétés, cultivars et hybrides.</p>' +
          '<ul class="info-list">' +
            '<li><strong>La culture à des fins de multiplication est interdite.</strong> La culture comprend le semis, la transplantation, le bouturage et l’entretien des plants.</li>' +
            '<li><strong>La vente est interdite :</strong> plants entiers ou toute partie pouvant propager l’espèce, comme les racines, rhizomes, tiges, fruits ou graines.</li>' +
            '<li><strong>En vigueur depuis le 4 juin 2026.</strong> Pour six espèces (cabomba de Caroline, égopode podagraire, égéria dense, ' +
              'épine-vinette du Japon, myriophylle aquatique et nerprun bourdaine), l’interdiction de vente commence le 4 juin 2027.</li>' +
            '<li><strong>Exceptions limitées :</strong> la recherche scientifique encadrée et le roseau commun cultivé pour les marais filtrants. ' +
              'Pour l’épine-vinette du Japon, seuls les cultivars Emerald Carousel et Jade Carousel sont visés.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Les infractions peuvent entraîner des sanctions administratives pécuniaires et des amendes. Ceci est un résumé, pas un avis juridique; ' +
            'consultez le règlement pour les règles exactes.</p>' +
          '<p class="risk-info-note">Source : ' + LINK(DIALOG_URLS.refee, 'Décret 675-2026') + ', <em>Gazette officielle du Québec</em>, 20 mai 2026.</p>'
      },
      category: {
        title: 'Que signifient les catégories de plantes?',
        body:
          '<p>Dans les observations Sentinelle, la catégorie indique <strong>où et comment pousse la plante</strong> : ' +
            'sur la terre ferme ou dans l’eau. Elle aide à savoir où la chercher et comment elle se propage.</p>' +
          '<ul class="risk-info-list">' +
            '<li><div><strong>Plantes de milieux terrestres :</strong> poussent sur la terre ferme (terrains, boisés, bords de route). ' +
              '<em>Ex. : renouée du Japon, nerprun cathartique, alliaire officinale.</em></div></li>' +
            '<li><div><strong>Plantes émergentes :</strong> enracinées sous l’eau ou en sol détrempé, avec des tiges et des feuilles qui dépassent de l’eau ' +
              '(rives, marais, fossés). <em>Ex. : roseau commun, salicaire commune, butome à ombelle.</em></div></li>' +
            '<li><div><strong>Plantes aquatiques flottantes :</strong> leurs feuilles flottent à la surface de l’eau. ' +
              '<em>Ex. : châtaigne d’eau, faux-nymphéa pelté, hydrocharide grenouillette.</em></div></li>' +
            '<li><div><strong>Plantes aquatiques submergées :</strong> poussent entièrement sous l’eau. <em>Ex. : myriophylle à épis.</em></div></li>' +
          '</ul>' +
          '<p>Les plantes aquatiques se propagent souvent d’un plan d’eau à l’autre par des fragments accrochés aux embarcations ' +
            'et au matériel; il faut donc les nettoyer avant de changer de plan d’eau.</p>' +
          '<p class="risk-info-note">Les observations iNaturalist n’ont pas de catégorie. Source : ' +
            LINK(DIALOG_URLS.sentinel, 'Sentinelle – Espèces exotiques envahissantes') + ', MELCCFP (Données Québec).</p>'
      },
      presence: {
        title: 'Que signifie le statut au Québec?',
        body:
          '<p>Le statut provient de la liste des principales espèces exotiques envahissantes du gouvernement du Québec ' +
            '(ministère de l’Environnement). Il décrit l’espèce dans <strong>l’ensemble du Québec</strong>, ' +
            'pas seulement à Montréal ou sur cette carte :</p>' +
          '<ul class="info-list">' +
            '<li><strong>Établie :</strong> l’espèce est observée au Québec et il existe des preuves, ' +
              'ou de bonnes raisons de croire, qu’elle s’y maintient.</li>' +
            '<li><strong>Observation ponctuelle :</strong> l’espèce a été observée au Québec à quelques reprises, ' +
              'mais rien n’indique qu’elle s’y maintient.</li>' +
            '<li><strong>Absente :</strong> l’espèce n’a jamais été observée au Québec.</li>' +
          '</ul>' +
          '<p class="risk-info-note">La liste officielle peut tarder à refléter les observations récentes : une espèce indiquée comme absente ou ' +
            'ponctuelle peut donc avoir des points sur cette carte, par exemple une plantation de jardin ou une nouvelle arrivée.</p>' +
          '<p class="risk-info-note">Source : ' + LINK(DIALOG_URLS.qcList, 'Liste des principales espèces exotiques envahissantes') +
            ', Gouvernement du Québec (liste mise à jour le 29 septembre 2026).</p>'
      },
      risk: {
        title: 'Que signifient les niveaux de risque?',
        body:
          '<p>Le Québec classe les plantes exotiques envahissantes nuisibles selon leur risque connu pour la biodiversité et l’environnement :</p>' +
          '<ul class="risk-info-list">' +
            '<li>' + SW('high') + '<div><strong>Risque élevé :</strong> menace importante pour la biodiversité et le bon fonctionnement des écosystèmes.</div></li>' +
            '<li>' + SW('moderate') + '<div><strong>Risque modéré :</strong> peut nuire à certaines espèces indigènes ou perturber certains écosystèmes, sans causer d’impacts graves.</div></li>' +
            '<li>' + SW('low') + '<div><strong>Risque faible :</strong> les impacts sur la biodiversité et les écosystèmes sont limités.</div></li>' +
            '<li>' + SW('unknown') + '<div><strong>Risque indéterminé – espèces à surveiller</strong> (points gris sur la carte, masqués par défaut; activez-les dans le filtre Risque) : ' +
              'les impacts et le risque au Québec ne sont pas encore suffisamment connus.</div></li>' +
          '</ul>' +
          '<p class="risk-info-note">La priorité de lutte est une classification distincte : une espèce peut être prioritaire même si son niveau de risque est modéré ou faible.</p>' +
          '<p class="risk-info-note">Source : ' + LINK(DIALOG_URLS.riskGuidance, 'critères de risque et orientations de lutte') + ' du Québec.</p>'
      },
      projects: {
        title: 'Que sont les projets et initiatives?',
        body:
          '<p>Les repères bleus montrent des actions locales contre les plantes envahissantes dans la région de Montréal, ' +
            'menées par la Ville de Montréal, des arrondissements et villes, et des organismes communautaires et environnementaux.</p>' +
          '<ul class="info-list">' +
            '<li><strong>Ce qu’ils comprennent :</strong> des travaux de lutte, comme couper les plantes envahissantes ou les couvrir de bâches pour les étouffer, ' +
              'souvent suivis de plantations d’espèces indigènes, ainsi que des projets pilotes, des suivis et des activités bénévoles.</li>' +
            '<li><strong>Cliquez sur un repère</strong> pour voir qui mène le projet, quand, les espèces visées, les sites et méthodes, et les liens vers les sources.</li>' +
            '<li><strong>Ce que montre le repère :</strong> chaque fenêtre indique l’un de trois cas. ' +
              '<em>Site du projet</em> : là où les travaux ont lieu. ' +
              '<em>Secteur du projet (approximatif)</em> : quelque part dans le secteur; les emplacements exacts ne sont pas cartographiés. ' +
              '<em>Adresse de l’organisme</em> : un bureau ou un point de rencontre, pas le lieu des travaux. ' +
              'Les projets d’un même parc ou d’une même île sont regroupés.</li>' +
            '<li><strong>Liste non exhaustive :</strong> ce sont des projets choisis et vérifiés à la main (dernière vérification en octobre 2026). ' +
              'Des travaux peuvent avoir lieu dans des secteurs sans repère.</li>' +
            '<li><strong>Vous en connaissez un?</strong> Utilisez « Suggérer un projet » sur la carte. Les suggestions apparaissent après vérification.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Activez ou désactivez cette couche sous <strong>Couches</strong> sur la carte. Dans le catalogue des espèces, ' +
            'utilisez « Voir les projets et initiatives » pour voir les projets liés à une espèce.</p>'
      }
    },
    // "Suggest a project" (site/memory.js)
    'sug.button': 'Suggérer un projet', 'sug.picking': 'Cliquez sur la carte (ou appuyez pour annuler)',
    'sug.outside': 'Cet endroit est hors de la région de Montréal.',
    'sug.title': 'Suggérer un projet',
    'sug.intro': 'Vous connaissez des travaux de lutte contre les plantes envahissantes à Montréal? Parlez-nous-en. ' +
      'Les suggestions sont vérifiées avant d’apparaître sur la carte. ',
    'sug.required': 'Obligatoire',
    'sug.name': 'Nom du projet', 'sug.org': 'Organisme', 'sug.start': 'Année de début', 'sug.end': 'Année de fin',
    'sug.ongoing': 'En cours', 'sug.done': 'Ce qui a été fait',
    'sug.details': 'Sites du projet et travaux de restauration', 'sug.optional': '(facultatif)',
    'sug.sites': 'Sites', 'sug.sitesPh': 'p. ex. Arboretum Morgan, campus Macdonald',
    'sug.work': 'Travaux de restauration',
    'sug.workHint': function (n) { return '(une étape par ligne, jusqu’à ' + n + ')'; },
    'sug.workPh': 'p. ex. Arrachage à la main de l’alliaire officinale\nPlantes retirées ensachées et pesées',
    'sug.species': 'Espèces visées', 'sug.noSpecies': 'Aucune espèce précise',
    'sug.noSpeciesHint': '(la source parle des plantes envahissantes en général)',
    'sug.other': 'Autre plante, si elle n’est pas dans la liste : écrivez son nom latin ',
    'sug.otherHint': '(espèce, sous-espèce, hybride, genre, famille…, p. ex. Rhamnus cathartica)',
    'sug.otherPh': 'Commencez à taper un nom latin…',
    'sug.location': 'L’endroit où vous avez cliqué est',
    'sug.locSite': 'Là où les travaux ont lieu', 'sug.locArea': 'Quelque part dans le secteur du projet',
    'sug.locOrg': 'Le bureau ou le point de rencontre de l’organisme',
    'sug.source': 'Lien vers la source', 'sug.privacy': 'N’indiquez pas de noms de personnes ni d’adresses de domicile.',
    'sug.editNote': 'Nous pouvons modifier la description et les autres champs avant la publication, par exemple pour corriger une information erronée ou la mise en forme.',
    'sug.cancel': 'Annuler', 'sug.send': 'Envoyer pour vérification', 'sug.sending': 'Envoi…',
    'sug.tooManySteps': function (n) { return 'Indiquez au plus ' + n + ' étapes de restauration (une par ligne).'; },
    'sug.stepTooLong': function (n) { return 'Chaque étape de restauration doit compter moins de ' + n + ' caractères.'; },
    'sug.needName': 'Ajoutez le nom du projet.', 'sug.needOrg': 'Ajoutez l’organisme.',
    'sug.needStart': 'Ajoutez une année de début (1990 ou plus tard).',
    'sug.badEnd': 'L’année de fin doit être égale ou postérieure à l’année de début.',
    'sug.needDone': 'Décrivez brièvement ce qui a été fait.',
    'sug.needSpecies': 'Choisissez les espèces visées, ajoutez-en une sous « Autre plante » ou cochez « Aucune espèce précise ».',
    'sug.tooManySpecies': function (n) { return 'Choisissez au plus ' + n + ' espèces.'; },
    'sug.needLocation': 'Indiquez ce qu’est l’endroit où vous avez cliqué.',
    'sug.needSource': 'Ajoutez un lien source qui commence par https://',
    'sug.thanks': 'Merci! Votre suggestion apparaîtra après vérification.',
    'sug.saveFailed': 'L’envoi a échoué. Vérifiez les renseignements et réessayez.',
    'sug.offline': 'Impossible de joindre la base de données. Vérifiez votre connexion et réessayez.',
    'sug.rank': { species: 'espèce', subspecies: 'sous-espèce', variety: 'variété', form: 'forme', hybrid: 'hybride',
      genus: 'genre', genushybrid: 'hybride de genre', infrahybrid: 'hybride', family: 'famille', subfamily: 'sous-famille',
      tribe: 'tribu', subtribe: 'sous-tribu', subgenus: 'sous-genre', section: 'section', subsection: 'sous-section',
      complex: 'complexe', supertribe: 'supertribu', subvariety: 'sous-variété' }
  },

  // ------------------------------------------------------------ ENGLISH
  en: {
    locale: 'en-CA',
    'nav.brand': 'Invasive Plant Species in Montreal',
    'nav.home': 'Home', 'nav.map': 'Map', 'nav.catalog': 'Species Catalog',
    'nav.projects': 'Projects', 'nav.about': 'About', 'nav.lang': 'Language',
    'f.aria': 'Filter observations',
    'f.species': 'Species', 'f.speciesSearch': 'Search by common or Latin name…', 'f.allSpecies': 'All species',
    'f.risk': 'Risk', 'f.allRisk': 'All risk levels',
    'f.riskInfo': 'What do these risk levels mean?',
    'f.borough': 'Borough', 'f.boroughCity': ' / City', 'f.boroughAll': 'All',
    'f.boroughsMtl': 'Boroughs of Montreal',
    'f.year': 'Year', 'f.allYears': 'All years',
    'f.mapView': 'Map view',
    'mode.risk': 'Risk-colored points', 'mode.clusters': 'Grouped points',
    'mode.density': 'Observation density', 'mode.boroughs': 'Species per borough',
    'f.obsFilters': 'Observation filters', 'f.filtersShort': 'Filters',
    'f.accuracy': 'Location accuracy',
    'acc.precise': 'Precise (≤10 m)', 'acc.approx': 'Approximate (10–100 m)', 'acc.unknown': 'Unknown (not recorded)',
    'f.accNote': 'Applies to iNaturalist records. Unknown-accuracy records are hidden by default.',
    'f.photoOnly': 'With photo only',
    'f.qcStatus': 'Québec status', 'f.whatsThis': 'What’s this?',
    'pres.Established': 'Established', 'pres.Absent': 'Absent', 'pres.Single observation': 'Occasional observation',
    'f.presNote': 'Sentinelle records do not include a Québec status and are hidden while this filter is active.',
    'f.priorityOnly': 'Québec priority species only',
    'f.priorityInfo': 'What is a priority species?',
    'f.layers': 'Map layers', 'f.layersShort': 'Layers',
    'layer.inat': 'iNaturalist observations', 'layer.sentinel': 'Sentinelle records',
    'layer.projects': 'Projects & initiatives',
    'f.reset': 'Reset',
    'f.download': 'CSV',
    'f.downloadTitle': 'Download the filtered records (CSV, projects not included)',
    'f.downloadNone': 'No records',
    'sum.speciesAll': 'All', 'sum.species': function (n) { return n + ' selected'; },
    'sum.riskAll': 'All', 'sum.riskAllWatch': 'All + watch', 'sum.riskWatchOnly': 'Watch only',
    'sum.riskNone': 'None', 'sum.risk': function (n, watch) { return n + (watch ? ' + watch' : ' selected'); },
    'sum.boroughAll': 'All', 'sum.boroughsMtl': 'Boroughs of Montreal',
    'sum.boroughsMore': function (n) { return 'Boroughs + ' + n + ' more'; },
    'sum.boroughs': function (n) { return n + ' selected'; },
    'sum.yearAll': 'All', 'sum.years': function (n) { return n + ' selected'; },
    'sum.obsAll': 'All', 'sum.obsOn': function (n) { return n + ' on'; },
    'sum.layersOn': function (n) { return n + ' on'; },
    'sb.show': 'Show sidebar', 'sb.hide': 'Hide sidebar',
    'sb.summary': 'Summary', 'sb.trends': 'Observation trends',
    'bp.minimize': 'Minimize panel', 'common.close': 'Close',
    'status.loading': 'Loading observations…', 'status.unavailable': 'Data unavailable',
    'status.obs': function (n) { return n + (n === '1' ? ' observation' : ' observations'); },
    'status.of': function (n) { return 'of ' + n; },
    'status.species': function (n) { return n + ' species'; },
    'status.updated': 'iNaturalist data updated: ',
    'status.noRefresh': 'no successful refresh yet',
    'status.newObs': function (n) { return n + (n === '1' ? ' new qualifying observation' : ' new qualifying observations') + ' since previous refresh'; },
    'status.boroughs': function (n) { return n + (n === 1 ? ' borough' : ' boroughs'); },
    'status.cities': function (n) { return n + (n === 1 ? ' city' : ' cities'); },
    'err.observations': 'Could not load the observation data (places.geojson). The map is blank until the request succeeds.',
    'err.boundaries': 'Could not load the borough/city boundaries. The map still loads, but area filters and counts will be unavailable.',
    'err.sentinel': 'Could not load the Sentinelle data layer. The map stays available, but that layer is disabled.',
    'err.projects': 'Could not load the project data. Project points and initiative details are unavailable.',
    'map.attribution': 'Data: ' + LINK('https://www.inaturalist.org/', 'iNaturalist') + ' contributors · ' +
      LINK('https://www.donneesquebec.ca/recherche/dataset/especes-exotiques-envahissantes', 'MELCCFP') + ' (CC BY 4.0) · ' +
      LINK('https://donnees.montreal.ca/', 'Ville de Montréal') + ' (CC BY 4.0) · <a href="./#about">About</a>',
    'map.zoomIn': 'Zoom in', 'map.zoomOut': 'Zoom out',
    'near.button': 'What’s growing near me',
    'near.locating': 'Finding your location…',
    'near.denied': 'Location access was denied. Allow it in your browser to use this button.',
    'near.unavailable': 'Couldn’t find your location right now. Try again in a moment.',
    'near.unsupported': 'Your browser can’t share your location.',
    'near.outside': 'You seem to be outside the Montréal area this map covers.',
    'near.title': function (d) { return 'Within ' + d; },
    'near.distance': 'Distance',
    'near.summary': function (obs, sp) { return obs + (obs === '1' ? ' record' : ' records') + ' · ' + sp + ' species'; },
    'near.none': 'No records within this distance with the current filters.',
    'near.more': function (n) { return '+ ' + n + ' more species'; },
    'near.private': 'Your location stays in your browser: it isn’t saved or sent anywhere.',
    'near.filters': 'Based on the current filters.',
    'near.pick': 'Choose a spot on the map',
    'near.pickOther': 'Choose another spot',
    'near.picking': 'Click the map to choose a spot (Esc to cancel).',
    'near.pickOutside': 'That spot is outside the area this map covers. Choose a spot in the Montréal area.',
    'trend.year.title': 'Observation records by year', 'trend.year.subtitle': 'Click a year to filter the map.',
    'trend.year.context': 'Counts include both sources and follow other filters; the selected year filter is excluded.',
    'trend.month.title': 'Observation records by month', 'trend.month.subtitle': 'When in the year these plants get recorded.',
    'trend.month.context': 'Counts include both sources and follow all filters, including the year filter.',
    'trend.close': 'Close chart', 'trend.view': 'Chart view',
    'trend.byYear': 'By year', 'trend.byMonth': 'By month', 'trend.sources': 'Chart sources',
    'trend.caveat': 'These are reported records, not a measure of plant abundance. Changes may reflect reporting effort as well as changes in where plants are found.',
    'trend.emptyMonth': 'No dated records match the current filters.',
    'trend.emptyYear': 'No dated observation records are available.',
    'trend.before2013': 'Before 2013',
    'trend.rowLabel': function (label, inat, sent) { return label + ': ' + inat + ' iNaturalist and ' + sent + ' Sentinelle records'; },
    'trend.rowClick': '. Click to filter the map.',
    'months.short': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    'months.full': ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    'risk.high': 'High risk', 'risk.moderate': 'Moderate risk', 'risk.low': 'Low risk',
    'risk.unknown': 'Undetermined risk', 'risk.unknownSub': '(species to watch)',
    'pop.noPhoto': 'No photo', 'pop.photoCredit': 'Photo credit: ',
    'pop.observed': 'Observed', 'pop.by': 'By', 'pop.place': 'Place', 'pop.qcStatus': 'Québec status',
    'pop.regulation': 'Regulation', 'pop.banned': 'Cultivation & sale prohibited',
    'pop.approx': 'Approximate location (10–100 m)',
    'pop.unknownAcc': 'Location accuracy unknown (not recorded by the observer)',
    'pop.photoUnverified': 'Photo omitted — its license could not be verified.',
    'pop.photoNoReuse': function (lic) { return 'Photo omitted — photo license ' + lic + ' does not permit reuse.'; },
    'pop.allRights': 'All rights reserved', 'pop.viewInat': 'View on iNaturalist ↗',
    'pop.obsLicense': 'Observation license:', 'pop.observation': 'Observation',
    'pop.region': 'Region', 'pop.presence': 'Presence', 'pop.category': 'Category', 'pop.unknownName': 'Unknown',
    'sp.noneInArea': 'No species observed in the selected area', 'sp.noMatches': 'No matches',
    'sp.watchTag': 'undetermined', 'sp.watchTitle': 'Undetermined risk (species to watch)',
    'sp.onMap': function (n) { return n + ' species on the map'; },
    'tax.Group': 'Group', 'tax.Class': 'Class', 'tax.Order': 'Order', 'tax.Family': 'Family', 'tax.Genus': 'Genus',
    'tax.common': {
      Angiosperms: 'flowering plants', Eudicots: 'dicots', Monocots: 'monocots',
      Gymnosperms: 'conifers', Pinopsida: 'conifers', Polypodiopsida: 'ferns',
      Charophyceae: 'stoneworts', Rosids: 'rosids', Asterids: 'asterids',
      Amaranthaceae: 'amaranth family', Apiaceae: 'carrot family', Apocynaceae: 'dogbane family',
      Araceae: 'arum family', Asteraceae: 'daisy family', Balsaminaceae: 'balsam family',
      Berberidaceae: 'barberry family', Betulaceae: 'birch family', Boraginaceae: 'borage family',
      Brassicaceae: 'mustard family', Butomaceae: 'flowering-rush family', Cabombaceae: 'fanwort family',
      Caprifoliaceae: 'honeysuckle family', Celastraceae: 'staff-tree family', Characeae: 'stonewort family',
      Elaeagnaceae: 'oleaster family', Fabaceae: 'pea family (legumes)', Haloragaceae: 'water-milfoil family',
      Hydrocharitaceae: 'frogbit family', Iridaceae: 'iris family', Lamiaceae: 'mint family',
      Lythraceae: 'loosestrife family', Marsileaceae: 'water-clover family', Menyanthaceae: 'buckbean family',
      Onagraceae: 'evening primrose family', Pinaceae: 'pine family', Poaceae: 'grass family (grasses)',
      Polygonaceae: 'knotweed family', Pontederiaceae: 'pickerelweed family', Potamogetonaceae: 'pondweed family',
      Primulaceae: 'primrose family', Ranunculaceae: 'buttercup family', Rhamnaceae: 'buckthorn family',
      Rosaceae: 'rose family', Rubiaceae: 'madder family', Salviniaceae: 'floating fern family',
      Sapindaceae: 'soapberry family (maples)', Simaroubaceae: 'quassia family', Ulmaceae: 'elm family',
      Vitaceae: 'grape family'
    },
    'leg.choroTitle': 'Species recorded per borough',
    'leg.species': function (range) { return range + ' species'; },
    'leg.none': 'None recorded',
    'leg.choroNote': 'Follows the filters. Counts depend on how much people report in each area.',
    'leg.densityTitle': 'Reported observation density',
    'leg.fewer': 'Fewer records', 'leg.more': 'More records',
    'leg.densityNote': 'Shows where records are reported (iNaturalist and Sentinelle, as enabled), not how abundant plants are.',
    'leg.risk': 'Risk', 'leg.learnMore': 'learn more',
    'leg.riskMoreAria': 'Learn more about the risk levels',
    'leg.high': 'High', 'leg.moderate': 'Moderate', 'leg.low': 'Low', 'leg.undetermined': 'Undetermined',
    'leg.watchHide': 'Undetermined risk (species to watch): tap to hide',
    'leg.watchShow': 'Undetermined risk (species to watch): tap to show',
    'leg.precise': 'Precise', 'leg.approx': 'Approx.', 'leg.accUnknown': 'Accuracy unknown',
    'leg.observations': 'Observations', 'leg.circle': '(circle)', 'leg.square': '(square)',
    'leg.projects': 'Projects & initiatives',
    'leg.projectsMoreAria': 'Learn more about projects and initiatives',
    'place.Arrondissement': 'Borough', 'place.Ville liée': 'City',
    'place.boroughs': 'Boroughs', 'place.cities': 'Linked cities',
    'choro.tip': function (n, recs) { return n + ' species</strong> · ' + recs; },
    'choro.records': function (n) { return n + (n === '1' ? ' record' : ' records'); },
    'sel.union': 'Boroughs of Montreal (19)', 'sel.all': 'All observations',
    'sel.more': function (n) { return ' + ' + n + ' more'; },
    'sel.unnamed': '(unnamed)',
    'sel.speciesSelected': function (n) { return n + ' species selected'; },
    'sel.offTitle': 'Hidden on the map; turn on under Risk', 'sel.off': '(off)',
    'sel.projects': 'Projects & initiatives', 'sel.unavailable': 'Unavailable', 'sel.loading': 'Loading…',
    'sel.orgUnknown': 'Unspecified organization', 'sel.orgNote': 'Grouped by credited organization(s).',
    'sel.guidance': function (name) { return 'What ' + name + ' says about invasive plants ↗'; },
    'sel.guidanceNone': 'What you can do about invasive plants',
    'proj.site': 'Project site', 'proj.siteTip': 'Where the work happens',
    'proj.area': 'Project area (approximate)', 'proj.areaTip': 'Exact spots not mapped',
    'proj.org': 'Organization address', 'proj.orgTip': 'Office or meeting point',
    'proj.untitled': 'Untitled project', 'proj.community': 'Community project',
    'proj.species': 'Associated species', 'proj.notSpecified': 'Not specified',
    'proj.speciesNotSpecified': '(species not specified)',
    'proj.more': 'Project sites and restoration work',
    'proj.sites': 'Sites:', 'proj.work': 'Work:', 'proj.marker': 'Marker:',
    'proj.reader': 'Suggested by a reader and reviewed',
    'proj.checked': 'Project sources last checked: ',
    'proj.details': 'Original project details ↗', 'proj.update': 'Project update ↗',
    'proj.noSource': 'Source link not added yet.',
    'proj.learnMore': 'Learn more about projects',
    'proj.count': function (n) { return n + ' projects'; },
    dialogs: {
      priority: {
        title: 'What is a Québec priority species?',
        body:
          '<p>To guide and focus control efforts, Québec identifies <strong>26 invasive plant species as priorities</strong> ' +
            'in the fight against invasive species.</p>' +
          '<ul class="info-list">' +
            '<li><strong>Who is included:</strong> species at high risk to biodiversity and the environment, plus some ' +
              'moderate- or low-risk species, because of their harm to human health, local concerns, or how much is known about them.</li>' +
            '<li><strong>Priority is not the same as risk:</strong> a priority species can have a moderate or low risk level.</li>' +
            '<li><strong>Possible requirements:</strong> these species can also be subject to requirements, for example in ' +
              'projects regulated under Québec’s Environment Quality Act.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Source: ' + LINK(DIALOG_URLS.qcList, 'Liste des principales espèces exotiques envahissantes') +
            ', Gouvernement du Québec (list updated September 29, 2026).</p>'
      },
      refee: {
        title: 'What does “Cultivation & sale prohibited” mean?',
        body:
          '<p>This species is listed in Québec’s <em>Règlement sur les espèces floristiques exotiques envahissantes</em> (REFEE), ' +
            'the regulation on invasive exotic plants. It covers 31 plant species, including their subspecies, varieties, cultivars and hybrids.</p>' +
          '<ul class="info-list">' +
            '<li><strong>Growing it to multiply it is prohibited.</strong> Growing includes sowing seeds, transplanting, taking cuttings and tending plants.</li>' +
            '<li><strong>Selling it is prohibited:</strong> whole plants or any part that can spread the species, such as roots, rhizomes, stems, fruit or seeds.</li>' +
            '<li><strong>In force since June 4, 2026.</strong> For six species (Carolina fanwort, ground elder, Brazilian waterweed, ' +
              'Japanese barberry, parrot feather and glossy buckthorn) the sale ban starts June 4, 2027.</li>' +
            '<li><strong>Limited exceptions:</strong> supervised scientific research, and common reed grown for wastewater-treatment wetlands. ' +
              'For Japanese barberry, only the Emerald Carousel and Jade Carousel cultivars are covered.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Violations can lead to monetary penalties and fines. This is a summary, not legal advice; ' +
            'see the regulation for the exact rules.</p>' +
          '<p class="risk-info-note">Source: ' + LINK(DIALOG_URLS.refee, 'Décret 675-2026') + ', <em>Gazette officielle du Québec</em>, May 20, 2026.</p>'
      },
      category: {
        title: 'What do the plant categories mean?',
        body:
          '<p>In Sentinelle records, the category says <strong>where and how the plant grows</strong>: ' +
            'on land or in water. It tells you where to look for it and how it spreads.</p>' +
          '<ul class="risk-info-list">' +
            '<li><div><strong>Land plants</strong> (<em>Plantes de milieux terrestres</em>): grow on dry land (yards, woods, roadsides). ' +
              '<em>E.g. Japanese knotweed, common buckthorn, garlic mustard.</em></div></li>' +
            '<li><div><strong>Emergent plants</strong> (<em>Plantes émergentes</em>): rooted underwater or in soggy soil, with stems and leaves ' +
              'rising above the water (shorelines, marshes, ditches). <em>E.g. common reed, purple loosestrife, flowering rush.</em></div></li>' +
            '<li><div><strong>Floating aquatic plants</strong> (<em>Plantes aquatiques flottantes</em>): leaves float on the water’s surface. ' +
              '<em>E.g. water chestnut, yellow floating heart, European frog-bit.</em></div></li>' +
            '<li><div><strong>Submerged aquatic plants</strong> (<em>Plantes aquatiques submergées</em>): grow entirely underwater. ' +
              '<em>E.g. Eurasian water-milfoil.</em></div></li>' +
          '</ul>' +
          '<p>Aquatic plants often spread between lakes and rivers as fragments caught on boats and equipment, ' +
            'so clean them before moving to another body of water.</p>' +
          '<p class="risk-info-note">iNaturalist records have no category. Source: ' +
            LINK(DIALOG_URLS.sentinel, 'Sentinelle – Espèces exotiques envahissantes') + ', MELCCFP (Données Québec).</p>'
      },
      presence: {
        title: 'What does the Québec status mean?',
        body:
          '<p>The status comes from the Québec government’s list of main invasive species ' +
            '(Ministère de l’Environnement). It describes the species across <strong>all of Québec</strong>, ' +
            'not just Montréal or this map:</p>' +
          '<ul class="info-list">' +
            '<li><strong>Established</strong> (<em>Établie</em>): the species is observed in Québec and there is evidence, ' +
              'or good reason to believe, that it survives there.</li>' +
            '<li><strong>Occasional observation</strong> (<em>Observation ponctuelle</em>): the species has been observed in Québec ' +
              'on some occasions, but there is no evidence that it survives.</li>' +
            '<li><strong>Absent</strong> (<em>Absente</em>): the species has never been observed in Québec.</li>' +
          '</ul>' +
          '<p class="risk-info-note">The official list can lag behind recent sightings, so a species listed as Absent or Occasional ' +
            'may still have points on this map, for example a garden planting or a new arrival.</p>' +
          '<p class="risk-info-note">Source: ' + LINK(DIALOG_URLS.qcList, 'Liste des principales espèces exotiques envahissantes') +
            ', Gouvernement du Québec (list updated September 29, 2026).</p>'
      },
      risk: {
        title: 'What do the risk levels mean?',
        body:
          '<p>Québec classifies harmful invasive plant species by their known risk to biodiversity and the environment:</p>' +
          '<ul class="risk-info-list">' +
            '<li>' + SW('high') + '<div><strong>High risk:</strong> a major threat to biodiversity and the proper functioning of ecosystems.</div></li>' +
            '<li>' + SW('moderate') + '<div><strong>Moderate risk:</strong> may harm some native species or disrupt some ecosystems, but without causing severe impacts.</div></li>' +
            '<li>' + SW('low') + '<div><strong>Low risk:</strong> impacts on biodiversity and ecosystems are limited.</div></li>' +
            '<li>' + SW('unknown') + '<div><strong>Undetermined risk — species to watch</strong> (grey dots on the map, off by default; turn them on in the Risk filter): impacts and risk in Québec are not yet sufficiently understood.</div></li>' +
          '</ul>' +
          '<p class="risk-info-note">Priority for control is a separate classification: a species can be a priority even if its risk level is moderate or low.</p>' +
          '<p class="risk-info-note">Source: Québec’s ' + LINK(DIALOG_URLS.riskGuidance, 'risk criteria and control guidance') + '.</p>'
      },
      projects: {
        title: 'What are projects & initiatives?',
        body:
          '<p>The blue markers show local efforts to control invasive plants in the Montréal area, ' +
            'led by the Ville de Montréal, individual boroughs and cities, and community and environmental organizations.</p>' +
          '<ul class="info-list">' +
            '<li><strong>What they include:</strong> control work such as cutting invasive plants or covering them with tarps to smother them, ' +
              'often followed by planting native species, as well as pilot projects, monitoring, and volunteer activities.</li>' +
            '<li><strong>Click a marker</strong> to see who runs the project, when, its target species, the sites and methods involved, and links to the original sources.</li>' +
            '<li><strong>What the marker shows:</strong> each popup says one of three things. ' +
              '<em>Project site</em>: where the work happens. ' +
              '<em>Project area (approximate)</em>: somewhere in the area; exact work spots are not mapped. ' +
              '<em>Organization address</em>: an office or meeting point, not where the work happens. ' +
              'Projects in the same park or island are grouped together.</li>' +
            '<li><strong>Not a complete list:</strong> these are selected projects that were checked by hand (last in October 2026). ' +
              'Areas without a marker may still have control work happening.</li>' +
            '<li><strong>Know of one?</strong> Use “Suggest a project” on the map. Suggestions appear after they are reviewed.</li>' +
          '</ul>' +
          '<p class="risk-info-note">Turn this layer on or off under <strong>Map layers</strong> on the map. In the species catalog, ' +
            'use “View projects &amp; initiatives” to see projects for a specific species.</p>'
      }
    },
    'sug.button': 'Suggest a project', 'sug.picking': 'Click the map (or press to cancel)',
    'sug.outside': 'That spot is outside the Montréal area.',
    'sug.title': 'Suggest a project',
    'sug.intro': 'Know of work to control invasive plants in Montréal? Tell us about it. ' +
      'Suggestions are reviewed before they appear on the map. ',
    'sug.required': 'Required',
    'sug.name': 'Project name', 'sug.org': 'Organization', 'sug.start': 'Start year', 'sug.end': 'End year',
    'sug.ongoing': 'Ongoing', 'sug.done': 'What was done',
    'sug.details': 'Project sites and restoration work', 'sug.optional': '(optional)',
    'sug.sites': 'Sites', 'sug.sitesPh': 'e.g. Morgan Arboretum, Macdonald Campus',
    'sug.work': 'Restoration work',
    'sug.workHint': function (n) { return '(one step per line, up to ' + n + ')'; },
    'sug.workPh': 'e.g. Pulled garlic mustard by hand\nBagged and weighed the plants removed',
    'sug.species': 'Species targeted', 'sug.noSpecies': 'No specific species named',
    'sug.noSpeciesHint': '(the source talks about invasive plants in general)',
    'sug.other': 'Other plant, if not listed: write its Latin name ',
    'sug.otherHint': '(a species, subspecies, hybrid, genus, family…, e.g. Rhamnus cathartica)',
    'sug.otherPh': 'Start typing a Latin name…',
    'sug.location': 'The location you clicked is',
    'sug.locSite': 'Where the work happens', 'sug.locArea': 'Somewhere in the project area',
    'sug.locOrg': 'The organization’s office or meeting point',
    'sug.source': 'Source link', 'sug.privacy': 'Please don’t include people’s names or home addresses.',
    'sug.editNote': 'We may edit the description and other fields before publishing, for example to fix incorrect information or formatting.',
    'sug.cancel': 'Cancel', 'sug.send': 'Send for review', 'sug.sending': 'Sending…',
    'sug.tooManySteps': function (n) { return 'List at most ' + n + ' restoration steps (one per line).'; },
    'sug.stepTooLong': function (n) { return 'Keep each restoration step under ' + n + ' characters.'; },
    'sug.needName': 'Add the project name.', 'sug.needOrg': 'Add the organization.',
    'sug.needStart': 'Add a start year (1990 or later).',
    'sug.badEnd': 'The end year must be the start year or later.',
    'sug.needDone': 'Say briefly what was done.',
    'sug.needSpecies': 'Choose the species targeted, add one under “Other plant”, or tick “No specific species named”.',
    'sug.tooManySpecies': function (n) { return 'Choose at most ' + n + ' species.'; },
    'sug.needLocation': 'Say what the location you clicked is.',
    'sug.needSource': 'Add a source link starting with https://',
    'sug.thanks': 'Thanks! Your suggestion will appear once it has been reviewed.',
    'sug.saveFailed': 'That could not be saved. Check the details and try again.',
    'sug.offline': 'Could not reach the database. Check your connection and try again.',
    'sug.rank': { genushybrid: 'genus hybrid', infrahybrid: 'hybrid' }
  }
};

// French common names for the species on the map (from iNaturalist, locale fr;
// subspecies without one use their species' name). Used when the page is in French.
const FR_SPECIES_NAMES = {
  'Acer ginnala': 'Érable de l’Amour',
  'Acer platanoides': 'Érable de Norvège',
  'Aegopodium podagraria': 'Égopode podagraire',
  'Ailanthus altissima': 'Ailante glanduleux',
  'Alliaria petiolata': 'Alliaire officinale',
  'Alnus glutinosa': 'Aulne glutineux',
  'Anthriscus sylvestris': 'Cerfeuil des bois',
  'Berberis thunbergii': 'Épine-vinette de Thunberg',
  'Berberis vulgaris': 'Épine-vinette commune',
  'Butomus umbellatus': 'Butome à ombelle',
  'Celastrus orbiculatus': 'Célastre asiatique',
  'Elaeagnus umbellata': 'Oléastre à ombelles',
  'Euonymus alatus': 'Fusain ailé',
  'Ficaria verna': 'Ficaire printanière',
  'Frangula alnus': 'Nerprun bourdaine',
  'Galium mollugo': 'Gaillet mollugine',
  'Helianthus tuberosus': 'Hélianthe tubéreux',
  'Heracleum mantegazzianum': 'Berce du Caucase',
  'Hesperis matronalis': 'Julienne des dames',
  'Hydrocharis morsus-ranae': 'Hydrocharide Grenouillette',
  'Impatiens glandulifera': 'Impatiente glanduleuse',
  'Iris pseudacorus': 'Iris faux-acore',
  'Lamium galeobdolon': 'Lamier jaune',
  'Lamium galeobdolon argentatum': 'Lamier jaune à feuilles argentées',
  'Lamium galeobdolon flavidum': 'Lamier jaune',
  'Lonicera japonica': 'Chèvrefeuille du Japon',
  'Lonicera morrowii': 'Chèvrefeuille de Morrow',
  'Lonicera tatarica': 'Chèvrefeuille de Tartarie',
  'Lonicera × bella': 'Chèvrefeuille joli',
  'Lupinus polyphyllus': 'Lupin des jardins',
  'Lysimachia nummularia': 'Lysimaque nummulaire',
  'Lythrum salicaria': 'Salicaire commune',
  'Miscanthus sacchariflorus': 'Miscanthus commun',
  'Myriophyllum spicatum': 'Myriophylle à épis',
  'Nitellopsis obtusa': 'Nitelle étoilée',
  'Nymphoides peltata': 'Faux-nymphéa pelté',
  'Parthenocissus quinquefolia': 'Vigne-vierge commune',
  'Petasites hybridus': 'Pétasite hybride',
  'Petasites japonicus': 'Pétasite du Japon',
  'Petasites japonicus giganteus': 'Pétasite du Japon',
  'Phalaris arundinacea': 'Baldingère faux-roseau',
  'Phragmites australis australis': 'Roseau commun d’Eurasie',
  'Pistia stratiotes': 'Laitue d’eau',
  'Pontederia crassipes': 'Jacinthe d’eau',
  'Potamogeton crispus': 'Potamot crépu',
  'Reynoutria japonica': 'Renouée du Japon',
  'Reynoutria sachalinensis': 'Renouée de Sakhaline',
  'Reynoutria × bohemica': 'Renouée de Bohême',
  'Rhamnus cathartica': 'Nerprun cathartique',
  'Rhamnus cathartica cathartica': 'Nerprun cathartique',
  'Robinia pseudoacacia': 'Robinier faux-acacia',
  'Rosa multiflora': 'Rosier multiflore',
  'Rosa rugosa': 'Rosier rugueux',
  'Stratiotes aloides': 'Stratiote faux-aloès',
  'Symphytum officinale': 'Consoude officinale',
  'Trapa natans': 'Châtaigne d’eau',
  'Ulmus pumila': 'Orme de Sibérie',
  'Valeriana officinalis': 'Valériane officinale',
  'Vinca minor': 'Petite pervenche',
  'Vincetoxicum nigrum': 'Dompte-venin noir',
  'Vincetoxicum rossicum': 'Dompte-venin de Russie'
};

// French versions of a project's fields (name_fr, description_fr, …) when the
// page is in French; English otherwise or when a French field is missing.
// Keys like the English name (used in links) are read from the original.
function localizedProject(p, lang) {
  if (lang !== 'fr' || !p) return p || {};
  const o = Object.assign({}, p);
  ['name', 'organization', 'year', 'description', 'project_area', 'actions'].forEach(function (k) {
    const v = p[k + '_fr'];
    if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)) o[k] = v;
  });
  return o;
}

// ---- Current language: saved choice, French by default ----
let LANG = 'fr';
try {
  const saved = localStorage.getItem('lang');
  if (saved === 'en' || saved === 'fr') LANG = saved;
} catch (e) { /* storage blocked: stay in French */ }
// ?lang=en / ?lang=fr in the address wins (and is saved), e.g. for sharing a link
(function () {
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'fr') {
    LANG = q;
    try { localStorage.setItem('lang', q); } catch (e) { /* ignore */ }
  }
})();
document.documentElement.lang = LANG;

// t('key') → text in the current language; function entries get the extra arguments
function t(key) {
  let v = I18N[LANG][key];
  if (v === undefined) v = I18N.en[key];   // missing translation: fall back to English
  if (typeof v === 'function') return v.apply(null, Array.prototype.slice.call(arguments, 1));
  return v === undefined ? key : v;
}
// Numbers formatted for the language ("6 692" / "6,692")
function fmt(n) { return Number(n).toLocaleString(t('locale')); }
// Display name for a species: French common name when in French, else the data's name
let catalogFrNames = null;   // French names from the species catalog (species-data.js), by genus + species
function speciesName(common, sci) {
  if (LANG !== 'fr') return common || sci || '';
  const s = (sci || '').trim();
  const binomial = s.split(' ').slice(0, 2).join(' ');
  if (!catalogFrNames && typeof SPECIES !== 'undefined') {
    catalogFrNames = {};
    SPECIES.forEach(function (sp) {
      if (sp.common_fr) catalogFrNames[String(sp.sci).replace(/ (subsp\.|spp\.).*$/, '').split(' ').slice(0, 2).join(' ')] = sp.common_fr;
    });
  }
  return FR_SPECIES_NAMES[s] || FR_SPECIES_NAMES[binomial] || (catalogFrNames && catalogFrNames[binomial]) || common || sci || '';
}
// "October 2026" (as written in the data files) → "octobre 2026" in French
function localDate(text) {
  if (LANG !== 'fr' || !text) return text;
  const en = I18N.en['months.full'], fr = I18N.fr['months.full'];
  return String(text).replace(/[A-Z][a-z]+/g, function (w) {
    const i = en.indexOf(w);
    return i === -1 ? w : fr[i].toLowerCase();
  });
}
// Explainer dialogs (site/info-dialogs.js) take their text from here on the map
window.infoDialogText = function (name) {
  const d = (I18N[LANG].dialogs || {})[name];
  return d ? { title: d.title, body: d.body, close: t('common.close') } : null;
};

// ---- Static page text: elements marked data-i18n / data-i18n-attr in map.html ----
function applyStaticText() {
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      const kv = pair.split(':');
      if (kv.length === 2) el.setAttribute(kv[0].trim(), t(kv[1].trim()));
    });
  });
  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    const on = btn.getAttribute('data-lang') === LANG;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}
applyStaticText();

// ---- EN | FR toggle: save the choice and reload in that language ----
document.querySelectorAll('[data-lang]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const lang = btn.getAttribute('data-lang');
    if (lang === LANG) return;
    try { localStorage.setItem('lang', lang); } catch (e) { /* not saved, still switch */ }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);   // also works when storage is blocked
    window.location.replace(url.toString());
  });
});

// ============================================================
// 1. MAP SETUP — starting view, bounds, base tiles
// ============================================================
const map = L.map('map', {
  maxBounds: [[45.05, -74.35], [46.00, -73.05]],
  minZoom: 10.4,
  maxBoundsViscosity: 1.0
}).setView([45.51, -73.58], 12);

// Dots, borough shapes and the island outline are drawn on one canvas instead
// of thousands of separate SVG shapes: much faster to pan and zoom.
// (One shared canvas, so boroughs underneath still get hovers and clicks.)
const VECTOR_CANVAS = L.canvas({ padding: 0.5, tolerance: 3 });

const POPUP_VIEWPORT_PADDING = 40;
let activeMapPopup = null;

function popupMaxHeight() {
  return Math.min(360, Math.max(100, map.getSize().y - 80));
}

function popupOptions(options) {
  return Object.assign({
    autoPan: true,
    autoPanPaddingTopLeft: [POPUP_VIEWPORT_PADDING, POPUP_VIEWPORT_PADDING],
    autoPanPaddingBottomRight: [POPUP_VIEWPORT_PADDING, POPUP_VIEWPORT_PADDING],
    maxHeight: popupMaxHeight()
  }, options);
}

function keepPopupVisible(popup) {
  popup.options.maxHeight = popupMaxHeight();
  popup.update();

  requestAnimationFrame(function () {
    if (activeMapPopup !== popup || !popup.isOpen()) return;
    const popupElement = popup.getElement();
    if (!popupElement) return;

    const popupBounds = popupElement.getBoundingClientRect();
    const mapBounds = map.getContainer().getBoundingClientRect();
    let offsetX = 0;
    let offsetY = 0;

    if (popupBounds.left < mapBounds.left + POPUP_VIEWPORT_PADDING) {
      offsetX = popupBounds.left - mapBounds.left - POPUP_VIEWPORT_PADDING;
    } else if (popupBounds.right > mapBounds.right - POPUP_VIEWPORT_PADDING) {
      offsetX = popupBounds.right - mapBounds.right + POPUP_VIEWPORT_PADDING;
    }

    if (popupBounds.top < mapBounds.top + POPUP_VIEWPORT_PADDING) {
      offsetY = popupBounds.top - mapBounds.top - POPUP_VIEWPORT_PADDING;
    } else if (popupBounds.bottom > mapBounds.bottom - POPUP_VIEWPORT_PADDING) {
      offsetY = popupBounds.bottom - mapBounds.bottom + POPUP_VIEWPORT_PADDING;
    }

    if (offsetX || offsetY) {
      map.panBy([offsetX, offsetY], { animate: true, duration: 0.2 });
    }
  });
}

// On phones the legend, buttons and sidebar float over the map and would
// cover popups, so they fade out while a popup is open (style.css, 700 px).
map.on('popupopen', function (event) {
  activeMapPopup = event.popup;
  document.documentElement.classList.add('map-popup-open');
  keepPopupVisible(activeMapPopup);
});

map.on('popupclose', function (event) {
  if (activeMapPopup === event.popup) activeMapPopup = null;
  if (!activeMapPopup) document.documentElement.classList.remove('map-popup-open');
});

map.on('resize', function () {
  if (activeMapPopup) keepPopupVisible(activeMapPopup);
});

function showDataLoadError(message, err) {
  const statusEl = document.getElementById('status');
  if (statusEl) {
    statusEl.innerHTML =
      '<div class="status-line status-line-main">' + t('status.unavailable') + '</div>' +
      '<div class="status-line">' + message + '</div>';
    statusEl.classList.add('is-error');
    statusEl.classList.remove('is-filtered');
  }

  const mapEl = document.getElementById('map');
  if (mapEl) {
    let errorPanel = mapEl.querySelector('.map-data-error');
    if (!errorPanel) {
      errorPanel = document.createElement('div');
      errorPanel.className = 'map-data-error';
      mapEl.appendChild(errorPanel);
    }
    errorPanel.textContent = message;
  }

  if (err) console.error(message, err);
}

// ---- Basemap ----
// Our own colours (cream land, sage parks, blue-grey water) drawn from
// OpenFreeMap's free vector tiles, so the map matches the field-guide look.
// If the browser can't draw it (no WebGL, or the style doesn't load), fall
// back to OpenStreetMap tiles with softened colour (.basemap-muted in style.css).
const BASEMAP_COLORS = {
  land: '#F1EBDD', park: '#DCE3C6', wood: '#D2DCBB', water: '#BFD3D4', waterLine: '#A9C2C4',
  residential: '#EDE6D6', building: '#E4DBC7', roadCasing: '#E0D5BD', road: '#FBF8F0',
  motorway: '#F3E6C4', motorwayCasing: '#D8C89F', rail: '#CFC4AB', boundary: '#A79D86',
  label: '#4E5B4F', labelHalo: '#F5F0E4', waterLabel: '#5D7B7E'
};

function addFallbackBasemap() {
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 20,
    className: 'basemap-muted',
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
}

function recolourBasemap(style) {
  const C = BASEMAP_COLORS;
  style.layers.forEach(function (l) {
    const id = l.id, p = l.paint = l.paint || {};
    if (l.type === 'background') p['background-color'] = C.land;
    else if (id === 'park') { p['fill-color'] = C.park; p['fill-opacity'] = 1; }
    else if (id === 'landcover_wood') { p['fill-color'] = C.wood; p['fill-opacity'] = 1; }
    else if (id === 'water') p['fill-color'] = C.water;
    else if (id === 'waterway') p['line-color'] = C.waterLine;
    else if (id === 'landuse_residential') p['fill-color'] = C.residential;
    else if (id === 'building') p['fill-color'] = C.building;
    else if (/motorway.*casing/.test(id)) p['line-color'] = C.motorwayCasing;
    else if (/motorway/.test(id) && l.type === 'line') p['line-color'] = C.motorway;
    else if (/casing/.test(id)) p['line-color'] = C.roadCasing;
    else if (/^highway|^road_/.test(id) && l.type === 'line') p['line-color'] = C.road;
    else if (/railway/.test(id)) p['line-color'] = C.rail;
    else if (/boundary/.test(id)) p['line-color'] = C.boundary;
    else if (l.type === 'symbol') {
      p['text-color'] = /water/.test(id) ? C.waterLabel : C.label;
      p['text-halo-color'] = C.labelHalo;
    }
  });
  return style;
}

(function addBasemap() {
  // Set now: the basemap arrives later (after its style downloads), but the
  // clustered layers need the map's max zoom as soon as they are built.
  map.setMaxZoom(20);
  const canvas = document.createElement('canvas');
  const webgl = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  if (!webgl || typeof L.maplibreGL !== 'function') { addFallbackBasemap(); return; }
  fetch('https://tiles.openfreemap.org/styles/positron')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (style) {
      L.maplibreGL({
        style: recolourBasemap(style),
        attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }).addTo(map);
    })
    .catch(function (err) {
      console.warn('Custom basemap unavailable, using OpenStreetMap tiles instead.', err);
      addFallbackBasemap();
    });
})();

// Data credits (the map page has no footer; full sources are on the home page)
map.attributionControl.addAttribution(t('map.attribution'));
// Zoom buttons' tooltips in the page language
(function () {
  const zin = map.getContainer().querySelector('.leaflet-control-zoom-in');
  const zout = map.getContainer().querySelector('.leaflet-control-zoom-out');
  if (zin) { zin.title = t('map.zoomIn'); zin.setAttribute('aria-label', t('map.zoomIn')); }
  if (zout) { zout.title = t('map.zoomOut'); zout.setAttribute('aria-label', t('map.zoomOut')); }
})();

// ============================================================
// 2. RISK → STYLE MAPPING — dot colours and labels
//    The colours themselves are set once in style.css (:root, --risk-*);
//    change them there to recolour dots, badges, legends and the catalog.
// ============================================================
const ROOT_CSS = getComputedStyle(document.documentElement);
function cssVar(name) { return ROOT_CSS.getPropertyValue(name).trim(); }
function riskColors(tier) {
  const v = '--risk-' + tier;
  return { fill: cssVar(v), line: cssVar(v + '-line'), soft: cssVar(v + '-soft'), text: cssVar(v + '-text') };
}
const RISK_COLORS = {
  high: riskColors('high'), moderate: riskColors('moderate'),
  low: riskColors('low'), unknown: riskColors('unknown')
};
const RISK_STYLE = {
  high:     { color: RISK_COLORS.high.line,     fillColor: RISK_COLORS.high.fill,     label: t('risk.high') },
  moderate: { color: RISK_COLORS.moderate.line, fillColor: RISK_COLORS.moderate.fill, label: t('risk.moderate') },
  low:      { color: RISK_COLORS.low.line,      fillColor: RISK_COLORS.low.fill,      label: t('risk.low') },
  unknown:  { color: RISK_COLORS.unknown.line,  fillColor: RISK_COLORS.unknown.fill,  label: t('risk.unknown') }
};
// Popup badges: pale background, dark text, coloured border
const RISK_BADGE = {};
Object.keys(RISK_COLORS).forEach(function (t) {
  const c = RISK_COLORS[t];
  RISK_BADGE[t] = { bg: c.soft, fg: c.text, border: c.fill };
});

// ---- Popup thumbnails ----
// The popup shows a 72 px thumbnail, so load iNaturalist's "square" photo
// (~7 KB) instead of "medium" (~170 KB); the medium one is kept for the
// click-to-enlarge view. Other photo hosts are left as they are.
function thumbUrl(url) {
  return /inaturalist/.test(url || '') ? url.replace(/\/(medium|large|original|small)\.(jpe?g|png)/i, '/square.$2') : url;
}
// Start downloading a dot's thumbnail on hover, so it's ready on click
const prefetchedThumbs = new Set();
function prefetchThumb(url) {
  if (!url || prefetchedThumbs.has(url)) return;
  prefetchedThumbs.add(url);
  new Image().src = thumbUrl(url);
}

// ---- Hovered iNaturalist dot (one at a time) ----
let hoveredDot = null;
function clearHoveredDot() {
  if (!hoveredDot) return;
  hoveredDot.layer.setStyle(hoveredDot.base);
  hoveredDot = null;
}
function setHoveredDot(layer, base) {
  if (hoveredDot && hoveredDot.layer === layer) return;
  clearHoveredDot();
  hoveredDot = { layer: layer, base: base };
  layer.setStyle({ radius: base.radius + 2.5, weight: base.weight + 1, color: '#111' });
  layer.bringToFront();
}
map.on('mouseout movestart zoomstart popupopen', clearHoveredDot);

function styleFor(props) {
  return RISK_STYLE[props.risk] || RISK_STYLE.unknown;
}


// ============================================================
// 3. FILTER STATE — the single source of truth for filters
//    filterState.risk starts with the three rated tiers ON; the watch list
//    ('unknown': on Québec's list but not yet rated) is OFF by default.
// ============================================================
const RATED_TIERS = ['high', 'moderate', 'low'];
function defaultRiskSet() { return new Set(RATED_TIERS); }
const filterState = {
  risk: defaultRiskSet(),
  boroughs: new Set(),
  species: new Set(),
  years: new Set(),        // empty = all years
  // Location accuracy classes to show (any combination). 'unknown' = no accuracy
  // recorded by the observer; off by default.
  accuracy: new Set(['precise', 'approximate']),
  photo: false,
  presence: new Set(),
  priorityOnly: false
};

const PHOTO_LICENSE_URLS = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC-BY': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-NC': 'https://creativecommons.org/licenses/by-nc/4.0/'
};

function normalizePriorityName(name) {
  return String(name || '').toLowerCase().trim()
    .replace(/×/g, 'x')
    .replace(/\s+subsp\.\s+/g, ' ')
    .replace(/\s+/g, ' ');
}

const normalizedPrioritySpecies = new Set(
  Array.from(PRIORITY_SPECIES, normalizePriorityName)
);

function isPrioritySpecies(name) {
  return normalizedPrioritySpecies.has(normalizePriorityName(name));
}

function hasReusableObservationLicense(properties) {
  const license = String(properties.license || '').trim().toLowerCase();
  return license !== '' && license !== 'arr' && license !== 'all rights reserved';
}

// ---- 3a. Layer + data state ----
let obsLayer = null;
let allFeatures = [];
let observationDataLoaded = false;
let boroughData = null;
let boroughsUnion = null;
let speciesCatalog = [];
let observationDensityLayer = null;
let boroughPolygonLayer = null;     // the interactive borough / city outlines
let mapMode = 'risk';
let thematicUpdatePending = false;

// ---- 3b. Sentinelle layer state ----
let sentinelLayer = null;
let sentinelFeatures = [];
let sentinelVisible = new URLSearchParams(window.location.search).get('source') === 'sentinel';
let clustersEnabled = false;

// ---- 3c. Community projects layer ----
let projectLayer = null;
let projectFeatures = [];          // base + reader projects, what the map shows
let baseProjectFeatures = [];      // from data/projects.geojson
let readerProjectFeatures = [];    // approved reader suggestions (site/memory.js)
let projectsVisible = true;
let projectsLoaded = false;
let projectsLoadFailed = false;
let projectsSourcesLastChecked = null;
let observationDataUpdatedAt = null;
let newObservationsLastRefresh = null;
let statusFeatures = [];

// ---- 3c. iNat visibility (analogous to sentinelVisible) ----
let inatVisible = true;

// ---- 3d. Region click-selection (separate from the filter) ----
let selectedBorough = null;
let selectedBoroughName = null;
let selectedIsUnion = false;


// ============================================================
// 3e. SHARED "WHAT'S ON THE MAP" SUMMARY BLOCK
//     Updates the badge in the top-right corner.
// ============================================================
// One key per species for both sources (genus + species, so subspecies and the
// two datasets' different common names don't count twice)
function speciesKeyAcrossSources(p) {
  const sci = (p.scientific_name || p.Nom_espece_latin || '').trim();
  const common = (p.common_name || p.common_name_en || p.Nom_espece_anglais || '').trim();
  return latinBinomial(sci) || common.toLowerCase();
}

function updateStatusSummary(filtered) {
  const el = document.getElementById('status');
  if (!el) return;
  statusFeatures = filtered;

  // Count only the layers that are switched on.
  // Unknown-accuracy records only count toward the total once they're switched on.
  // Same for "Undetermined risk" records: only once that box is ticked.
  const inatTotal = !inatVisible ? 0 : allFeatures.filter(function (f) {
    if (!filterState.accuracy.has('unknown') && isUnknownAccuracy(f.properties)) return false;
    if (!filterState.risk.has('unknown') && f.properties.risk === 'unknown') return false;
    return true;
  }).length;
  const inatShownList = inatVisible ? filtered : [];
  const sentinelOn = sentinelVisible && sentinelFeatures.length > 0;
  const sentinelShownList = sentinelOn
    ? sentinelFeatures.filter(function (f) { return passesSentinelFilters(f); })
    : [];
  const sentinelTotal = sentinelOn
    ? sentinelFeatures.filter(function (f) { return f.geometry !== null; }).length
    : 0;
  const shownList = inatShownList.concat(sentinelShownList);
  const total = inatTotal + sentinelTotal;
  const shown = shownList.length;

  const speciesSet = new Set();
  shownList.forEach(function (f) {
    const key = speciesKeyAcrossSources(f.properties || {});
    if (key) speciesSet.add(key);
  });

  let boroughCount = 0;
  let cityCount = 0;
  if (boroughData && window.turf && shown > 0) {
    const pts = shownList.map(function (f) {
      return turf.point([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
    });
    boroughData.features.forEach(function (b) {
      const hasPoint = pts.some(function (pt) {
        return turf.booleanPointInPolygon(pt, b);
      });
      if (!hasPoint) return;
      const t = ((b.properties.TYPE || '').trim());
      if (t === 'Arrondissement') boroughCount++;
      else if (t === 'Ville liée') cityCount++;
    });
  }

  let html = '<div class="status-line status-line-main">' +
               t('status.obs', fmt(shown)) +
               (shown !== total ? ' <span class="status-sub">' + t('status.of', fmt(total)) + '</span>' : '') +
             '</div>' +
             '</div>';
  // Split by source, only when Sentinelle is on (otherwise it's all iNaturalist)
  if (sentinelOn) {
    html += '<div class="status-line status-line-split">' +
      (inatVisible ? fmt(inatShownList.length) + ' iNaturalist · ' : '') +
      fmt(sentinelShownList.length) + ' Sentinelle</div>';
  }
  html += '<div class="status-line">' +
            t('status.species', fmt(speciesSet.size)) +
          '</div>';
  html += '<div class="status-line status-line-updated">' + t('status.updated') +
    (observationDataUpdatedAt
      ? new Date(observationDataUpdatedAt).toLocaleString(t('locale'), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })
      : t('status.noRefresh')) +
    '</div>';
  if (newObservationsLastRefresh !== null) {
    html += '<div class="status-line status-line-updated">' +
      t('status.newObs', fmt(newObservationsLastRefresh)) +
      '</div>';
  }

  if (boroughData) {
    html += '<div class="status-line">' +
              t('status.boroughs', boroughCount) +
              (cityCount ? ' · ' + t('status.cities', cityCount) : '') +
            '</div>';
  }

  el.innerHTML = html;
  el.classList.toggle('is-filtered', shown !== total);
}

fetch('data/refresh_metadata.json', { cache: 'no-store' })
  .then(function (response) {
    if (!response.ok) throw new Error('HTTP ' + response.status + ' loading refresh metadata');
    return response.json();
  })
  .then(function (metadata) {
    if (!metadata ||
        (metadata.last_updated !== null &&
          (typeof metadata.last_updated !== 'string' || Number.isNaN(Date.parse(metadata.last_updated)))) ||
        (metadata.new_observations !== null &&
          (!Number.isInteger(metadata.new_observations) || metadata.new_observations < 0))) {
      throw new Error('refresh_metadata.json contains invalid refresh metadata');
    }
    observationDataUpdatedAt = metadata.last_updated;
    newObservationsLastRefresh = metadata.new_observations;
    updateStatusSummary(statusFeatures);
  })
  .catch(function (error) {
    console.error('Could not load iNaturalist refresh metadata:', error);
  });


// ============================================================
// 4. SPECIES INDEX — builds the species list used in the popover
// ============================================================
function buildSpeciesCatalog() {
  const byKey = new Map();
  allFeatures.forEach(function (f) {
    const p = f.properties;
    const common = (p.common_name || '').trim();
    const sci = (p.scientific_name || '').trim();
    if (!common && !sci) return;
    const key = (common || sci) + '|' + sci;
    if (!byKey.has(key)) {
      // common: shown to readers (French name in French); commonEn: the data's own name, for search
      byKey.set(key, { key: key, common: speciesName(common, sci) || sci, commonEn: common, sci: sci, watch: false });
    }
    if (p.risk === 'unknown') byKey.get(key).watch = true;   // undetermined risk
  });
  speciesCatalog = Array.from(byKey.values()).sort(function (a, b) {
    return a.common.localeCompare(b.common);
  });
}


// ---- 4a. Open the map pre-filtered from the species catalog (?species=Latin name) ----
// Names are compared on genus + species so "Phragmites australis subsp. australis"
// (catalog) matches "Phragmites australis australis" (iNaturalist), and a genus
// entry ("Rhamnus spp.") matches every species in that genus.
function latinBinomial(name) {
  const parts = String(name || '').toLowerCase()
    .replace(/×/g, ' x ')
    .replace(/\b(var|subsp|ssp|f|forma)\.\s*/g, ' ')
    .split(/\s+/)
    .filter(function (w) { return w && w !== 'x'; });
  if (!parts.length) return '';
  if (!parts[1] || parts[1] === 'spp.' || parts[1] === 'sp.') return parts[0];
  return parts[0] + ' ' + parts[1];
}

let requestedSpeciesApplied = false;

// ?source=sentinel — the species only has Sentinelle records (sent by the catalog)
const requestedSentinelOnly = (function () {
  const q = new URLSearchParams(window.location.search);
  return q.get('source') === 'sentinel' && !!q.get('species');
})();

// Filter to the requested species using the Sentinelle records and zoom to them
function applyRequestedSentinelSpecies() {
  if (!requestedSentinelOnly) return;
  const target = latinBinomial(new URLSearchParams(window.location.search).get('species'));
  if (!target) return;
  const genusOnly = target.indexOf(' ') === -1;
  const matches = sentinelFeatures.filter(function (f) {
    const p = f.properties || {};
    const b = latinBinomial(p.scientific_name || p.Nom_espece_latin);
    return genusOnly ? b.split(' ')[0] === target : b === target;
  });
  if (!matches.length) return;
  filterState.species.clear();
  matches.forEach(function (f) {
    const p = f.properties;
    const en = (p.common_name_en || '').trim();
    const latin = (p.scientific_name || p.Nom_espece_latin || '').trim();
    filterState.species.add((en || latin) + '|' + latin);
  });
  updateSummaries();
  if (observationDataLoaded) buildObsLayer();
  buildSentinelLayer();
  if (typeof refreshSelectionPanel === 'function') refreshSelectionPanel();

  const bounds = L.geoJSON({ type: 'FeatureCollection', features: matches },
    { filter: function (f) { return f.geometry !== null; } }).getBounds();
  if (bounds.isValid()) map.fitBounds(bounds.pad(0.1), { maxZoom: 14 });
}

function applyRequestedSpecies() {
  const requested = new URLSearchParams(window.location.search).get('species');
  if (!requested) return false;
  const target = latinBinomial(requested);
  if (!target) return false;
  const genusOnly = target.indexOf(' ') === -1;
  const matches = speciesCatalog.filter(function (s) {
    const b = latinBinomial(s.sci);
    return genusOnly ? b.split(' ')[0] === target : b === target;
  });
  if (!matches.length) return false;
  filterState.species.clear();
  matches.forEach(function (s) { filterState.species.add(s.key); });
  // A watch-list species (from the catalog): switch the watch list on
  const keys = new Set(matches.map(function (s) { return s.key; }));
  const isWatch = allFeatures.some(function (f) {
    const p = f.properties;
    return p.risk === 'unknown' && keys.has(((p.common_name || '').trim() || (p.scientific_name || '').trim()) + '|' + (p.scientific_name || '').trim());
  });
  if (isWatch && !filterState.risk.has('unknown')) {
    filterState.risk.add('unknown');
    const watchBox = document.querySelector('input[data-risk="unknown"]');
    if (watchBox) watchBox.checked = true;
    updateMapLegend();
  }
  if (new URLSearchParams(window.location.search).get('accuracy') === 'all') {
    filterState.accuracy.add('unknown');
    syncAccuracyCheckboxes();
    updateMapLegend();
  }
  requestedSpeciesApplied = true;
  return true;
}


// ---- 4b. Open the map filtered to a whole taxon (?taxon=Family:Rhamnaceae) ----
// Sent by the catalog's "Scientific classification" panel. Uses the same
// groups as the species search (Group / Class / Order / Family / Genus).
function applyRequestedTaxon() {
  const raw = new URLSearchParams(window.location.search).get('taxon');
  if (!raw || raw.indexOf(':') === -1) return false;
  const label = raw.slice(0, raw.indexOf(':'));
  const name = raw.slice(raw.indexOf(':') + 1);
  const group = taxonGroups().find(function (g) { return g.label === label && g.name === name; });
  if (!group || !group.keys.size) return false;
  filterState.species.clear();
  group.keys.forEach(function (k) {
    filterState.species.add(k);
    showWatchListFor(k);   // undetermined-risk species in the group: show their grey dots
  });
  requestedSpeciesApplied = true;   // zoom to the selection, like ?species=
  return true;
}


// ============================================================
// 5. OBSERVATION FILTER — decides which iNat dots are visible
//    This is the core action's filtering logic.
// ============================================================
function isObscured(properties) {
  const v = properties.coordinates_obscured;
  return v === true || v === 'true' || v === 'True';
}

// Location precision: every iNaturalist record is downloaded with accuracy
// under 100 m. Records with a stated accuracy above 10 m are "approximate"
// (dashed outline); 10 m or better (or no accuracy value, e.g. Sentinelle)
// counts as precise.
const PRECISE_ACCURACY_M = 10;
function isApproximateLocation(properties) {
  const raw = properties.public_positional_accuracy;
  if (raw === null || raw === undefined || raw === '') return false;
  const accuracy = Number(raw);
  return Number.isFinite(accuracy) && accuracy > PRECISE_ACCURACY_M;
}

// No accuracy recorded at all: could be off by a few metres or a few kilometres.
// Hidden unless the reader turns on "Include records with unknown accuracy".
function isUnknownAccuracy(properties) {
  const blank = function (v) { return v === null || v === undefined || v === ''; };
  return blank(properties.positional_accuracy) && blank(properties.public_positional_accuracy);
}

// Location accuracy filter (precise / approximate / unknown), shared by the
// map dots and the summary panel
function passesAccuracyFilter(properties) {
  const accuracyClass = isUnknownAccuracy(properties)
    ? 'unknown'
    : (isApproximateLocation(properties) ? 'approximate' : 'precise');
  return filterState.accuracy.has(accuracyClass);
}

function passesFilters(f, ignoreSelectedYears, ignoreSelectedBoroughs) {
  if (f.geometry === null) return false;
  const p = f.properties;
  const ignoreYearFilter = ignoreSelectedYears === true;

  const tier = p.risk || 'unknown';
  if (!filterState.risk.has(tier)) return false;

  // Year filter
  if (!ignoreYearFilter && filterState.years.size > 0) {
    const y = (p.observed_on || '').slice(0, 4);
    if (!filterState.years.has(y)) return false;
  }

  const approximateLocation = isApproximateLocation(p);
  if (!passesAccuracyFilter(p)) return false;

  if (filterState.photo && !p.image_url) return false;
  if (filterState.presence.size > 0 && !filterState.presence.has(p.presence)) return false;
  if (filterState.priorityOnly && !isPrioritySpecies(p.scientific_name)) return false;

  if (filterState.species.size > 0) {
    const key = (p.common_name || p.scientific_name || '') + '|' + (p.scientific_name || '');
    if (!filterState.species.has(key)) return false;
  }

  if (!ignoreSelectedBoroughs && !inSelectedBoroughs(f)) return false;

  return true;
}

// True when no borough filter is set, or the point lies in a selected borough/city
function inSelectedBoroughs(f) {
  if (filterState.boroughs.size === 0 || !boroughData || !window.turf) return true;
  if (f.geometry === null) return false;
  const pt = turf.point([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
  if (filterState.boroughs.has('__boroughs__') && boroughsUnion &&
      turf.booleanPointInPolygon(pt, boroughsUnion)) return true;
  return boroughData.features.some(function (b) {
    if (!filterState.boroughs.has(nameEn(b))) return false;
    return turf.booleanPointInPolygon(pt, b);
  });
}

// ---- 5a. Species present in the selected boroughs (cached per borough selection) ----
let boroughSpeciesCacheKey = null;
let boroughSpeciesCounts = null;   // null = no borough filter → every species available
function speciesCountsInSelectedBoroughs() {
  const key = Array.from(filterState.boroughs).sort().join('||') + '#' + (boroughData ? 1 : 0);
  if (key === boroughSpeciesCacheKey) return boroughSpeciesCounts;
  boroughSpeciesCacheKey = key;
  if (filterState.boroughs.size === 0 || !boroughData || !window.turf) {
    boroughSpeciesCounts = null;
    return null;
  }
  const counts = new Map();
  allFeatures.forEach(function (f) {
    if (!inSelectedBoroughs(f)) return;
    const p = f.properties;
    const k = (p.common_name || p.scientific_name || '') + '|' + (p.scientific_name || '');
    counts.set(k, (counts.get(k) || 0) + 1);
  });
  boroughSpeciesCounts = counts;
  return counts;
}

// Catalog entries to offer in the Species filter: only those observed in the
// selected boroughs (plus any already checked, so they can be unchecked).
function availableSpecies() {
  const counts = speciesCountsInSelectedBoroughs();
  if (!counts) return speciesCatalog;
  return speciesCatalog.filter(function (s) {
    return counts.has(s.key) || filterState.species.has(s.key);
  });
}


// ============================================================
// 5b. SENTINELLE FILTER — same filters, Sentinelle column names
// ============================================================
function sentinelPassesSpeciesFilter(p) {
  if (filterState.species.size === 0) return true;
  const en    = (p.common_name_en || '').trim();
  const latin = (p.scientific_name || p['Nom_espece_latin'] || '').trim();
  return filterState.species.has((en || latin) + '|' + latin) ||
    filterState.species.has(latin + '|' + latin);
}

function inatPassesSpeciesFilter(p) {
  if (filterState.species.size === 0) return true;
  return filterState.species.has((p.common_name || p.scientific_name || '') + '|' + (p.scientific_name || ''));
}

function passesSentinelFilters(f, ignoreSelectedYears, ignoreSelectedBoroughs) {
  if (f.geometry === null) return false;
  const p = f.properties;
  const ignoreYearFilter = ignoreSelectedYears === true;

  const tier = p.risk || 'unknown';
  if (!filterState.risk.has(tier)) return false;

  // Year filter
  if (!ignoreYearFilter && filterState.years.size > 0) {
    const y = (p['Date_observation'] || '').slice(0, 4);
    if (!filterState.years.has(y)) return false;
  }

  if (filterState.photo && !p['Lien_photo']) return false;

  if (filterState.presence.size > 0 && !filterState.presence.has(p.Presence)) return false;
  if (filterState.priorityOnly &&
      !isPrioritySpecies(p.scientific_name || p['Nom_espece_latin'])) return false;

  if (!sentinelPassesSpeciesFilter(p)) return false;

  // Borough filter: Sentinelle points should respect the same geographic filter
  if (!ignoreSelectedBoroughs && filterState.boroughs.size > 0 && boroughData && window.turf) {
    const pt = turf.point([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
    let inside = false;

    if (filterState.boroughs.has('__boroughs__') && boroughsUnion) {
      if (turf.booleanPointInPolygon(pt, boroughsUnion)) inside = true;
    }
    if (!inside) {
      inside = boroughData.features.some(function (b) {
        if (!filterState.boroughs.has(nameEn(b))) return false;
        return turf.booleanPointInPolygon(pt, b);
      });
    }
    if (!inside) return false;
  }

  return true;
}

function observationYear(feature, source) {
  const props = feature.properties || {};
  const raw = source === 'sentinel' ? props.Date_observation : props.observed_on;
  const year = String(raw || '').slice(0, 4);
  return /^\d{4}$/.test(year) ? year : '';
}

// ---- Trend chart view: 'year' (click to filter) or 'month' (seasonality) ----
let trendView = 'year';
const MONTH_NAMES = t('months.short');
const MONTH_FULL = t('months.full');

function observationMonth(feature, source) {
  const props = feature.properties || {};
  const raw = source === 'sentinel' ? props.Date_observation : props.observed_on;
  const month = Number(String(raw || '').slice(5, 7));
  return month >= 1 && month <= 12 ? month - 1 : -1;
}

const TREND_TEXT = {
  year: { title: t('trend.year.title'), subtitle: t('trend.year.subtitle'), context: t('trend.year.context') },
  month: { title: t('trend.month.title'), subtitle: t('trend.month.subtitle'), context: t('trend.month.context') }
};

function setTrendView(view) {
  trendView = view;
  document.querySelectorAll('.trend-view-btn').forEach(function (btn) {
    const on = btn.getAttribute('data-view') === view;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const text = TREND_TEXT[view];
  const title = document.getElementById('trend-title');
  const subtitle = document.getElementById('trend-subtitle');
  const context = document.getElementById('trend-context');
  if (title) title.textContent = text.title;
  if (subtitle) subtitle.textContent = text.subtitle;
  if (context) context.textContent = text.context;
  renderObservationTrendChart();
}
document.querySelectorAll('.trend-view-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { setTrendView(btn.getAttribute('data-view')); });
});

// Month view: 12 rows, same bar style as the year view, not clickable
function renderMonthTrendChart(chart) {
  const counts = MONTH_NAMES.map(function () { return { inat: 0, sentinel: 0 }; });
  allFeatures.forEach(function (feature) {
    const month = observationMonth(feature, 'inat');
    if (month >= 0 && passesFilters(feature)) counts[month].inat++;
  });
  sentinelFeatures.forEach(function (feature) {
    const month = observationMonth(feature, 'sentinel');
    if (month >= 0 && passesSentinelFilters(feature)) counts[month].sentinel++;
  });
  const maxCount = Math.max.apply(null, counts.map(function (c) { return c.inat + c.sentinel; }).concat([1]));
  if (counts.every(function (c) { return c.inat + c.sentinel === 0; })) {
    chart.innerHTML = '<p class="trend-empty">' + t('trend.emptyMonth') + '</p>';
    return;
  }
  chart.innerHTML = counts.map(function (c, i) {
    const total = c.inat + c.sentinel;
    const label = t('trend.rowLabel', MONTH_FULL[i], fmt(c.inat), fmt(c.sentinel));
    const tip = fmt(c.inat) + ' iNaturalist · ' + fmt(c.sentinel) + ' Sentinelle';
    return '<div class="trend-row trend-row-static" role="img" aria-label="' + escapeAttr(label) +
      '" title="' + escapeAttr(tip) + '">' +
      '<span class="trend-year">' + MONTH_NAMES[i] + '</span>' +
      '<span class="trend-track" aria-hidden="true">' +
      '<span class="trend-bar-inat" style="width:' + (c.inat / maxCount) * 100 + '%"></span>' +
      '<span class="trend-bar-sentinel" style="width:' + (c.sentinel / maxCount) * 100 + '%"></span>' +
      '</span><span class="trend-total">' + fmt(total) + '</span></div>';
  }).join('');
}

function renderObservationTrendChart() {
  const chart = document.getElementById('trend-chart');
  if (!chart || chart.closest('.trend-panel').hidden) return;
  if (trendView === 'month') { renderMonthTrendChart(chart); return; }

  const years = new Set();
  const countsByYear = Object.create(null);

  function countFeature(feature, source, passesFilter, countKey) {
    const year = observationYear(feature, source);
    if (!year) return;
    years.add(year);
    if (!passesFilter(feature, true)) return;
    if (!countsByYear[year]) countsByYear[year] = { inat: 0, sentinel: 0 };
    countsByYear[year][countKey]++;
  }

  allFeatures.forEach(function (feature) {
    countFeature(feature, 'inat', passesFilters, 'inat');
  });
  sentinelFeatures.forEach(function (feature) {
    countFeature(feature, 'sentinel', passesSentinelFilters, 'sentinel');
  });

  const orderedYears = Array.from(years).sort();
  const buckets = [];
  const earlyYears = orderedYears.filter(function (year) { return Number(year) < 2013; });
  if (earlyYears.length) buckets.push({ label: t('trend.before2013'), years: earlyYears });
  orderedYears.filter(function (year) { return Number(year) >= 2013; }).forEach(function (year) {
    buckets.push({ label: year, years: [year] });
  });

  const counts = buckets.map(function (bucket) {
    const yearly = bucket.years.reduce(function (total, year) {
      const current = countsByYear[year] || { inat: 0, sentinel: 0 };
      total.inat += current.inat;
      total.sentinel += current.sentinel;
      return total;
    }, { inat: 0, sentinel: 0 });
    const inat = yearly.inat;
    const sentinel = yearly.sentinel;
    return { bucket: bucket, inat: inat, sentinel: sentinel, total: inat + sentinel };
  });
  const maxCount = Math.max.apply(null, counts.map(function (entry) { return entry.total; }).concat([1]));

  if (!counts.length) {
    chart.innerHTML = '<p class="trend-empty">' + t('trend.emptyYear') + '</p>';
    return;
  }

  chart.innerHTML = counts.map(function (entry) {
    const selectedCount = entry.bucket.years.filter(function (year) {
      return filterState.years.has(year);
    }).length;
    const selected = selectedCount === entry.bucket.years.length &&
      filterState.years.size > 0;
    const partial = selectedCount > 0 && !selected;
    const inatWidth = (entry.inat / maxCount) * 100;
    const sentinelWidth = (entry.sentinel / maxCount) * 100;
    const yearLabel = entry.bucket.years.join(',');
    const label = t('trend.rowLabel', entry.bucket.label, fmt(entry.inat), fmt(entry.sentinel)) + t('trend.rowClick');
    return '<button type="button" class="trend-row' +
      (selected ? ' is-selected' : '') + (partial ? ' is-partial' : '') +
      '" data-years="' + yearLabel + '" aria-pressed="' + selected +
      '" aria-label="' + escapeAttr(label) + '" title="' + escapeAttr(fmt(entry.inat) +
      ' iNaturalist · ' + fmt(entry.sentinel) + ' Sentinelle') + '">' +
      '<span class="trend-year">' + entry.bucket.label + '</span>' +
      '<span class="trend-track" aria-hidden="true">' +
      '<span class="trend-bar-inat" style="width:' + inatWidth + '%"></span>' +
      '<span class="trend-bar-sentinel" style="width:' + sentinelWidth + '%"></span>' +
      '</span><span class="trend-total">' + fmt(entry.total) + '</span></button>';
  }).join('');

  chart.querySelectorAll('.trend-row').forEach(function (row) {
    row.addEventListener('click', function () {
      const selectedYears = row.getAttribute('data-years').split(',');
      const allSelected = selectedYears.every(function (year) {
        return filterState.years.has(year);
      });

      if (filterState.years.size === 0) {
        filterState.years = new Set(selectedYears);
      } else if (allSelected) {
        selectedYears.forEach(function (year) { filterState.years.delete(year); });
      } else {
        selectedYears.forEach(function (year) { filterState.years.add(year); });
      }

      document.querySelectorAll('#f-year-list input[data-year]').forEach(function (checkbox) {
        checkbox.checked = filterState.years.has(checkbox.getAttribute('data-year'));
      });
      syncYearAllCheckbox();
      updateSummaries();
      buildObsLayer();
      buildSentinelLayer();
    });
  });
}

const trendOpen = document.getElementById('trend-open');
const trendClose = document.getElementById('trend-close');
const trendPanel = document.getElementById('trend-panel');

const mapSidebar = document.getElementById('map-sidebar');
const summaryTab = document.getElementById('sb-tab-summary');

// Desktop: "Summary" and "Observation trends" are tabs in the sidebar.
// Phone: the trends button still opens its own sheet.
function setTrendOpen(open) {
  trendPanel.hidden = !open;
  trendOpen.setAttribute('aria-expanded', String(open));
  trendOpen.setAttribute('aria-selected', String(open));
  trendOpen.classList.toggle('is-active', open);
  if (summaryTab) {
    summaryTab.classList.toggle('is-active', !open);
    summaryTab.setAttribute('aria-selected', String(!open));
  }
  if (mapSidebar) mapSidebar.dataset.tab = open ? 'trends' : 'summary';
  if (open) renderObservationTrendChart();
}

if (trendOpen && trendClose && trendPanel) {
  trendOpen.addEventListener('click', function () {
    setTrendOpen(true);
    if (window.matchMedia('(max-width: 700px)').matches) trendClose.focus();
  });
  if (summaryTab) summaryTab.addEventListener('click', function () { setTrendOpen(false); });

  function closeTrendPanel() {
    setTrendOpen(false);
    trendOpen.focus();
  }

  trendClose.addEventListener('click', closeTrendPanel);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !trendPanel.hidden) closeTrendPanel();
  });
}

function observationsForMap(ignoreBoroughFilter) {
  const features = [];
  if (inatVisible) {
    features.push.apply(features, allFeatures.filter(function (feature) {
      return passesFilters(feature, false, ignoreBoroughFilter);
    }));
  }
  if (sentinelVisible) {
    features.push.apply(features, sentinelFeatures.filter(function (feature) {
      return passesSentinelFilters(feature, false, ignoreBoroughFilter);
    }));
  }
  return features;
}

// ---- "Species per borough" view ----
// Which borough / city polygon each record falls in (computed once per record)
const boroughIndexCache = new WeakMap();
function boroughIndexOf(feature) {
  if (boroughIndexCache.has(feature)) return boroughIndexCache.get(feature);
  let index = -1;
  const g = feature.geometry;
  if (boroughData && window.turf && g && g.type === 'Point' && Array.isArray(g.coordinates)) {
    const pt = turf.point(g.coordinates);
    index = boroughData.features.findIndex(function (b) { return turf.booleanPointInPolygon(pt, b); });
  }
  boroughIndexCache.set(feature, index);
  return index;
}

function recordSpeciesKey(feature) {
  const p = feature.properties || {};
  return latinBinomial(p.scientific_name || p.Nom_espece_latin || '');
}

// Light → dark green; kept apart from the red / orange / yellow risk colours
const CHORO_COLORS = ['#e5f5e0', '#c7e9c0', '#a1d99b', '#74c476', '#31a354', '#006d2c'];
let choroplethBreaks = null;   // upper bounds of each class, for the legend

function boroughStats() {
  const stats = boroughData.features.map(function () { return { species: new Set(), obs: 0 }; });
  observationsForMap(false).forEach(function (feature) {
    const i = boroughIndexOf(feature);
    if (i < 0) return;
    stats[i].obs++;
    const key = recordSpeciesKey(feature);
    if (key) stats[i].species.add(key);
  });
  return stats;
}

function choroplethClasses(maxValue) {
  // Up to 6 equal steps with whole-number bounds, e.g. 1–5, 6–10, …
  const classes = Math.min(CHORO_COLORS.length, Math.max(1, maxValue));
  const step = Math.ceil(maxValue / classes);
  const breaks = [];
  for (let i = 1; i <= classes; i++) breaks.push(Math.min(maxValue, step * i));
  return breaks.filter(function (b, i, arr) { return i === 0 || b > arr[i - 1]; });
}

function choroplethColor(value) {
  if (!value || !choroplethBreaks) return null;
  for (let i = 0; i < choroplethBreaks.length; i++) {
    if (value <= choroplethBreaks[i]) return CHORO_COLORS[i + (CHORO_COLORS.length - choroplethBreaks.length)];
  }
  return CHORO_COLORS[CHORO_COLORS.length - 1];
}

// ---- Borough hover labels: never leave one behind ----
// Leaflet closes a sticky tooltip when it sees the mouse leave the borough,
// but that event can be missed (e.g. moving straight onto a dot or project
// pin, or a layer being redrawn under the cursor), leaving a label stuck on
// screen. So: allow only one open at a time, and close it as soon as the
// pointer is no longer over that borough's shape.
let openBoroughTooltip = null;   // the borough layer whose label is showing

function closeBoroughTooltip() {
  if (!openBoroughTooltip) return;
  const layer = openBoroughTooltip;
  openBoroughTooltip = null;
  layer.closeTooltip();
  layer.setStyle({ weight: mapMode === 'boroughs' ? 1 : BOROUGH_BASE_STYLE.weight,
                   opacity: mapMode === 'boroughs' ? 0.7 : BOROUGH_BASE_STYLE.opacity });
}

function keepBoroughTooltipsTidy() {
  boroughPolygonLayer.on('tooltipopen', function (e) {
    if (openBoroughTooltip && openBoroughTooltip !== e.layer) closeBoroughTooltip();
    openBoroughTooltip = e.layer;
  });
  boroughPolygonLayer.on('tooltipclose', function (e) {
    if (openBoroughTooltip === e.layer) openBoroughTooltip = null;
  });
  map.on('mousemove', function (e) {
    if (!openBoroughTooltip || !window.turf) return;
    const pt = turf.point([e.latlng.lng, e.latlng.lat]);
    if (!turf.booleanPointInPolygon(pt, openBoroughTooltip.feature)) closeBoroughTooltip();
  });
  map.on('mouseout movestart zoomstart popupopen', closeBoroughTooltip);
}

const BOROUGH_BASE_STYLE ={ color: '#666', weight: 1, opacity: 0.6, fillColor: cssVar('--brand-dark'), fillOpacity: 0.05 };

function updateBoroughChoropleth() {
  if (!boroughPolygonLayer || !boroughData) return;
  if (mapMode !== 'boroughs') {
    boroughPolygonLayer.eachLayer(function (layer) {
      layer.setStyle(BOROUGH_BASE_STYLE);
      layer.setTooltipContent(layer._baseTooltip);
    });
    return;
  }
  const stats = boroughStats();
  const maxSpecies = Math.max.apply(null, stats.map(function (s) { return s.species.size; }).concat([0]));
  choroplethBreaks = maxSpecies > 0 ? choroplethClasses(maxSpecies) : null;
  boroughPolygonLayer.eachLayer(function (layer) {
    const i = boroughData.features.indexOf(layer.feature);
    const s = stats[i] || { species: new Set(), obs: 0 };
    const n = s.species.size;
    const fill = choroplethColor(n);
    layer.setStyle({
      color: '#4d5a50', weight: 1, opacity: 0.7,
      fillColor: fill || '#ffffff',
      fillOpacity: fill ? 0.78 : 0.35
    });
    layer.setTooltipContent(layer._baseTooltip + '<br><strong>' + t('choro.tip', n, t('choro.records', fmt(s.obs))));
  });
  updateMapLegend();
}

function updateThematicMapLayers() {
  if (observationDensityLayer) {
    map.removeLayer(observationDensityLayer);
    observationDensityLayer = null;
  }
  updateBoroughChoropleth();
  if (mapMode === 'density') {
    const heatPoints = observationsForMap(false).filter(function (feature) {
      return feature.geometry && feature.geometry.type === 'Point' &&
        Array.isArray(feature.geometry.coordinates);
    }).map(function (feature) {
      return [feature.geometry.coordinates[1], feature.geometry.coordinates[0], 1];
    });
    if (heatPoints.length) {
      observationDensityLayer = L.heatLayer(heatPoints, {
        radius: 25,
        blur: 20,
        minOpacity: 0.18,
        maxZoom: 16,
        gradient: { 0.2: '#2c7bb6', 0.45: '#abd9e9', 0.65: '#ffffbf', 0.82: '#fdae61', 1: '#d7191c' }
      }).addTo(map);
    }
    return;
  }
}

function scheduleThematicMapLayerUpdate() {
  if (thematicUpdatePending) return;
  thematicUpdatePending = true;
  requestAnimationFrame(function () {
    thematicUpdatePending = false;
    updateThematicMapLayers();
  });
}


// ============================================================
// 6. RENDER OBSERVATIONS — builds the clustered iNat layer + popups
//    pointToLayer = the dot itself; onEachFeature = the popup.
// ============================================================
function buildObsLayer() {
  if (obsLayer) { map.removeLayer(obsLayer); obsLayer = null; }
  renderObservationTrendChart();
  // Wrap the call: Array.filter would pass (index, array) into the "ignore" flags
  const filtered = allFeatures.filter(function (f) { return passesFilters(f); });
  if (mapMode !== 'risk' || !inatVisible) {
    updateStatusSummary(filtered);
    scheduleThematicMapLayerUpdate();
    return;
  }

  // Watch-list (grey) dots first, so the rated risk dots draw on top of them
  const drawOrder = filtered.slice().sort(function (a, b) {
    return (a.properties.risk === 'unknown' ? 0 : 1) - (b.properties.risk === 'unknown' ? 0 : 1);
  });
  const observationMarkers = L.geoJSON(
    { type: 'FeatureCollection', features: drawOrder },
    {
      // ---- 6a. The dot itself ----
      pointToLayer: function (feature, latlng) {
        const p = feature.properties;
        const s = styleFor(p);
        const approximateLocation = isApproximateLocation(p);
        const unknownAccuracy = isUnknownAccuracy(p);
        if (!clustersEnabled && unknownAccuracy) {
          // Hollow ring: same risk colour, no fill
          return L.circleMarker(latlng, {
            renderer: VECTOR_CANVAS,
            radius: 6,
            weight: 2.5,
            color: s.fillColor,
            fillColor: s.fillColor,
            fillOpacity: 0
          });
        }
        if (!clustersEnabled) {
          return L.circleMarker(latlng, {
            renderer: VECTOR_CANVAS,
            radius: approximateLocation ? 7 : 6,
            weight: approximateLocation ? 2 : 1.5,
            dashArray: approximateLocation ? '3,3' : null,
            color: s.color,
            fillColor: s.fillColor,
            fillOpacity: approximateLocation ? 0.55 : 0.9
          });
        }

        const markerSize = approximateLocation ? 16 : 14;
        const marker = L.divIcon({
          className: '',
          html: '<span class="inat-observation-marker' + (approximateLocation ? ' is-approximate' : '') +
            (unknownAccuracy ? ' is-unknown-accuracy' : '') +
            '" style="--marker-stroke:' + s.color + ';--marker-fill:' + s.fillColor +
            ';--marker-opacity:' + (approximateLocation ? '0.55' : '0.9') + ';"></span>',
          iconSize: [markerSize, markerSize],
          iconAnchor: [markerSize / 2, markerSize / 2]
        });
        return L.marker(latlng, { icon: marker });
      },
      // ---- 6b. The popup HTML ----
      onEachFeature: function (feature, layer) {
        // Popup HTML is built only when the popup opens, not for every dot
        // on every filter change (thousands of dots, a handful of popups).
        layer.bindPopup(function () {
          const p = feature.properties;
          const s = styleFor(p);

          const badgeColors = {
            high:     RISK_BADGE.high,
            moderate: RISK_BADGE.moderate,
            low:      RISK_BADGE.low,
            unknown:  RISK_BADGE.unknown
          };
          const badge = badgeColors[p.risk] || badgeColors.unknown;

          const title = speciesName(p.common_name, p.scientific_name) || p.species_guess || (t('pop.observation') + ' ' + p.id);
          const approximateLocation = isApproximateLocation(p);

          let html = '<div class="popup-head">';
          if (p.image_url) {
            html += '<img class="popup-thumb" src="' + thumbUrl(p.image_url) + '" data-full="' + p.image_url + '" alt="">';
          } else {
            html += '<div class="popup-thumb popup-thumb-empty"><span>' + t('pop.noPhoto') + '</span></div>';
          }
          html += '<div class="popup-headtext">';
          html += '<div class="popup-title">' + title + '</div>';
          // Latin name links to this species' entry in the catalog
          const latinName = p.scientific_name || '';
          if (latinName) {
            const catalogUrl = 'site/species.html?species=' + encodeURIComponent(latinName);
            html += '<div class="popup-latin"><a class="popup-latin-link" href="' + escapeAttr(catalogUrl) +
              '"><em>' + escapeHtml(latinName) + '</em></a></div>';
          }
          html += '<button type="button" class="popup-badge popup-badge-info" data-info="risk" style="background:' + badge.bg + ';color:' + badge.fg + ';border:1px solid ' + badge.border + ';">' + s.label + '</button>';
          html += '</div></div>';
          if (p.image_url && p.photo_attribution && PHOTO_LICENSE_URLS[p.photo_license]) {
            html += '<div class="popup-photo-attribution">' + t('pop.photoCredit') +
              escapeHtml(p.photo_attribution) + ' · <a href="' +
              PHOTO_LICENSE_URLS[p.photo_license] +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(p.photo_license) + '</a></div>';
          }

          html += '<div class="popup-grid">';
          if (p.observed_on) html += '<div><span class="lbl">' + t('pop.observed') + '</span>' + p.observed_on + '</div>';
          if (p.user_login)  html += '<div><span class="lbl">' + t('pop.by') + '</span>' + p.user_login + '</div>';
          if (p.place_guess) html += '<div class="popup-grid-wide"><span class="lbl">' + t('pop.place') + '</span>' + p.place_guess + '</div>';
          if (p.presence) {
            const statusLabel = t('pres.' + p.presence);
            html += '<div class="popup-grid-wide"><span class="lbl">' + t('pop.qcStatus') + '</span>' +
              '<button type="button" class="popup-status-link" data-info="presence">' +
              escapeHtml(statusLabel) + '</button></div>';
          }
          if (p.banned) {
            html += '<div class="popup-grid-wide"><span class="lbl">' + t('pop.regulation') + '</span>' +
              '<button type="button" class="popup-status-link" data-info="refee">' +
              escapeHtml(t('pop.banned')) + '</button></div>';
          }
          html += '</div>';

          if (approximateLocation) html += '<div class="popup-approximate">' + t('pop.approx') + '</div>';
          if (isUnknownAccuracy(p)) html += '<div class="popup-approximate">' + t('pop.unknownAcc') + '</div>';
          if (p.photo_present && !p.image_url) {
            const photoLicense = p.photo_license || t('pop.allRights');
            const photoNote = !p.photo_license_verified
              ? t('pop.photoUnverified')
              : t('pop.photoNoReuse', photoLicense);
            html += '<div class="popup-photo-note">' + escapeHtml(photoNote) + '</div>';
          }
          if (p.url) html += '<a class="popup-btn" href="' + p.url + '" target="_blank" rel="noopener noreferrer">' + t('pop.viewInat') + '</a>';
          const license = p.license ? String(p.license).replace(/^CC-/, 'CC ') : t('pop.allRights');
          html += '<div class="popup-license"><span class="popup-license-label">' + t('pop.obsLicense') + '</span> ' + escapeHtml(license) + '</div>';
          return html;
        }, popupOptions({ maxWidth: 300, minWidth: 260 }));

        // Hover: keep the risk colour, just grow the dot and darken its outline.
        // (In "group nearby" mode the dots are HTML markers; style.css handles those.)
        if (layer instanceof L.CircleMarker) {
          const base = {
            radius: layer.options.radius,
            weight: layer.options.weight,
            color: layer.options.color
          };
          layer.on('mouseover', function () {
            setHoveredDot(layer, base);
            prefetchThumb(feature.properties.image_url);
          });
          layer.on('mouseout', function () { if (hoveredDot && hoveredDot.layer === layer) clearHoveredDot(); });
        }
      }
    }
  );

  if (!clustersEnabled) {
    obsLayer = observationMarkers.addTo(map);
    updateStatusSummary(filtered);
    scheduleThematicMapLayerUpdate();
    return;
  }

  obsLayer = L.markerClusterGroup({
    maxClusterRadius: 50,
    disableClusteringAtZoom: 16,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    zoomToBoundsOnClick: true,
    iconCreateFunction: function (cluster) {
      const count = cluster.getChildCount();
      const sizeClass = count < 100 ? 'small' : (count < 1000 ? 'medium' : 'large');
      const size = count < 100 ? 36 : (count < 1000 ? 44 : 52);
      return L.divIcon({
        html: '<div class="observation-cluster observation-cluster-' + sizeClass +
          '">' +
          fmt(count) + '</div>',
        className: '',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });
    }
  });
  obsLayer.addLayer(observationMarkers);
  map.addLayer(obsLayer);

  updateStatusSummary(filtered);
  scheduleThematicMapLayerUpdate();
}


// ============================================================
// 7. INITIAL LOAD — fetch places.geojson and draw the map
//    This is where the map first fits to the data bounds.
// ============================================================
fetch('data/places.geojson')
  .then(function (response) {
    if (!response.ok) throw new Error('HTTP ' + response.status + ' loading places.geojson');
    return response.json();
  })
  .then(function (data) {
    allFeatures = data.features.filter(function (feature) {
      const p = feature.properties || {};
      // Obscured coordinates are randomized within ~27 km — too imprecise to map
      if (isObscured(p)) return false;
      return hasReusableObservationLicense(p);
    });
    observationDataLoaded = true;
    buildSpeciesCatalog();
    applyRequestedSpecies();
    applyRequestedTaxon();
    buildYearList();
    populateSpeciesList();
    if (requestedSpeciesApplied) syncSpeciesAllCheckbox();
    updateSummaries();   // also writes the filter buttons' "All" / "Tous" in the page language
    buildObsLayer();
    if (boroughData) renderSelectionPanel();

    // Zoom to the requested species if one came from the catalog, else to everything
    const fitFeatures = requestedSpeciesApplied
      ? allFeatures.filter(function (f) {
          const p = f.properties;
          return filterState.species.has((p.common_name || p.scientific_name || '') + '|' + (p.scientific_name || ''));
        })
      : allFeatures;
    const allLayer = L.geoJSON(
      { type: 'FeatureCollection', features: fitFeatures },
      { filter: function (f) { return f.geometry !== null; } }
    );
    const bounds = allLayer.getBounds();
    // maxZoom keeps a single observation from zooming in to street level
    if (bounds.isValid() && !(requestedSentinelOnly && !requestedSpeciesApplied) &&
        !new URLSearchParams(window.location.search).get('project')) map.fitBounds(bounds.pad(0.1), { maxZoom: requestedSpeciesApplied ? 14 : 18 });
  })
  .catch(function (err) {
    showDataLoadError(t('err.observations'), err);
  });


// ============================================================
// 8. POPOVER OPEN/CLOSE — dropdown behaviour for the filter bar
// ============================================================
function closeAllPopovers() {
  document.querySelectorAll('.fp-panel').forEach(function (p) {
    p.hidden = true;
    p.style.removeProperty('left');
    p.style.removeProperty('top');
  });
  document.querySelectorAll('.fp-btn').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  hideSpSuggest();
}

document.querySelectorAll('.fp').forEach(function (wrap) {
  const btn = wrap.querySelector('.fp-btn');
  const panel = wrap.querySelector('.fp-panel');
  if (!btn || !panel) return;
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    const wasOpen = !panel.hidden;
    closeAllPopovers();
    if (!wasOpen) {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      if (window.matchMedia('(max-width: 700px)').matches) {
        const buttonBounds = btn.getBoundingClientRect();
        const panelBounds = panel.getBoundingClientRect();
        const margin = 8;
        panel.style.left = Math.max(
          margin,
          Math.min(buttonBounds.left, window.innerWidth - panelBounds.width - margin)
        ) + 'px';
        panel.style.top = Math.max(
          margin,
          Math.min(buttonBounds.bottom + 6, window.innerHeight - panelBounds.height - margin)
        ) + 'px';
      }
    }
  });
  panel.addEventListener('click', function (e) { e.stopPropagation(); });
});

document.addEventListener('click', closeAllPopovers);
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeAllPopovers();
});


// ============================================================
// 9. SUMMARY BADGES — the "All" / "N selected" labels on each button
// ============================================================
let speciesListBoroughKey = '';
function refreshSpeciesListForBoroughs() {
  const key = Array.from(filterState.boroughs).sort().join('||') + '#' + (boroughData ? 1 : 0);
  if (key === speciesListBoroughKey) return;
  speciesListBoroughKey = key;
  if (observationDataLoaded) {
    renderSpeciesList('');
    syncSpeciesAllCheckbox();
  }
}

function updateSummaries() {
  refreshSpeciesListForBoroughs();
  const spCount = filterState.species.size;
  const spSum = document.getElementById('fp-species-summary');
  if (spSum) {
    spSum.textContent = spCount === 0 ? t('sum.speciesAll') : t('sum.species', spCount);
    spSum.classList.toggle('is-set', spCount > 0);
  }

  const rSum = document.getElementById('fp-risk-summary');
  if (rSum) {
    const rated = RATED_TIERS.filter(function (t) { return filterState.risk.has(t); }).length;
    const watch = filterState.risk.has('unknown');
    // Short on the button; the full "Undetermined risk — species to watch" is in the filter panel
    rSum.textContent = rated === RATED_TIERS.length ? (watch ? t('sum.riskAllWatch') : t('sum.riskAll'))
      : (rated === 0 ? (watch ? t('sum.riskWatchOnly') : t('sum.riskNone')) : t('sum.risk', rated, watch));
    rSum.classList.toggle('is-set', !(rated === RATED_TIERS.length && !watch));
  }

  const bSum = document.getElementById('fp-borough-summary');
  if (bSum) {
    const bCount = filterState.boroughs.size;
    if (bCount === 0) { bSum.textContent = t('sum.boroughAll'); bSum.classList.remove('is-set'); }
    else if (filterState.boroughs.has('__boroughs__') && bCount === 1) {
      bSum.textContent = t('sum.boroughsMtl'); bSum.classList.add('is-set');
    } else if (filterState.boroughs.has('__boroughs__')) {
      bSum.textContent = t('sum.boroughsMore', bCount - 1); bSum.classList.add('is-set');
    } else {
      bSum.textContent = t('sum.boroughs', bCount); bSum.classList.add('is-set');
    }
  }

  const ySum = document.getElementById('fp-year-summary');
  if (ySum) {
    const n = filterState.years.size;
    ySum.textContent = n === 0 ? t('sum.yearAll') : (n === 1 ? Array.from(filterState.years)[0] : t('sum.years', n));
    ySum.classList.toggle('is-set', n > 0);
  }

  const observationOptions = [
    !accuracyIsDefault(),
    filterState.photo,
    filterState.presence.size > 0,
    filterState.priorityOnly
  ].filter(Boolean).length;
  const observationOptionsSummary = document.getElementById('fp-observation-options-summary');
  if (observationOptionsSummary) {
    observationOptionsSummary.textContent = observationOptions === 0 ? t('sum.obsAll') : t('sum.obsOn', observationOptions);
    observationOptionsSummary.classList.toggle('is-set', observationOptions > 0);
  }

  const mapLayers = [
    inatVisible,
    sentinelVisible,
    projectsVisible
  ].filter(Boolean).length;
  const mapLayersSummary = document.getElementById('fp-map-layers-summary');
  if (mapLayersSummary) {
    mapLayersSummary.textContent = t('sum.layersOn', mapLayers);
    mapLayersSummary.classList.toggle('is-set', mapLayers !== 2);
  }
}


// ============================================================
// 10. SPECIES LIST (POPOVER) — search + checkboxes for species
// ============================================================
function populateSpeciesList() {
  const listEl = document.getElementById('f-species-list');
  if (!listEl) return;
  renderSpeciesList('');
}

function renderSpeciesList(query) {
  const listEl = document.getElementById('f-species-list');
  if (!listEl) return;
  const q = (query || '').toLowerCase().trim();

  const counts = speciesCountsInSelectedBoroughs();
  const matches = availableSpecies().filter(function (s) {
    if (!q) return true;
    return speciesSearchText(s).indexOf(q) !== -1;
  });

  if (!matches.length) {
    listEl.innerHTML = '<div class="fp-empty">' +
      (counts ? t('sp.noneInArea') : t('sp.noMatches')) + '</div>';
    return;
  }

  listEl.innerHTML = matches.map(function (s) {
    const checked = filterState.species.has(s.key) ? ' checked' : '';
    return '<label class="fp-check">' +
             '<input type="checkbox" data-sp-key="' + escapeAttr(s.key) + '"' + checked + '>' +
             '<span>' + escapeHtml(s.common) +
               (s.sci ? ' <em style="color:#888">(' + escapeHtml(s.sci) + ')</em>' : '') +
               watchTag(s) +
               (counts ? ' <span class="fp-count">' + (counts.get(s.key) || 0) + '</span>' : '') +
             '</span>' +
           '</label>';
  }).join('');

  listEl.querySelectorAll('input[data-sp-key]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      const key = cb.getAttribute('data-sp-key');
      if (cb.checked) { filterState.species.add(key); showWatchListFor(key); }
      else filterState.species.delete(key);
      syncSpeciesAllCheckbox();
      updateSummaries();
      buildObsLayer();
      buildSentinelLayer();
      refreshSelectionPanel();
    });
  });
}

// ---- 10a0. Search text and undetermined-risk species ----
// iNaturalist's common names differ from the species catalog's for some
// species; let readers find them by either name.
const SPECIES_ALIASES = {
  'Euonymus alatus': 'burning bush',
  'Berberis vulgaris': 'common barberry',
  'Lysimachia nummularia': 'moneywort creeping jenny',
  'Lonicera japonica': 'golden-and-silver honeysuckle'
};
function speciesSearchText(s) {
  return (s.common + ' ' + (s.commonEn || '') + ' ' + s.sci + ' ' + (SPECIES_ALIASES[s.sci] || '')).toLowerCase();
}
function watchTag(s) {
  return s.watch ? ' <span class="sp-watch-tag" title="' + escapeAttr(t('sp.watchTitle')) + '">' + t('sp.watchTag') + '</span>' : '';
}
// Picking an undetermined-risk species turns those (normally hidden) dots on,
// otherwise the selection would show nothing.
function showWatchListFor(key) {
  if (filterState.risk.has('unknown')) return;
  const s = speciesCatalog.find(function (x) { return x.key === key; });
  if (!s || !s.watch) return;
  filterState.risk.add('unknown');
  const box = document.querySelector('input[data-risk="unknown"]');
  if (box) box.checked = true;
  updateMapLegend();
}

// ---- 10a1. Taxon groups in the species search ("dicots", "Rosaceae", "grasses") ----
// Built from the taxonomy in species-data.js (SPECIES[].tax): every family,
// order and main clade that has species on the map becomes a search result
// that selects all of its species at once.
const TAXON_COMMON = t('tax.common');   // plain names ("dicots", "buckthorn family") per language
// Which taxonomy fields become groups, and how they are labelled
const TAXON_LEVELS = [
  ['clade2', 'Group'], ['clade3', 'Group'], ['clade4', 'Group'], ['class', 'Class'],
  ['order', 'Order'], ['family', 'Family'], ['genus', 'Genus']
];
const TAXON_SKIP = { 'Core eudicots': true, Commelinids: true };   // too technical to offer
let taxonGroupsCache = null;
let taxonGroupsFor = -1;

function taxonGroups() {
  if (taxonGroupsFor === speciesCatalog.length && taxonGroupsCache) return taxonGroupsCache;
  if (typeof SPECIES === 'undefined') return [];
  const groups = new Map();
  // Map species keys by Latin genus + species (and by genus, for "Azolla spp.")
  const byBinomial = new Map();
  speciesCatalog.forEach(function (s) {
    const b = latinBinomial(s.sci);
    if (!byBinomial.has(b)) byBinomial.set(b, []);
    byBinomial.get(b).push(s.key);
  });
  function keysFor(sci) {
    const target = latinBinomial(sci);
    if (!target) return [];
    if (target.indexOf(' ') === -1) {     // genus-level catalog entry
      const out = [];
      byBinomial.forEach(function (keys, b) { if (b.split(' ')[0] === target) out.push.apply(out, keys); });
      return out;
    }
    return byBinomial.get(target) || [];
  }
  function add(level, name, keys) {
    if (!name || TAXON_SKIP[name] || !keys.length) return;
    const id = level + ':' + name;
    if (!groups.has(id)) groups.set(id, { label: level, name: name, common: TAXON_COMMON[name] || '', keys: new Set() });
    keys.forEach(function (k) { groups.get(id).keys.add(k); });
  }
  SPECIES.forEach(function (sp) {
    const tax = sp.tax || {};
    const keys = keysFor(sp.sci);
    if (!keys.length) return;
    TAXON_LEVELS.forEach(function (lv) { add(lv[1], tax[lv[0]], keys); });
    // Grasses and their relatives are filed under "Commelinids": count them as monocots too
    if (tax.clade3 === 'Commelinids') add('Group', 'Monocots', keys);
  });
  taxonGroupsCache = Array.from(groups.values());
  taxonGroupsFor = speciesCatalog.length;
  return taxonGroupsCache;
}

// Up to 3 groups matching the search text, limited to species available right now
function taxonGroupMatches(q) {
  const available = new Set(availableSpecies().map(function (s) { return s.key; }));
  // (a genus with a single species would just repeat that species in the suggestions)
  return taxonGroups().filter(function (g) { return g.label !== 'Genus' || g.keys.size > 1; }).map(function (g) {
    const keys = Array.from(g.keys).filter(function (k) { return available.has(k); });
    // Count species, not names: "Rhamnus cathartica cathartica" is the same species
    const n = new Set(keys.map(function (k) { return latinBinomial(k.split('|')[1] || k); })).size;
    return { g: g, keys: keys, n: n };
  }).filter(function (m) {
    if (!m.keys.length) return false;
    // search both languages' plain names, so "grasses" and "graminées" both work
    const text = (t('tax.' + m.g.label) + ' ' + m.g.label + ' ' + m.g.name + ' ' + m.g.common + ' ' +
      ((I18N.en['tax.common'] || {})[m.g.name] || '') + ' ' + ((I18N.fr['tax.common'] || {})[m.g.name] || '')).toLowerCase();
    return text.indexOf(q) !== -1;
  }).sort(function (a, b) {
    // names that start with the search text first, then bigger groups
    const ax = (a.g.name + ' ' + a.g.common).toLowerCase().indexOf(q) === 0 ? 0 : 1;
    const bx = (b.g.name + ' ' + b.g.common).toLowerCase().indexOf(q) === 0 ? 0 : 1;
    return ax - bx || b.n - a.n;
  }).slice(0, 3);
}

// ---- 10a. HTML escaping helpers ----
function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }

// ---- 10b. Species search with live suggestions ----
const spSearchInput = document.getElementById('f-species-search');
const spSuggestBox  = document.getElementById('f-species-suggest');
let spSuggestIndex = -1;

function hideSpSuggest() {
  if (spSuggestBox) spSuggestBox.hidden = true;
  spSuggestIndex = -1;
}

function showSpSuggest(query) {
  if (!spSuggestBox) return;
  const q = (query || '').toLowerCase().trim();
  if (!q) { hideSpSuggest(); return; }

  const groupMatches = taxonGroupMatches(q);
  const matches = availableSpecies().filter(function (s) {
    return speciesSearchText(s).indexOf(q) !== -1;
  }).slice(0, 8 - groupMatches.length);

  if (!matches.length && !groupMatches.length) {
    spSuggestBox.innerHTML = '<div class="ss-empty">' + t('sp.noMatches') + '</div>';
    spSuggestBox.hidden = false;
    return;
  }

  // Taxon groups first ("Family: Rhamnaceae - buckthorn family"), then species
  const groupHtml = groupMatches.map(function (m, i) {
    const allOn = m.keys.every(function (k) { return filterState.species.has(k); });
    return '<button type="button" class="ss-item ss-group' + (i === spSuggestIndex ? ' active' : '') + (allOn ? ' is-checked' : '') + '" ' +
             'data-group-keys="' + escapeAttr(JSON.stringify(m.keys)) + '">' +
             '<span class="ss-common"><span class="ss-group-label">' + escapeHtml(t('tax.' + m.g.label)) + ' :</span> ' + escapeHtml(m.g.name) +
               (m.g.common ? ' <span class="ss-group-common">\u2014 ' + escapeHtml(m.g.common) + '</span>' : '') + '</span>' +
             '<span class="ss-sci">' + t('sp.onMap', m.n) + '</span>' +
             (allOn ? '<span class="ss-tier tier-watch">\u2713</span>' : '') +
           '</button>';
  }).join('');
  spSuggestBox.innerHTML = groupHtml + matches.map(function (s, j) {
    const i = j + groupMatches.length;
    const checked = filterState.species.has(s.key);
    return '<button type="button" class="ss-item' + (i === spSuggestIndex ? ' active' : '') + (checked ? ' is-checked' : '') + '" ' +
             'data-sp-key="' + escapeAttr(s.key) + '">' +
             '<span class="ss-common">' + escapeHtml(s.common) + '</span>' +
             '<span class="ss-sci"><em>' + escapeHtml(s.sci) + '</em>' + watchTag(s) + '</span>' +
             (checked ? '<span class="ss-tier tier-watch">✓</span>' : '') +
           '</button>';
  }).join('');
  spSuggestBox.hidden = false;

  spSuggestBox.querySelectorAll('.ss-item').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const groupKeys = btn.getAttribute('data-group-keys');
      if (groupKeys) {
        // A taxon group: select all its species (or clear them if all are already on)
        const keys = JSON.parse(groupKeys);
        const allOn = keys.every(function (k) { return filterState.species.has(k); });
        keys.forEach(function (k) {
          if (allOn) filterState.species.delete(k);
          else { filterState.species.add(k); showWatchListFor(k); }
        });
      } else {
        const key = btn.getAttribute('data-sp-key');
        if (filterState.species.has(key)) filterState.species.delete(key);
        else { filterState.species.add(key); showWatchListFor(key); }
      }
      syncSpeciesAllCheckbox();
      updateSummaries();
      buildObsLayer();
      buildSentinelLayer();
      refreshSelectionPanel();
      renderSpeciesList(spSearchInput ? spSearchInput.value : '');
      showSpSuggest(spSearchInput ? spSearchInput.value : '');
    });
  });
}

if (spSearchInput) {
  spSearchInput.addEventListener('input', function (e) {
    renderSpeciesList(e.target.value);
    showSpSuggest(e.target.value);
  });
  spSearchInput.addEventListener('focus', function () {
    if (spSearchInput.value.trim()) showSpSuggest(spSearchInput.value);
  });
  spSearchInput.addEventListener('keydown', function (e) {
    if (spSuggestBox && !spSuggestBox.hidden) {
      const items = spSuggestBox.querySelectorAll('.ss-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        spSuggestIndex = Math.min(spSuggestIndex + 1, items.length - 1);
        items.forEach(function (it, i) { it.classList.toggle('active', i === spSuggestIndex); });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        spSuggestIndex = Math.max(spSuggestIndex - 1, 0);
        items.forEach(function (it, i) { it.classList.toggle('active', i === spSuggestIndex); });
      } else if (e.key === 'Enter' && spSuggestIndex >= 0 && items[spSuggestIndex]) {
        e.preventDefault();
        items[spSuggestIndex].click();
      } else if (e.key === 'Escape') {
        hideSpSuggest();
      }
    }
  });
}

document.addEventListener('click', function (e) {
  if (spSuggestBox && !spSuggestBox.hidden) {
    if (!spSuggestBox.contains(e.target) && e.target !== spSearchInput) hideSpSuggest();
  }
});

// ---- 10c. "All species" checkbox ----
document.getElementById('f-species-all').addEventListener('change', function (e) {
  if (e.target.checked) {
    filterState.species.clear();
    speciesCatalog.forEach(function (s) { filterState.species.add(s.key); });
  } else {
    filterState.species.clear();
  }
  renderSpeciesList(spSearchInput ? spSearchInput.value : '');
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
  refreshSelectionPanel();
});

function syncSpeciesAllCheckbox() {
  const all = document.getElementById('f-species-all');
  if (!all) return;
  all.checked = speciesCatalog.length > 0 && filterState.species.size === speciesCatalog.length;
}


// ============================================================
// 11. RISK CHECKBOXES — the Risk filter popover
// ============================================================
document.querySelectorAll('input[data-risk]').forEach(function (cb) {
  cb.addEventListener('change', function () {
    const risk = cb.getAttribute('data-risk');
    if (cb.checked) filterState.risk.add(risk);
    else filterState.risk.delete(risk);
    syncRiskAllCheckbox();
    updateSummaries();
    updateMapLegend();
    buildObsLayer();
    buildSentinelLayer();
    refreshSelectionPanel();   // dims / undims the "Undetermined risk" row
  });
});

document.getElementById('f-risk-all').addEventListener('change', function (e) {
  // "All risk levels" = the three rated tiers; the watch list has its own box
  RATED_TIERS.forEach(function (r) {
    if (e.target.checked) filterState.risk.add(r); else filterState.risk.delete(r);
  });
  document.querySelectorAll('input[data-risk]').forEach(function (cb) {
    if (cb.getAttribute('data-risk') !== 'unknown') cb.checked = e.target.checked;
  });
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
  refreshSelectionPanel();
});

function syncRiskAllCheckbox() {
  const all = document.getElementById('f-risk-all');
  if (!all) return;
  all.checked = RATED_TIERS.every(function (t) { return filterState.risk.has(t); });
}


// ============================================================
// 11b. YEAR FILTER — the Year filter popover
// ============================================================
function buildYearList() {
  const listEl = document.getElementById('f-year-list');
  if (!listEl) return;

  const years = new Set();
  allFeatures.forEach(function (f) {
    const y = (f.properties.observed_on || '').slice(0, 4);
    if (/^\d{4}$/.test(y)) years.add(y);
  });
  sentinelFeatures.forEach(function (f) {
    const y = (f.properties['Date_observation'] || '').slice(0, 4);
    if (/^\d{4}$/.test(y)) years.add(y);
  });

  const sorted = Array.from(years).sort().reverse();
  listEl.innerHTML = sorted.map(function (y) {
    const checked = filterState.years.has(y) ? ' checked' : '';
    return '<label class="fp-check">' +
             '<input type="checkbox" data-year="' + y + '"' + checked + '>' +
             '<span>' + y + '</span>' +
           '</label>';
  }).join('');

  listEl.querySelectorAll('input[data-year]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      const y = cb.getAttribute('data-year');
      if (cb.checked) filterState.years.add(y);
      else filterState.years.delete(y);
      syncYearAllCheckbox();
      updateSummaries();
      buildObsLayer();
      buildSentinelLayer();
    });
  });

  syncYearAllCheckbox();
}

function syncYearAllCheckbox() {
  const all = document.getElementById('f-year-all');
  if (!all) return;
  all.checked = filterState.years.size === 0;
}

const yearAllEl = document.getElementById('f-year-all');
if (yearAllEl) {
  yearAllEl.addEventListener('change', function () {
    filterState.years.clear();
    document.querySelectorAll('#f-year-list input[data-year]').forEach(function (cb) {
      cb.checked = false;
    });
    syncYearAllCheckbox();
    updateSummaries();
    buildObsLayer();
    buildSentinelLayer();
  });
}


// ============================================================
// 12. BOROUGH LIST (POPOVER) — the Borough / City filter popover
// ============================================================
function buildBoroughList() {
  if (!boroughData) return;
  const listEl = document.getElementById('f-borough-list');
  if (!listEl) return;

  const boroughs = [];
  const cities   = [];
  const seen = new Set();

  boroughData.features.forEach(function (f) {
    const t = ((f.properties.TYPE || '').trim());
    const n = nameEn(f);
    if (!n || seen.has(n)) return;
    seen.add(n);
    if (t === 'Arrondissement') boroughs.push(n);
    else if (t === 'Ville liée') cities.push(n);
  });

  boroughs.sort(function (a, b) { return a.localeCompare(b); });
  cities.sort(function (a, b) { return a.localeCompare(b); });

  let html = '';
  if (boroughs.length) {
    html += '<div class="fp-group-label">' + t('place.boroughs') + '</div>';
    boroughs.forEach(function (n) {
      html += '<label class="fp-check">' +
                '<input type="checkbox" data-boro="' + escapeAttr(n) + '">' +
                '<span>' + escapeHtml(n) + '</span>' +
              '</label>';
    });
  }
  if (cities.length) {
    html += '<div class="fp-group-label">' + t('place.cities') + '</div>';
    cities.forEach(function (n) {
      html += '<label class="fp-check">' +
                '<input type="checkbox" data-boro="' + escapeAttr(n) + '">' +
                '<span>' + escapeHtml(n) + '</span>' +
              '</label>';
    });
  }
  listEl.innerHTML = html;

  listEl.querySelectorAll('input[data-boro]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      const name = cb.getAttribute('data-boro');
      if (cb.checked) filterState.boroughs.add(name);
      else filterState.boroughs.delete(name);
      syncBoroughMeta();
      clearClickedBorough();
      updateSummaries();
      buildObsLayer();
      buildSentinelLayer();
      applyBoroughHighlightFromFilter();
      renderSelectionPanel();
    });
  });
}

// A borough clicked on the map takes priority in the summary panel. When the
// Borough / City filter changes, drop that click so the summary follows the filter.
function clearClickedBorough() {
  selectedBorough = null;
  selectedBoroughName = null;
  selectedIsUnion = false;
}

function syncBoroughMeta() {
  const all = document.getElementById('f-borough-all');
  const metro = document.getElementById('f-borough-metro');

  const allBoxes = Array.from(document.querySelectorAll('#f-borough-list input[data-boro]'));
  const total = allBoxes.length;
  const checked = allBoxes.filter(function (b) { return b.checked; }).length;

  if (all) all.checked = total > 0 && checked === total && !filterState.boroughs.has('__boroughs__');
  if (metro) metro.checked = filterState.boroughs.has('__boroughs__');
}

document.getElementById('f-borough-all').addEventListener('change', function (e) {
  const on = e.target.checked;
  filterState.boroughs.clear();
  document.querySelectorAll('#f-borough-list input[data-boro]').forEach(function (cb) {
    cb.checked = on;
    if (on) filterState.boroughs.add(cb.getAttribute('data-boro'));
  });
  const metro = document.getElementById('f-borough-metro');
  if (metro) metro.checked = false;
  clearClickedBorough();
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
  applyBoroughHighlightFromFilter();
  renderSelectionPanel();
});

document.getElementById('f-borough-metro').addEventListener('change', function (e) {
  const on = e.target.checked;
  if (on) {
    filterState.boroughs.add('__boroughs__');
  } else {
    filterState.boroughs.delete('__boroughs__');
  }
  clearClickedBorough();
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
  applyBoroughHighlightFromFilter();
  renderSelectionPanel();
});


// ============================================================
// 13. SIMPLE TOGGLES — location precision / photo / iNat / Sentinelle
// ============================================================
// Location accuracy: precise / approximate / unknown, any combination
function accuracyIsDefault() {
  return filterState.accuracy.size === 2 &&
    filterState.accuracy.has('precise') && filterState.accuracy.has('approximate');
}
function syncAccuracyCheckboxes() {
  document.querySelectorAll('#f-accuracy-list input[data-accuracy]').forEach(function (cb) {
    cb.checked = filterState.accuracy.has(cb.getAttribute('data-accuracy'));
  });
  updateMapLegend();
}
document.querySelectorAll('#f-accuracy-list input[data-accuracy]').forEach(function (cb) {
  cb.addEventListener('change', function () {
    const value = cb.getAttribute('data-accuracy');
    if (cb.checked) filterState.accuracy.add(value);
    else filterState.accuracy.delete(value);
    updateMapLegend();
    updateSummaries();
    buildObsLayer();
    buildSentinelLayer();
    renderSelectionPanel();
  });
});
document.getElementById('f-photo').addEventListener('change', function (e) {
  filterState.photo = e.target.checked;
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
});
document.querySelectorAll('#f-presence-list input[data-presence]').forEach(function (checkbox) {
  checkbox.addEventListener('change', function () {
    filterState.presence = new Set(
      Array.from(document.querySelectorAll('#f-presence-list input[data-presence]:checked'))
        .map(function (checked) { return checked.dataset.presence; })
    );
    updateSummaries();
    buildObsLayer();
    buildSentinelLayer();
  });
});
document.getElementById('f-priority').addEventListener('change', function (e) {
  filterState.priorityOnly = e.target.checked;
  updateSummaries();
  buildObsLayer();
  buildSentinelLayer();
});

// Sentinelle toggle (already on when the catalog sent a Sentinelle-only species)
if (sentinelVisible) document.getElementById('f-sentinel').checked = true;
document.getElementById('f-sentinel').addEventListener('change', function (e) {
  sentinelVisible = e.target.checked;
  updateSummaries();
  buildSentinelLayer();
  refreshSelectionPanel();
});


document.getElementById('f-projects').addEventListener('change', function (e) {
  projectsVisible = e.target.checked;
  updateSummaries();
  buildProjectLayer();
});

document.getElementById('f-map-mode').addEventListener('change', function (e) {
  // "Grouped points" is the risk-point view with nearby points clustered
  clustersEnabled = e.target.value === 'clusters';
  mapMode = clustersEnabled ? 'risk' : e.target.value;
  updateMapLegend();
  buildObsLayer();
  buildSentinelLayer();
});

// iNat toggle (same idea as Sentinelle toggle)
const inatToggleEl = document.getElementById('f-inat');
if (inatToggleEl) {
  inatToggleEl.addEventListener('change', function (e) {
    inatVisible = e.target.checked;
  updateSummaries();
  buildObsLayer();
  refreshSelectionPanel();
});
}


// ============================================================
// 14. RESET — the Reset button clears every filter
// ============================================================
document.getElementById('f-reset').addEventListener('click', function () {
  filterState.risk = defaultRiskSet();
  filterState.boroughs.clear();
  filterState.species.clear();
  filterState.years.clear();
  filterState.accuracy = new Set(['precise', 'approximate']);
  filterState.photo = false;
  filterState.presence.clear();
  filterState.priorityOnly = false;

  selectedBorough = null;
  selectedBoroughName = null;
  selectedIsUnion = false;

  document.querySelectorAll('input[data-risk]').forEach(function (cb) { cb.checked = cb.getAttribute('data-risk') !== 'unknown'; });
  document.getElementById('f-risk-all').checked = true;

  document.querySelectorAll('#f-borough-list input[data-boro]').forEach(function (cb) { cb.checked = false; });
  document.getElementById('f-borough-all').checked = false;
  document.getElementById('f-borough-metro').checked = false;

  document.querySelectorAll('#f-species-list input[data-sp-key]').forEach(function (cb) { cb.checked = false; });
  document.getElementById('f-species-all').checked = false;
  if (spSearchInput) spSearchInput.value = '';
  hideSpSuggest();

  document.querySelectorAll('#f-year-list input[data-year]').forEach(function (cb) { cb.checked = false; });
  const yearAllElReset = document.getElementById('f-year-all');
  if (yearAllElReset) yearAllElReset.checked = true;

  syncAccuracyCheckboxes();
  document.getElementById('f-photo').checked = false;
  document.querySelectorAll('#f-presence-list input[data-presence]').forEach(function (cb) { cb.checked = false; });
  document.getElementById('f-priority').checked = false;
  clustersEnabled = false;
  mapMode = 'risk';
  document.getElementById('f-map-mode').value = mapMode;
  updateMapLegend();

  sentinelVisible = false;
  const sentinelCb = document.getElementById('f-sentinel');
  if (sentinelCb) sentinelCb.checked = false;
  buildSentinelLayer();

  projectsVisible = true;
  document.getElementById('f-projects').checked = true;
  buildProjectLayer();

  inatVisible = true;
  const inatCb = document.getElementById('f-inat');
  if (inatCb) inatCb.checked = true;

  updateSummaries();
  buildObsLayer();
  clearHighlight();
  renderSelectionPanel();
});


// ============================================================
// 14b. DOWNLOAD — the records that pass the current filters, as a CSV.
//      iNaturalist and Sentinelle together (each only if its layer is on),
//      one row per record, same columns for both. Projects aren't included.
// ============================================================
const CSV_COLUMNS = ['source', 'record_id', 'date', 'scientific_name', 'common_name_en', 'common_name_fr',
  'risk', 'presence', 'latitude', 'longitude', 'location_accuracy_m', 'observer', 'licence', 'url', 'photo_url'];
// Column names and risk values in French when the page is in French
const CSV_HEADERS_FR = {
  source: 'source', record_id: 'id_observation', date: 'date', scientific_name: 'nom_latin',
  common_name_en: 'nom_commun_anglais', common_name_fr: 'nom_commun_francais', risk: 'risque',
  presence: 'presence', latitude: 'latitude', longitude: 'longitude', location_accuracy_m: 'precision_position_m',
  observer: 'observateur', licence: 'licence', url: 'lien', photo_url: 'lien_photo'
};
const CSV_RISK_FR = { high: 'élevé', moderate: 'modéré', low: 'faible', unknown: 'indéterminé' };

function frNameFor(latin, fallback) {
  const s = (latin || '').trim();
  const binomial = s.split(' ').slice(0, 2).join(' ');
  speciesName('', s);   // builds catalogFrNames if needed
  return FR_SPECIES_NAMES[s] || FR_SPECIES_NAMES[binomial] || (catalogFrNames && catalogFrNames[binomial]) || fallback || '';
}

function filteredRecordRows() {
  const rows = [];
  if (inatVisible) allFeatures.forEach(function (f) {
    if (!passesFilters(f)) return;
    const p = f.properties, c = f.geometry.coordinates;
    rows.push({
      source: 'iNaturalist', record_id: p.id, date: p.observed_on,
      scientific_name: p.scientific_name, common_name_en: p.common_name, common_name_fr: frNameFor(p.scientific_name, ''),
      risk: p.risk, presence: p.presence, latitude: c[1], longitude: c[0],
      location_accuracy_m: p.public_positional_accuracy || p.positional_accuracy,
      observer: p.user_login, licence: p.license, url: p.url, photo_url: p.image_url
    });
  });
  if (sentinelVisible) sentinelFeatures.forEach(function (f) {
    if (!passesSentinelFilters(f)) return;
    const p = f.properties, c = f.geometry.coordinates;
    const latin = (p.scientific_name || p.Nom_espece_latin || '').trim();
    rows.push({
      source: 'Sentinelle (MELCCFP)', record_id: p.Numero_observation, date: String(p.Date_observation || '').slice(0, 10),
      scientific_name: latin, common_name_en: p.common_name_en || p.Nom_espece_anglais,
      common_name_fr: frNameFor(latin, (p['Nom_espece_français'] || '').trim()),
      risk: p.risk, presence: p.Presence, latitude: c[1], longitude: c[0],
      location_accuracy_m: '', observer: '', licence: 'CC-BY-4.0', url: '', photo_url: p.Lien_photo
    });
  });
  return rows;
}

function csvCell(v) {
  if (v === null || v === undefined) return '';
  let s = String(v);
  // Text starting with = + - @ could run as a formula in a spreadsheet; numbers are safe
  if (typeof v !== 'number' && /^[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function downloadFilteredCsv() {
  const rows = filteredRecordRows();
  const btn = document.getElementById('f-download');
  if (!rows.length) {
    btn.textContent = t('f.downloadNone');
    setTimeout(function () { btn.textContent = t('f.download'); }, 2000);
    return;
  }
  const header = CSV_COLUMNS.map(function (k) { return LANG === 'fr' ? CSV_HEADERS_FR[k] : k; });
  const lines = [header.join(',')].concat(rows.map(function (r) {
    return CSV_COLUMNS.map(function (k) {
      let v = r[k];
      if (LANG === 'fr' && k === 'risk') v = CSV_RISK_FR[v] || v;
      if (LANG === 'fr' && k === 'presence' && v) v = t('pres.' + v);
      return csvCell(v);
    }).join(',');
  }));
  // BOM so Excel reads the accents (é, ç…) correctly
  const blob = new Blob(['\ufeff' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();   // today's date where the reader is, not UTC
  const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  a.download = (LANG === 'fr' ? 'plantes-envahissantes-montreal-' : 'invasive-plants-montreal-') + stamp + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}
document.getElementById('f-download').addEventListener('click', downloadFilteredCsv);


// ============================================================
// 15. LEGEND — bottom-left on desktop (the sidebar is on the right),
//     bottom-right on phones (beside the minimized summary bar)
// ============================================================
const LEGEND_PHONE_QUERY = window.matchMedia('(max-width: 700px)');
const legend = L.control({ position: LEGEND_PHONE_QUERY.matches ? 'bottomright' : 'bottomleft' });
LEGEND_PHONE_QUERY.addEventListener('change', function (e) {
  legend.setPosition(e.matches ? 'bottomright' : 'bottomleft');
  positionTrendButton();
});
let legendElement = null;
function updateMapLegend() {
  if (!legendElement) return;
  let html = '';
  if (mapMode === 'boroughs') {
    html = '<div class="legend-title">' + t('leg.choroTitle') + '</div>';
    if (choroplethBreaks) {
      const offset = CHORO_COLORS.length - choroplethBreaks.length;
      let low = 1;
      choroplethBreaks.forEach(function (high, i) {
        html += '<div class="legend-row"><span class="swatch swatch-choro" style="background:' +
          CHORO_COLORS[i + offset] + '"></span>' + t('leg.species', low === high ? low : low + '–' + high) + '</div>';
        low = high + 1;
      });
    }
    html += '<div class="legend-row"><span class="swatch swatch-choro" style="background:#fff"></span>' + t('leg.none') + '</div>' +
      '<div class="legend-mode-note">' + t('leg.choroNote') + '</div>';
  } else if (mapMode === 'density') {
    html = '<div class="legend-title">' + t('leg.densityTitle') + '</div>' +
      '<div class="legend-gradient density-gradient"></div>' +
      '<div class="legend-gradient-labels"><span>' + t('leg.fewer') + '</span><span>' + t('leg.more') + '</span></div>' +
      '<div class="legend-mode-note">' + t('leg.densityNote') + '</div>';
  } else {
    html = '<div class="legend-title legend-title-row">' + t('leg.risk') + ' ' +
        '<button type="button" class="legend-more" data-info="risk" aria-label="' + escapeAttr(t('leg.riskMoreAria')) + '">' + t('leg.learnMore') + '</button>' +
      '</div>' +
      // 2 × 2 grid of short labels. "Undetermined" (species to watch) is off by
      // default: greyed out, with the how-to in its tooltip.
      '<div class="legend-risk-strip legend-risk-grid">' +
        '<span class="legend-risk-item"><span class="swatch" style="background:var(--risk-high);border-color:var(--risk-high-line)"></span>' + t('leg.high') + '</span>' +
        '<span class="legend-risk-item"><span class="swatch" style="background:var(--risk-moderate);border-color:var(--risk-moderate-line)"></span>' + t('leg.moderate') + '</span>' +
        '<span class="legend-risk-item"><span class="swatch" style="background:var(--risk-low);border-color:var(--risk-low-line)"></span>' + t('leg.low') + '</span>' +
        // Tap / click to show or hide them (phones have no hover hint)
        '<button type="button" class="legend-risk-item legend-watch' + (filterState.risk.has('unknown') ? '' : ' is-off') + '" ' +
          'data-toggle-watch aria-pressed="' + filterState.risk.has('unknown') + '" title="' +
          escapeAttr(filterState.risk.has('unknown') ? t('leg.watchHide') : t('leg.watchShow')) + '">' +
          '<span class="swatch" style="background:var(--risk-unknown);border-color:var(--risk-unknown-line)"></span>' +
          '<span class="legend-watch-label">' + t('leg.undetermined') + '</span></button>' +
      '</div>' +
      '<div class="legend-divider"></div>' +
      '<div class="legend-row"><span class="swatch swatch-solid"></span>' + t('leg.precise') + ' <small>(≤10 m)</small></div>' +
      '<div class="legend-row"><span class="swatch swatch-dashed"></span>' + t('leg.approx') + ' <small>(10–100 m)</small></div>' +
      (filterState.accuracy.has('unknown')
        ? '<div class="legend-row"><span class="swatch swatch-unknown"></span>' + t('leg.accUnknown') + '</div>'
        : '') +
      '<div class="legend-divider"></div>' +
      '<div class="legend-title">' + t('leg.observations') + '</div>' +
      '<div class="legend-row"><span class="swatch swatch-inat"></span>iNaturalist <small>' + t('leg.circle') + '</small></div>' +
      '<div class="legend-row"><span class="swatch swatch-sentinel"></span>Sentinelle <small>' + t('leg.square') + '</small></div>';
  }
  html += '<div class="legend-divider"></div>' +
    '<div class="legend-row legend-row-more"><span class="swatch swatch-project"></span>' + escapeHtml(t('leg.projects')) +
      '<button type="button" class="legend-more" data-info="projects" aria-label="' + escapeAttr(t('leg.projectsMoreAria')) + '">' + t('leg.learnMore') + '</button>' +
    '</div>';
  legendElement.innerHTML = html;
  positionTrendButton();
}

legend.onAdd = function () {
  legendElement = L.DomUtil.create('div', 'legend');
  // Let touch/wheel scrolling inside the legend scroll it instead of panning the map
  L.DomEvent.disableScrollPropagation(legendElement);
  L.DomEvent.disableClickPropagation(legendElement);
  // "Undetermined" in the legend toggles the same box as the Risk filter
  legendElement.addEventListener('click', function (e) {
    if (!e.target.closest('[data-toggle-watch]')) return;
    // The legend is redrawn below, detaching the tapped button; without this
    // the map would treat the tap as a click on empty map (closing the sheet)
    e.stopPropagation();
    const box = document.querySelector('input[data-risk="unknown"]');
    if (!box) return;
    box.checked = !box.checked;
    box.dispatchEvent(new Event('change'));
  });
  updateMapLegend();
  return legendElement;
};
legend.addTo(map);


// ============================================================
// 15b. NEAR ME — "what's growing near me": the browser's location,
//      a 500 m circle, and the species recorded inside it (current
//      filters). The location never leaves the browser.
// ============================================================
// Distances the reader can choose; the last choice is remembered in this browser
const NEAR_RADII_M = [250, 500, 1000, 2000];
let NEAR_RADIUS_M = 500;
try {
  const savedRadius = Number(localStorage.getItem('nearRadius'));
  if (NEAR_RADII_M.indexOf(savedRadius) !== -1) NEAR_RADIUS_M = savedRadius;
} catch (e) { /* storage blocked: keep 500 m */ }
let nearLayer = null;
let lastNear = null;   // { latlng, picked } of the circle on the map, to redraw at a new distance
function distanceLabel(m) { return m >= 1000 ? fmt(m / 1000) + ' km' : fmt(m) + ' m'; }

function distanceM(a, b) {   // haversine, metres
  const R = 6371000, toRad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toRad, dLng = (b.lng - a.lng) * toRad;
  const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Species recorded within the radius, among the records the map is showing
function nearbySpecies(center) {
  const bySpecies = {};
  let total = 0;
  function add(f, isSentinel) {
    if (!f.geometry) return;
    const c = f.geometry.coordinates;
    if (distanceM(center, { lat: c[1], lng: c[0] }) > NEAR_RADIUS_M) return;
    const p = f.properties;
    const latin = (p.scientific_name || p.Nom_espece_latin || '').trim();
    const name = (LANG === 'fr' ? (FR_SPECIES_NAMES[latin] || (isSentinel ? (p['Nom_espece_français'] || '').trim() : '')) : '') ||
      speciesName(p.common_name || p.common_name_en || p.Nom_espece_anglais, latin) || latin;
    const key = latin.split(' ').slice(0, 2).join(' ').toLowerCase() || name;
    if (!bySpecies[key]) bySpecies[key] = { name: name, sci: latin, risk: p.risk || 'unknown', count: 0 };
    bySpecies[key].count += 1;
    total += 1;
  }
  if (inatVisible && mapMode !== 'boroughs') allFeatures.forEach(function (f) { if (passesFilters(f)) add(f, false); });
  if (sentinelVisible) sentinelFeatures.forEach(function (f) { if (passesSentinelFilters(f)) add(f, true); });
  const order = { high: 0, moderate: 1, low: 2, unknown: 3 };
  const rows = Object.keys(bySpecies).map(function (k) { return bySpecies[k]; })
    .sort(function (a, b) { return (order[a.risk] - order[b.risk]) || (b.count - a.count); });
  return { total: total, rows: rows };
}

// picked: the reader chose the spot (no "your location" note then)
function showNearMe(latlng, picked) {
  lastNear = { latlng: latlng, picked: picked };
  if (nearLayer) map.removeLayer(nearLayer);
  const circle = L.circle(latlng, {
    radius: NEAR_RADIUS_M, color: cssVar('--brand-dark'), weight: 2, dashArray: '6,5',
    fill: true, fillColor: cssVar('--brand-dark'), fillOpacity: 0.04, interactive: false
  });
  const you = L.circleMarker(latlng, {
    radius: 8, color: '#fff', weight: 3, fillColor: cssVar('--project'), fillOpacity: 1, interactive: false
  });
  nearLayer = L.layerGroup([circle, you]).addTo(map);
  map.fitBounds(circle.getBounds(), { padding: [30, 30], animate: false });

  const res = nearbySpecies(latlng);
  let html = '<div class="near-popup"><div class="popup-title">' + escapeHtml(t('near.title', distanceLabel(NEAR_RADIUS_M))) + '</div>';
  // Distance picker: redraws the circle and list around the same spot
  html += '<div class="near-radius" role="group" aria-label="' + escapeAttr(t('near.distance')) + '">' +
    NEAR_RADII_M.map(function (m) {
      const on = m === NEAR_RADIUS_M;
      return '<button type="button" data-radius="' + m + '"' + (on ? ' class="is-active" aria-pressed="true"' : ' aria-pressed="false"') + '>' +
        escapeHtml(distanceLabel(m)) + '</button>';
    }).join('') + '</div>';
  if (!res.total) {
    html += '<p class="near-none">' + escapeHtml(t('near.none')) + '</p>';
  } else {
    html += '<div class="near-summary">' + escapeHtml(t('near.summary', fmt(res.total), fmt(res.rows.length))) + '</div><ul class="near-list">';
    res.rows.slice(0, 8).forEach(function (r) {
      const c = RISK_COLORS[r.risk] || RISK_COLORS.unknown;
      html += '<li><span class="swatch" style="background:' + c.fill + ';border-color:' + c.line + '"></span>' +
        '<span class="near-name">' + escapeHtml(r.name) + '</span><span class="near-count">' + fmt(r.count) + '</span></li>';
    });
    html += '</ul>';
    if (res.rows.length > 8) html += '<div class="near-more">' + escapeHtml(t('near.more', res.rows.length - 8)) + '</div>';
    html += '<div class="near-note">' + escapeHtml(t('near.filters')) + '</div>';
  }
  html += '<button type="button" class="near-pick-btn near-pick-other">' + escapeHtml(t('near.pickOther')) + '</button>';
  if (!picked) html += '<div class="near-note">' + escapeHtml(t('near.private')) + '</div>';
  html += '</div>';
  const popup = L.popup(popupOptions({ maxWidth: 280, minWidth: 220 })).setLatLng(latlng).setContent(html).openOn(map);
  const el = popup.getElement();
  const other = el && el.querySelector('.near-pick-other');
  if (other) other.addEventListener('click', function () { setPickingNear(true); });
  if (el) el.querySelectorAll('[data-radius]').forEach(function (b) {
    b.addEventListener('click', function () {
      NEAR_RADIUS_M = Number(b.getAttribute('data-radius'));
      try { localStorage.setItem('nearRadius', String(NEAR_RADIUS_M)); } catch (e) { /* not remembered */ }
      if (lastNear) showNearMe(lastNear.latlng, lastNear.picked);
    });
  });
}

// Short message near the button (errors, "outside Montréal", "finding you…").
// withPick: add a "Choose a spot on the map" button, for when the reader's own
// location can't be used (not in Montréal, permission denied, unavailable).
function nearMessage(text, withPick) {
  if (!nearMsgEl) return;
  nearMsgEl.textContent = text || '';
  if (text && withPick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'near-pick-btn';
    b.textContent = t('near.pick');
    b.addEventListener('click', function () { setPickingNear(true); });
    nearMsgEl.appendChild(document.createElement('br'));
    nearMsgEl.appendChild(b);
  }
  nearMsgEl.hidden = !text;
}

// ---- Pick a spot: the next click on the map is the centre of the circle ----
let pickingNear = false;
function setPickingNear(on) {
  pickingNear = on;
  map.getContainer().style.cursor = on ? 'crosshair' : '';
  map.getContainer().classList.toggle('is-choosing-spot', on);   // fades the dots so streets show
  if (nearPickBtn) nearPickBtn.classList.toggle('is-active', on);
  nearMessage(on ? t('near.picking') : '');
  if (on) map.closePopup();
}
// Caught before Leaflet (like "Suggest a project") so clicking on a borough
// doesn't also select it
map.getContainer().addEventListener('click', function (ev) {
  if (!pickingNear) return;
  if (ev.target.closest('.leaflet-control, .leaflet-popup')) return;
  ev.stopPropagation();
  const ll = map.mouseEventToLatLng(ev);
  setPickingNear(false);
  if (!L.latLngBounds(map.options.maxBounds).contains(ll)) { nearMessage(t('near.pickOutside'), true); return; }
  showNearMe(ll, true);
}, true);
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && pickingNear) setPickingNear(false);
});
let nearMsgEl = null;
let nearBtn = null;
let nearPickBtn = null;

function locateMe() {
  if (pickingNear) setPickingNear(false);
  if (!navigator.geolocation) { nearMessage(t('near.unsupported'), true); return; }
  nearMessage(t('near.locating'));
  nearBtn.classList.add('is-busy');
  navigator.geolocation.getCurrentPosition(function (pos) {
    nearBtn.classList.remove('is-busy');
    const latlng = L.latLng(pos.coords.latitude, pos.coords.longitude);
    const box = L.latLngBounds(map.options.maxBounds);
    if (!box.contains(latlng)) { nearMessage(t('near.outside'), true); return; }
    nearMessage('');
    showNearMe(latlng);
  }, function (err) {
    nearBtn.classList.remove('is-busy');
    nearMessage(err && err.code === 1 ? t('near.denied') : t('near.unavailable'), true);
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}

const nearControl = L.control({ position: 'topleft' });
nearControl.onAdd = function () {
  const wrap = L.DomUtil.create('div', 'near-control');
  const bar = L.DomUtil.create('div', 'leaflet-bar', wrap);
  nearBtn = L.DomUtil.create('a', 'near-me-btn', bar);
  nearBtn.href = '#';
  nearBtn.setAttribute('role', 'button');
  nearBtn.title = t('near.button');
  nearBtn.setAttribute('aria-label', t('near.button'));
  nearBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/>' +
    '<circle cx="12" cy="12" r="7.5" fill="none"/><path d="M12 1.5v3.5M12 19v3.5M1.5 12H5M19 12h3.5" fill="none"/></svg>';
  // Second button: choose any spot on the map right away (no location needed)
  nearPickBtn = L.DomUtil.create('a', 'near-me-btn near-pick-map-btn', bar);
  nearPickBtn.href = '#';
  nearPickBtn.setAttribute('role', 'button');
  nearPickBtn.title = t('near.pick');
  nearPickBtn.setAttribute('aria-label', t('near.pick'));
  nearPickBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s-6.5-6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 16 12 22 12 22z" fill="none"/>' +
    '<circle cx="12" cy="10.6" r="2.3"/></svg>';
  L.DomEvent.on(nearPickBtn, 'click', function (e) { L.DomEvent.preventDefault(e); setPickingNear(!pickingNear); });
  nearMsgEl = L.DomUtil.create('div', 'near-message', wrap);
  nearMsgEl.setAttribute('role', 'status');
  nearMsgEl.hidden = true;
  L.DomEvent.disableClickPropagation(wrap);
  L.DomEvent.on(nearBtn, 'click', function (e) { L.DomEvent.preventDefault(e); locateMe(); });
  return wrap;
};
nearControl.addTo(map);
map.on('click', function () { if (!pickingNear) nearMessage(''); });

// Keep the "Observation trends" button just above the legend (desktop layout;
// the phone layout in style.css places it in the bottom corner instead).
function positionTrendButton() {
  if (!legendElement) return;
  const rect = legendElement.getBoundingClientRect();
  if (!rect.height) return;   // not in the DOM yet
  const gap = 10;
  const bottom = Math.round(window.innerHeight - rect.top + gap);
  document.documentElement.style.setProperty('--trend-bottom', bottom + 'px');
}
positionTrendButton();
window.addEventListener('resize', positionTrendButton);

// Info dialogs (risk levels, projects) live in site/info-dialogs.js and open
// from any element with data-info="risk" / data-info="projects".


// ============================================================
// 16. NAMES / HIGHLIGHTS — borough outline highlight
// ============================================================
const TYPE_LABEL = { 'Arrondissement': 'Borough', 'Ville liée': 'City' };
const NAME_EN = {
  'Montréal':       'Montreal',
  'Montréal-Est':   'Montreal East',
  'Montréal-Ouest': 'Montreal West',
  'Mont-Royal':     'Mount Royal'
};

// Names as shown to readers: official French names in French, English ones in English
function nameEn(feature) {
  const nom = (feature.properties.NOM || '').trim();
  return LANG === 'fr' ? nom : (NAME_EN[nom] || nom);
}
function typeEn(feature) {
  const type = (feature.properties.TYPE || '').trim();
  return t('place.' + type) || TYPE_LABEL[type] || type;
}

map.createPane('boroughHighlightPane');
map.getPane('boroughHighlightPane').style.zIndex = 650;
map.getPane('boroughHighlightPane').style.pointerEvents = 'none';

let highlightLayer = null;

function clearHighlight() {
  if (highlightLayer) { map.removeLayer(highlightLayer); highlightLayer = null; }
}

function highlightFeatureCollection(fc) {
  clearHighlight();
  if (!fc) return;
  highlightLayer = L.geoJSON(fc, {
    pane: 'boroughHighlightPane',
    interactive: false,
    style: { color: '#2D6A4F', weight: 4, opacity: 1, fill: false, fillColor: '#2D6A4F', fillOpacity: 0, lineJoin: 'round', lineCap: 'round' }
  }).addTo(map);
  highlightLayer.eachLayer(function (sub) {
    if (sub.setStyle) sub.setStyle({ fill: false, fillOpacity: 0 });
    if (sub._path) sub._path.setAttribute('fill', 'none');
    if (sub._fillPath) sub._fillPath.setAttribute('fill', 'none');
  });
}

function highlightBorough(feature) { highlightFeatureCollection(feature); }

function applyBoroughHighlightFromFilter() {
  if (filterState.boroughs.size === 0) { clearHighlight(); return; }
  if (!boroughData) return;

  const features = [];

  if (filterState.boroughs.has('__boroughs__') && boroughsUnion) {
    features.push(boroughsUnion);
  }

  const individuals = boroughData.features.filter(function (b) {
    return filterState.boroughs.has(nameEn(b));
  });
  individuals.forEach(function (f) { features.push(f); });

  if (!features.length) { clearHighlight(); return; }
  highlightFeatureCollection({ type: 'FeatureCollection', features: features });
}


// ============================================================
// 17. BOROUGH STATS PANEL — click a borough → side panel
// ============================================================
const BOROUGH_PANEL = document.getElementById('borough-panel');
const BP_TITLE      = document.getElementById('bp-title');
const BP_BODY       = document.getElementById('bp-body');
const BP_CLOSE      = document.getElementById('bp-close');
const openTiers = new Set();
let projectOrganizationsOpen = false;

const BP_TOGGLE     = document.getElementById('bp-toggle');
const BP_HEAD       = BOROUGH_PANEL ? BOROUGH_PANEL.querySelector('.bp-head') : null;
const PHONE_QUERY   = window.matchMedia('(max-width: 700px)');

// On phones the panel starts minimized (header bar only) so it doesn't cover the map.
function setBoroughPanelCollapsed(collapsed) {
  if (!BOROUGH_PANEL) return;
  BOROUGH_PANEL.classList.toggle('is-collapsed', collapsed);
  if (BP_TOGGLE) {
    BP_TOGGLE.textContent = collapsed ? '▴' : '▾';
    BP_TOGGLE.setAttribute('aria-expanded', String(!collapsed));
    BP_TOGGLE.setAttribute('aria-label', collapsed ? 'Expand panel' : 'Minimize panel');
  }
}
setBoroughPanelCollapsed(PHONE_QUERY.matches);
PHONE_QUERY.addEventListener('change', function (e) { setBoroughPanelCollapsed(e.matches); });

if (BP_HEAD) BP_HEAD.addEventListener('click', function (e) {
  if (BP_CLOSE && BP_CLOSE.contains(e.target)) return;
  if (!PHONE_QUERY.matches) return;   // desktop: docked column, nothing to minimize
  setBoroughPanelCollapsed(!BOROUGH_PANEL.classList.contains('is-collapsed'));
});
if (BP_CLOSE) BP_CLOSE.addEventListener('click', closeBoroughPanel);
// After a clicked borough is deselected, go back to what the filter shows.
function afterBoroughDeselect() {
  applyBoroughHighlightFromFilter();
  openTiers.clear();
  projectOrganizationsOpen = false;
  if (PHONE_QUERY.matches) closeBoroughPanel();
  else renderSelectionPanel();
}

function closeBoroughPanel() {
  if (BOROUGH_PANEL) BOROUGH_PANEL.hidden = true;
  openTiers.clear();
  projectOrganizationsOpen = false;
  syncPanelReopen();
}

// "Show sidebar" button on the map. Desktop: shown while the sidebar is
// hidden with «. Phone: shown while the summary sheet is closed with ×.
const BP_REOPEN   = document.getElementById('bp-reopen');
const MAP_SIDEBAR = document.getElementById('map-sidebar');
const SB_COLLAPSE = document.getElementById('sb-collapse');
function syncPanelReopen() {
  if (!BP_REOPEN || !BOROUGH_PANEL) return;
  BP_REOPEN.hidden = PHONE_QUERY.matches
    ? !BOROUGH_PANEL.hidden
    : !(MAP_SIDEBAR && MAP_SIDEBAR.classList.contains('is-closed'));
}
if (SB_COLLAPSE && MAP_SIDEBAR) SB_COLLAPSE.addEventListener('click', function () {
  MAP_SIDEBAR.classList.add('is-closed');
  syncPanelReopen();
});
if (BP_REOPEN) {
  L.DomEvent.disableClickPropagation(BP_REOPEN);
  BP_REOPEN.addEventListener('click', function () {
    if (PHONE_QUERY.matches) {
      renderSelectionPanel();
      setBoroughPanelCollapsed(false);
    } else if (MAP_SIDEBAR) {
      MAP_SIDEBAR.classList.remove('is-closed');
    }
    syncPanelReopen();
  });
}
PHONE_QUERY.addEventListener('change', syncPanelReopen);

// The docked panel changes the map's width when it opens or closes;
// tell Leaflet so tiles and clicks line up.
if (window.ResizeObserver) {
  new ResizeObserver(function () {
    map.invalidateSize({ pan: false });
    positionTrendButton();
  }).observe(document.getElementById('map'));
}

const TIER_INFO = {
  high:     { label: t('risk.high'),     fill: RISK_COLORS.high.fill,     border: RISK_COLORS.high.line },
  moderate: { label: t('risk.moderate'), fill: RISK_COLORS.moderate.fill, border: RISK_COLORS.moderate.line },
  low:      { label: t('risk.low'),      fill: RISK_COLORS.low.fill,      border: RISK_COLORS.low.line },
  unknown:  { label: t('risk.unknown'), fill: RISK_COLORS.unknown.fill, border: RISK_COLORS.unknown.line }
};

// Refresh the summary if it is showing (don't reopen it if the user closed it)
function refreshSelectionPanel() {
  if (BOROUGH_PANEL && !BOROUGH_PANEL.hidden) renderSelectionPanel();
}

// ---- 17a. Which observations are in the current selection? ----
function observationsInSelection() {
  if (!window.turf || !allFeatures.length) return [];

  // Records from the layers that are on. iNaturalist: only the location
  // accuracies switched on. Both: only the picked species, if any.
  const inatPool = !inatVisible ? [] : allFeatures.filter(function (f) {
    return passesAccuracyFilter(f.properties) && inatPassesSpeciesFilter(f.properties);
  });
  const sentinelPool = !sentinelVisible ? [] : sentinelFeatures.filter(function (f) {
    return f.geometry !== null && sentinelPassesSpeciesFilter(f.properties || {});
  });
  const pool = inatPool.concat(sentinelPool);

  // --- 1. A borough was clicked: show only that polygon's observations ---
  if (selectedBorough) {
    return pool.filter(function (f) {
      if (f.geometry === null) return false;
      const pt = turf.point([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
      return turf.booleanPointInPolygon(pt, selectedBorough);
    });
  }

  // --- 2. No click; fall back to the borough filter ---
  if (!boroughData) return pool;
  if (filterState.boroughs.size === 0) return pool;

  const wantUnion = filterState.boroughs.has('__boroughs__');
  const named = new Set();
  filterState.boroughs.forEach(function (v) {
    if (v !== '__boroughs__') named.add(v);
  });

  const polys = [];
  if (wantUnion && boroughsUnion) polys.push(boroughsUnion);
  boroughData.features.forEach(function (b) {
    if (named.has(nameEn(b))) polys.push(b);
  });
  if (!polys.length) return pool;

  return pool.filter(function (f) {
    if (f.geometry === null) return false;
    const pt = turf.point([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
    return polys.some(function (p) {
      return turf.booleanPointInPolygon(pt, p);
    });
  });
}

// ---- 17b. Labels for the selection ----
function selectionFullList() {
  // Click-selection wins if present
  if (selectedIsUnion) return [t('sel.union')];
  if (selectedBoroughName) return [selectedBoroughName];

  // Otherwise fall back to filter state
  const b = filterState.boroughs;
  const parts = [];
  if (b.has('__boroughs__')) parts.push(t('sel.union'));
  const names = [];
  b.forEach(function (v) {
    if (v !== '__boroughs__') names.push(v);
  });
  names.sort(function (a, c) { return a.localeCompare(c); });
  names.forEach(function (n) { parts.push(n); });
  return parts;
}

function selectionLabel() {
  const parts = selectionFullList();
  if (!parts.length) return t('sel.all');
  if (parts.length === 1) return parts[0];
  if (parts.length <= 3) return parts.join(' + ');
  return parts[0] + t('sel.more', parts.length - 1);
}

// ---- 17c. Count by tier + by species ----
function statsFor(obsList) {
  const byTier = { high: 0, moderate: 0, low: 0, unknown: 0 };
  const speciesByTier = { high: {}, moderate: {}, low: {}, unknown: {} };
  obsList.forEach(function (f) {
    const p = f.properties;
    const tier = p.risk || 'unknown';
    byTier[tier] = (byTier[tier] || 0) + 1;
    const latin = p.scientific_name || p.Nom_espece_latin || '';
    // French: iNaturalist's French name, else Sentinelle's own French name
    const name = (LANG === 'fr' ? (FR_SPECIES_NAMES[latin] || (p['Nom_espece_français'] || '').trim()) : '') ||
      p.common_name || p.common_name_en || p.Nom_espece_anglais || latin || p.species_guess || t('sel.unnamed');
    const sci  = latin && latin !== name ? latin : '';
    const key  = speciesKeyAcrossSources(p) || name;
    if (!speciesByTier[tier][key]) speciesByTier[tier][key] = { name: name, sci: sci, count: 0, sentinel: 0 };
    speciesByTier[tier][key].count += 1;
    if ('Nom_espece_latin' in p) speciesByTier[tier][key].sentinel += 1;   // Sentinelle record
  });
  return { byTier: byTier, speciesByTier: speciesByTier };
}

// ---- Projects follow the Borough / City and Species filters ----
// Species: a project is kept if any of its target species is selected
// (matched on genus + species, so subspecies still match).
function projectMatchesSpeciesFilter(feature) {
  if (filterState.species.size === 0) return true;
  const wanted = new Set();
  filterState.species.forEach(function (key) {
    const sci = key.split('|')[1] || key.split('|')[0];
    const b = latinBinomial(sci);
    if (b) wanted.add(b);
  });
  const species = (feature.properties && feature.properties.species) || [];
  return species.some(function (s) {
    return s && wanted.has(latinBinomial(s.scientific));
  });
}

function projectPassesFilters(feature) {
  const g = feature.geometry;
  if (!g || g.type !== 'Point' || !Array.isArray(g.coordinates)) return false;
  return inSelectedBoroughs(feature) && projectMatchesSpeciesFilter(feature);
}

function projectsInSelection() {
  if (!projectsLoaded) return null;

  const polygons = [];
  if (selectedBorough) {
    polygons.push(selectedBorough);
  } else {
    if (filterState.boroughs.has('__boroughs__') && boroughsUnion) {
      polygons.push(boroughsUnion);
    }
    if (boroughData) {
      boroughData.features.forEach(function (feature) {
        if (filterState.boroughs.has(nameEn(feature))) polygons.push(feature);
      });
    }
  }

  const candidates = projectFeatures.filter(projectMatchesSpeciesFilter);
  if (!polygons.length) return candidates;
  if (!window.turf) return [];

  return candidates.filter(function (feature) {
    const geometry = feature.geometry;
    if (!geometry || geometry.type !== 'Point' || !Array.isArray(geometry.coordinates)) return false;
    const point = turf.point(geometry.coordinates);
    return polygons.some(function (polygon) {
      return turf.booleanPointInPolygon(point, polygon);
    });
  });
}

function renderProjectOrganizationRows(projects) {
  const counts = new Map();
  projects.forEach(function (feature) {
    const organization = feature.properties && feature.properties.organization
      ? feature.properties.organization
      : t('sel.orgUnknown');
    counts.set(organization, (counts.get(organization) || 0) + 1);
  });

  const rows = Array.from(counts.entries()).sort(function (a, b) {
    return b[1] - a[1] || a[0].localeCompare(b[0]);
  });
  let html = '<div class="bp-project-organizations">' +
    '<div class="bp-project-organizations-note">' + t('sel.orgNote') + '</div>';
  rows.forEach(function (row) {
    html += '<div class="bp-project-organization-row">' +
      '<span>' + escapeHtml(row[0]) + '</span>' +
      '<strong>' + row[1] + '</strong>' +
      '</div>';
  });
  return html + '</div>';
}

// Hover a species count to see it by source (only when Sentinelle is on)
function sourceSplitTip(r) {
  if (!sentinelVisible) return '';
  const inat = r.count - r.sentinel;
  const parts = [];
  if (inatVisible) parts.push(fmt(inat) + ' iNaturalist');
  parts.push(fmt(r.sentinel) + ' Sentinelle');
  return ' title="' + escapeAttr(parts.join(' · ')) + '"';
}

function renderSpeciesListRows(byKey) {
  const rows = Object.values(byKey).sort(function (a, b) { return b.count - a.count; });
  let html = '<div class="bp-species">';
  rows.forEach(function (r) {
    html += '<div class="bp-species-row">' +
              '<div class="sp-name">' + r.name + (r.sci ? '<span class="sci">' + r.sci + '</span>' : '') + '</div>' +
              '<div class="sp-count"' + sourceSplitTip(r) + '>' + r.count + '</div>' +
            '</div>';
  });
  html += '</div>';
  return html;
}

// ---- 17d. Render the panel ----
function renderSelectionPanel() {
  if (!BOROUGH_PANEL || !observationDataLoaded) return;

  const obs = observationsInSelection();
  const stats = statsFor(obs);
  const full = selectionFullList();
  const label = selectionLabel();

  BP_TITLE.textContent = label;

  // 2+ places selected: hover the title to see the full list
  BP_TITLE.removeAttribute('data-tip');   // set by site/tooltips.js on hover
  if (full.length >= 2) {
    BP_TITLE.title = full.join('\n');
    BP_TITLE.classList.add('has-overflow');
  } else {
    BP_TITLE.removeAttribute('title');
    BP_TITLE.classList.remove('has-overflow');
  }

  let html = '';
  const spKeys = Array.from(filterState.species);
  if (spKeys.length === 1) {
    html += '<div class="bp-species-filter">' + escapeHtml(speciesName(spKeys[0].split('|')[0], spKeys[0].split('|')[1]) || spKeys[0].split('|')[1]) + '</div>';
  } else if (spKeys.length > 1) {
    html += '<div class="bp-species-filter">' + t('sel.speciesSelected', spKeys.length) + '</div>';
  }
  html += '<div class="bp-total">' + t('status.obs', fmt(obs.length)) + '</div>';

  ['high', 'moderate', 'low', 'unknown'].forEach(function (tier) {
    const info = TIER_INFO[tier];
    const cnt = stats.byTier[tier] || 0;
    if (cnt === 0 && tier === 'unknown') return;
    const isOpen = openTiers.has(tier);
    // Undetermined risk is off by default: list it, dimmed, so readers know it exists
    const isOff = tier === 'unknown' && !filterState.risk.has('unknown');
    html += '<button class="bp-tier' + (isOpen ? ' open' : '') + (isOff ? ' is-off' : '') + '" data-tier="' + tier + '"' +
              (isOff ? ' title="' + escapeAttr(t('sel.offTitle')) + '"' : '') + '>' +
              '<span class="swatch" style="background:' + info.fill + ';border-color:' + info.border + '"></span>' +
              '<span>' + info.label + (isOff ? ' <small>' + t('sel.off') + '</small>' : '') + '</span>' +
              '<span class="bp-count">' + cnt + '</span>' +
              '<span class="bp-caret">' + (isOpen ? '▾' : '▸') + '</span>' +
            '</button>';
    if (isOpen) html += renderSpeciesListRows(stats.speciesByTier[tier]);
  });

  const selectedProjects = projectsInSelection();
  const projectCount = selectedProjects === null ? null : selectedProjects.length;
  const projectCountText = projectCount === null
    ? (projectsLoadFailed ? t('sel.unavailable') : t('sel.loading'))
    : projectCount;
  const projectToggleDisabled = projectCount === null ? ' disabled' : '';
  const projectToggleOpen = projectOrganizationsOpen && projectCount !== null;
  html += '<button class="bp-tier bp-project-toggle' + (projectToggleOpen ? ' open' : '') +
    '" type="button" aria-expanded="' + projectToggleOpen + '"' + projectToggleDisabled + '>' +
    '<span>' + escapeHtml(t('sel.projects')) + '</span>' +
    '<span class="bp-count bp-project-count-value">' + projectCountText + '</span>' +
    '<span class="bp-caret">' + (projectToggleOpen ? '▾' : '▸') + '</span>' +
    '</button>';
  if (projectToggleOpen) html += renderProjectOrganizationRows(selectedProjects);

  // One borough or city clicked: link to that municipality's own advice on
  // invasive plants (site/city-guidance.js), or to the home page list if it has none
  if (selectedBorough && !selectedIsUnion && typeof guidanceForPlace === 'function') {
    const props = selectedBorough.properties || {};
    const g = guidanceForPlace(props.NOM, props.TYPE);
    html += g
      ? '<a class="bp-guidance" href="' + escapeAttr(LANG === 'fr' && g.url_fr ? g.url_fr : g.url) + '" target="_blank" rel="noopener">' +
          escapeHtml(t('sel.guidance', g.name.replace(/ \(all 19 boroughs\)$/, ''))) + '</a>'
      : '<a class="bp-guidance" href="./#what-you-can-do">' + t('sel.guidanceNone') + '</a>';
  }

  BP_BODY.innerHTML = html;
  BOROUGH_PANEL.hidden = false;
  syncPanelReopen();

  BP_BODY.querySelectorAll('.bp-tier').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('bp-project-toggle')) {
        projectOrganizationsOpen = !projectOrganizationsOpen;
        renderSelectionPanel();
        return;
      }
      const tier = btn.getAttribute('data-tier');
      if (openTiers.has(tier)) openTiers.delete(tier);
      else openTiers.add(tier);
      renderSelectionPanel();
    });
  });
}


// ============================================================
// 18. LOAD BOUNDARIES — fetch boroughs + the click handler
//     (this is the stopPropagation / panel-close interaction)
// ============================================================
fetch('data/limites-administratives-agglomeration.GEOjson')
  .then(function (response) {
    if (!response.ok) throw new Error('HTTP ' + response.status + ' loading boundaries');
    return response.json();
  })
  .then(function (boundaryData) {
    boroughData = boundaryData;

    // ---- 18a. Build the union of all 19 boroughs (for the metro filter) ----
    try {
      const boroughFeatures = boundaryData.features.filter(function (b) {
        return ((b.properties.TYPE || '').trim()) === 'Arrondissement';
      });
      if (boroughFeatures.length && window.turf) {
        boroughsUnion = turf.union(turf.featureCollection(boroughFeatures));
      }
    } catch (e) {
      console.warn('Could not build borough union:', e);
    }

    buildBoroughList();

    // ---- 18b. Draw union outline FIRST (bottom), then boroughs on top ----
    let unionOutline = null;
    if (boroughsUnion) {
      unionOutline = L.geoJSON(boroughsUnion, {
        renderer: VECTOR_CANVAS,
        interactive: false,
        style: {
          color: '#1B4332',
          weight: 3,
          opacity: 0.35,
          dashArray: '8,6',
          fill: false,
          interactive: false
        }
      }).addTo(map);
    }

    // ---- 18c. Draw boroughs (interactive) + click handler ----
    boroughPolygonLayer = L.geoJSON(boundaryData, {
      renderer: VECTOR_CANVAS,
      style: function () { return BOROUGH_BASE_STYLE; },
      onEachFeature: function (feature, layer) {
        const name = nameEn(feature);
        const type = typeEn(feature);
        layer._baseTooltip = escapeHtml(name) + (type ? ' (' + escapeHtml(type) + ')' : '');
        layer.bindTooltip(layer._baseTooltip, { sticky: true });
        layer.on('click', function (e) {
          // Prevent the map-level click handler from also firing and closing the panel.
          L.DomEvent.stopPropagation(e);
          const same = selectedBorough === feature;
          if (same) {
            clearClickedBorough();
            afterBoroughDeselect();
            return;
          }
          selectedBorough = feature;
          selectedBoroughName = nameEn(feature);
          selectedIsUnion = false;
          highlightBorough(feature);
          openTiers.clear();
          projectOrganizationsOpen = false;
          renderSelectionPanel();
        });
        layer.on('mouseover', function () { layer.setStyle({ weight: 2, opacity: 1 }); });
        layer.on('mouseout', function () { layer.setStyle({ weight: 1, opacity: 0.6 }); });
      }
    }).addTo(map);
    // Same canvas as the dots: keep boroughs and the outline underneath them
    boroughPolygonLayer.bringToBack();
    if (unionOutline) unionOutline.bringToBack();
    keepBoroughTooltipsTidy();
    scheduleThematicMapLayerUpdate();   // colour boroughs if that view is already chosen

    // ---- 18d. Click empty map → clear selection ----
    map.on('click', function () {
      // Desktop: with nothing selected, leave the sidebar summary alone
      if (!selectedBorough && !selectedIsUnion && !PHONE_QUERY.matches) return;
      clearClickedBorough();
      afterBoroughDeselect();
    });

    applyBoroughHighlightFromFilter();

    buildObsLayer();
    renderSelectionPanel();
  })
  .catch(function (err) {
    showDataLoadError(t('err.boundaries'), err);
  });


// ============================================================
// 19. LIGHTBOX — click a popup thumbnail → full-size image
// ============================================================
document.addEventListener('click', function (e) {
  const img = e.target.closest('.popup-thumb[data-full]');
  if (!img) return;
  const full = img.getAttribute('data-full');
  if (!full) return;
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML =
    '<div class="lightbox-content"><img src="' + full + '" alt="">' +
    '<button class="lightbox-close" aria-label="' + escapeAttr(t('common.close')) + '">×</button></div>';
  overlay.addEventListener('click', function (ev) {
    if (ev.target === overlay || ev.target.classList.contains('lightbox-close')) overlay.remove();
  });
  const onKey = function (ev) {
    if (ev.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onKey); }
  };
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
});


// ============================================================
// 20. SENTINELLE LAYER (toggleable) — second dataset
// ============================================================
map.createPane('sentinelPane');
map.getPane('sentinelPane').style.zIndex = 640;

function buildSentinelLayer() {
  if (sentinelLayer) {
    map.removeLayer(sentinelLayer);
    sentinelLayer = null;
  }
  renderObservationTrendChart();
  buildProjectLayer();   // projects follow the same borough / species filters
  if (observationDataLoaded) updateStatusSummary(statusFeatures);   // Sentinelle count line
  if (mapMode !== 'risk' || !sentinelVisible || sentinelFeatures.length === 0) {
    scheduleThematicMapLayerUpdate();
    return;
  }

  const filtered = sentinelFeatures.filter(function (f) { return passesSentinelFilters(f); });

  const sentinelMarkers = L.geoJSON(
    { type: 'FeatureCollection', features: filtered },
    {
      // ---- 21a. Square marker instead of a circle ----
      pointToLayer: function (feature, latlng) {
        // Same risk colours and dark outline as the iNaturalist circles,
        // just square (see .sentinel-marker in style.css)
        const s = styleFor(feature.properties);
        const sq = L.divIcon({
          className: 'sentinel-square',
          html: '<span class="sentinel-marker" style="--marker-stroke:' + s.color +
            ';--marker-fill:' + s.fillColor + ';"></span>',
          iconSize: [11, 11],
          iconAnchor: [5.5, 5.5]
        });
        return L.marker(latlng, { icon: sq, pane: 'sentinelPane' });
      },
      // ---- 21b. Popup — French → English translation tables ----
      onEachFeature: function (feature, layer) {
        const p = feature.properties;

        const CATEGORY_EN = {   // the four categories in the Sentinelle plant data
          'Plantes de milieux terrestres': 'Land plants',
          'Plantes émergentes': 'Emergent plants',
          'Plantes aquatiques flottantes': 'Floating aquatic plants',
          'Plantes aquatiques submergées': 'Submerged aquatic plants'
        };

        const REGION_EN = {
          'Abitibi-Témiscamingue': 'Abitibi-Témiscamingue',
          'Bas-Saint-Laurent': 'Bas-Saint-Laurent',
          'Capitale-Nationale': 'Capitale-Nationale',
          'Centre-du-Québec': 'Centre-du-Québec',
          'Chaudière-Appalaches': 'Chaudière-Appalaches',
          'Côte-Nord': 'Côte-Nord',
          'Estrie': 'Estrie',
          'Gaspésie–Îles-de-la-Madeleine': 'Gaspésie–Îles-de-la-Madeleine',
          'Lanaudière': 'Lanaudière',
          'Laurentides': 'Laurentides',
          'Laval': 'Laval',
          'Mauricie': 'Mauricie',
          'Montérégie': 'Montérégie',
          'Montréal': 'Montreal',
          'Nord-du-Québec': 'Nord-du-Québec',
          'Outaouais': 'Outaouais',
          'Saguenay–Lac-Saint-Jean': 'Saguenay–Lac-Saint-Jean'
        };

        const PRESENCE_EN = {
          'Établie': 'Established',
          'Absente': 'Absent',
          'Observation unique': 'Single observation',
          'Non détectée': 'Not detected'
        };

        const enName  = (p.common_name_en || '').trim();
        const latin   = (p.scientific_name || p['Nom_espece_latin'] || '').trim();
        const frName  = (p['Nom_espece_français'] || '').trim();
        const title   = (LANG === 'fr' ? (frName || FR_SPECIES_NAMES[latin]) : enName) || enName || latin || frName || t('pop.unknownName');
        const latinLine = latin && latin !== title ? latin : '';

        const date    = p['Date_observation'] || '';
        const regionFr = (p['Nom_region_administrative'] || '').trim();
        const region  = LANG === 'fr' ? regionFr : (REGION_EN[regionFr] || regionFr);
        const catFr   = (p['Categorie'] || '').trim();
        const category = LANG === 'fr' ? catFr : (CATEGORY_EN[catFr] || catFr);
        const presenceFr = (p['Presence'] || '').trim();
        const presence   = LANG === 'fr' ? presenceFr : (PRESENCE_EN[presenceFr] || presenceFr);
        const photo   = p['Lien_photo'] || '';

        const RISK_LABEL = { high: t('risk.high'), moderate: t('risk.moderate'), low: t('risk.low'), unknown: t('risk.unknown') };
        const BADGE = {
          high:     RISK_BADGE.high,
          moderate: RISK_BADGE.moderate,
          low:      RISK_BADGE.low,
          unknown:  RISK_BADGE.unknown
        };
        const b = BADGE[p.risk] || BADGE.unknown;

        let html = '<div class="popup-head">';
        if (photo) {
          html += '<img class="popup-thumb" src="' + thumbUrl(photo) + '" data-full="' + photo + '" alt="">';
        } else {
          html += '<div class="popup-thumb popup-thumb-empty"><span>' + t('pop.noPhoto') + '</span></div>';
        }
        html += '<div class="popup-headtext">';
        html += '<div class="popup-title">' + title + '</div>';
        if (latinLine) html += '<div class="popup-latin"><em>' + latinLine + '</em></div>';
        html += '<div class="popup-badge" style="background:#d8f3dc;color:#1b4332;border:1px solid #40916c;margin-right:4px;">Sentinelle</div>';
        html += '<button type="button" class="popup-badge popup-badge-info" data-info="risk" style="background:' + b.bg + ';color:' + b.fg + ';border:1px solid ' + b.border + ';">' + (RISK_LABEL[p.risk] || t('risk.unknown')) + '</button>';
        html += '</div></div>';

        html += '<div class="popup-grid">';
        if (date)     html += '<div><span class="lbl">' + t('pop.observed') + '</span>' + date + '</div>';
        if (region)   html += '<div><span class="lbl">' + t('pop.region') + '</span>' + region + '</div>';
        if (presence) html += '<div><span class="lbl">' + t('pop.presence') + '</span>' + presence + '</div>';
        if (category) html += '<div class="popup-grid-wide"><span class="lbl">' + t('pop.category') + '</span>' +
          '<button type="button" class="popup-status-link" data-info="category">' + escapeHtml(category) + '</button></div>';
        html += '</div>';

        layer.bindPopup(html, popupOptions({ maxWidth: 300, minWidth: 260 }));
      }
    }
  );

  if (!clustersEnabled) {
    sentinelLayer = sentinelMarkers.addTo(map);
    scheduleThematicMapLayerUpdate();
    return;
  }

  sentinelLayer = L.markerClusterGroup({
    clusterPane: 'sentinelPane',
    maxClusterRadius: 50,
    disableClusteringAtZoom: 16,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    zoomToBoundsOnClick: true,
    iconCreateFunction: function (cluster) {
      const count = cluster.getChildCount();
      const sizeClass = count < 100 ? 'small' : (count < 1000 ? 'medium' : 'large');
      const size = count < 100 ? 36 : (count < 1000 ? 44 : 52);
      return L.divIcon({
        html: '<div class="observation-cluster sentinel-observation-cluster observation-cluster-' +
          sizeClass + '">' +
          fmt(count) + '</div>',
        className: '',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });
    }
  });
  sentinelLayer.addLayer(sentinelMarkers);
  map.addLayer(sentinelLayer);
  scheduleThematicMapLayerUpdate();
}

// ---- 21c. Fetch Sentinelle data and draw if visible ----
fetch('data/sentinel_wgs84.geojson')
  .then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' loading sentinel_wgs84.geojson');
    return r.json();
  })
  .then(function (data) {
    sentinelFeatures = data.features;
    buildYearList();   // pick up years only present in Sentinelle data
    if (sentinelVisible) buildSentinelLayer();
    applyRequestedSentinelSpecies();
  })
  .catch(function (err) {
    showDataLoadError(t('err.sentinel'), err);
  });


// ============================================================
// 21. COMMUNITY PROJECTS — maintained in data/projects.geojson
// ============================================================
map.createPane('projectPane');
map.getPane('projectPane').style.zIndex = 660;

const PROJECT_PIN_SVG = '<svg viewBox="0 0 24 32" width="24" height="32" aria-hidden="true"><path class="pin-body" d="M12 1.2C6.1 1.2 1.6 5.6 1.6 11.4c0 7.5 10.4 19.4 10.4 19.4s10.4-11.9 10.4-19.4C22.4 5.6 17.9 1.2 12 1.2z"/><path class="pin-sprout" d="M12 17.2v-5.6M12 11.6c0-2.6-1.9-4.3-4.6-4.3 0 2.6 1.9 4.3 4.6 4.3zM12 13c0-2.4 1.8-4 4.3-4 0 2.4-1.8 4-4.3 4z"/></svg>';

// ---- Fanned-out project pins fold back when the mouse moves away ----
// "Away" = more than SPIDER_LEAVE_PX beyond the farthest fanned-out pin.
// They stay open while one of their popups is showing.
let openProjectSpider = null;
const SPIDER_LEAVE_PX = 40;

function closeProjectSpiderIfAway(mousePoint) {
  if (!openProjectSpider) return;
  const spider = openProjectSpider;
  const popupSource = map._popup && map.hasLayer(map._popup) ? map._popup._source : null;
  if (popupSource && spider.markers.indexOf(popupSource) !== -1) return;

  const center = map.latLngToContainerPoint(spider.cluster.getLatLng());
  let reach = 0;
  spider.markers.forEach(function (m) {
    reach = Math.max(reach, center.distanceTo(map.latLngToContainerPoint(m.getLatLng())));
  });
  if (!mousePoint || center.distanceTo(mousePoint) > reach + SPIDER_LEAVE_PX) {
    spider.cluster.unspiderfy();
  }
}
map.on('mousemove', function (e) { closeProjectSpiderIfAway(e.containerPoint); });
map.getContainer().addEventListener('mouseleave', function () { closeProjectSpiderIfAway(null); });

// What a project's pin stands for (marker_type in data/projects.geojson)
const PROJECT_MARKER_TYPES = {
  site:         { label: t('proj.site'), tip: t('proj.siteTip') },
  area:         { label: t('proj.area'), tip: t('proj.areaTip') },
  organization: { label: t('proj.org'),  tip: t('proj.orgTip') }
};

// Each project's pin (and its site group, if grouped), by project name,
// so ?project=<name> from the projects page can open it
let projectPinsByName = new Map();

function buildProjectLayer() {
  openProjectSpider = null;   // the old clusters are about to be removed
  projectPinsByName = new Map();
  if (projectLayer) {
    map.removeLayer(projectLayer);
    projectLayer = null;
  }
  if (!projectsVisible || projectFeatures.length === 0) return;

  const projectLayerOptions = {
    pointToLayer: function (feature, latlng) {
      return L.marker(latlng, {
        pane: 'projectPane',
        // Map pin with a sprout: projects are places where work happens,
        // so they look different from the observation dots and squares
        icon: L.divIcon({
          className: 'project-marker-icon',
          html: PROJECT_PIN_SVG,
          iconSize: [24, 32],
          iconAnchor: [12, 31],      // tip of the pin sits on the location
          popupAnchor: [0, -28],
          tooltipAnchor: [0, -24]
        })
      });
    },
    onEachFeature: function (feature, layer) {
      const p = localizedProject(feature.properties || {}, LANG);   // French fields when in French
      let html = '<div class="project-popup">';
      html += '<div class="popup-title">' + escapeHtml(p.name || t('proj.untitled')) + '</div>';
      html += '<div class="project-meta">' +
        (p.organization ? escapeHtml(p.organization) : t('proj.community')) +
        (p.year ? ' · ' + escapeHtml(p.year) : '') +
        '</div>';
      if (p.description) {
        html += '<p class="project-description">' + escapeHtml(p.description) + '</p>';
      }
      const hasSpecies = Array.isArray(p.species) && p.species.length;
      if (hasSpecies) {
        html += '<div class="project-species"><strong>' + t('proj.species') + '</strong><ul>';
        p.species.forEach(function (species) {
          if (!species || !species.common) return;
          // Plant named only in general ("buckthorn"): same grey style
          if (species.unspecified) {
            html += '<li class="project-species-other">' +
              escapeHtml(species.common) + ' <em>' + t('proj.speciesNotSpecified') + '</em></li>';
            return;
          }
          // Species without a catalog entry: grey, no link, hollow bullet (hover explains)
          if (species.in_catalog === false) {
            html += '<li class="project-species-other">' + escapeHtml(speciesName(species.common, species.scientific)) +
              (species.scientific ? ' <em>(' + escapeHtml(species.scientific) + ')</em>' : '') + '</li>';
            return;
          }
          if (species.scientific) {
            const catalogUrl = 'site/species.html?species=' + encodeURIComponent(species.scientific);
            html += '<li><a class="project-species-link" href="' + escapeAttr(catalogUrl) + '">';
          } else {
            html += '<li>';
          }
          html += escapeHtml(speciesName(species.common, species.scientific));
          if (species.scientific) {
            html += ' <em>(' + escapeHtml(species.scientific) + ')</em>';
            html += '</a>';
          }
          html += '</li>';
        });
        html += '</ul></div>';
      }
      if (!hasSpecies) {
        html += '<div class="project-species"><strong>' + t('proj.species') + '</strong>' +
          '<div class="project-species-none">' + t('proj.notSpecified') + '</div></div>';
      }
      const hasDetails = p.project_area || (Array.isArray(p.actions) && p.actions.length);
      if (hasDetails) {
        html += '<details class="project-more"><summary>' + t('proj.more') + '</summary>';
      }
      if (p.project_area) {
        html += '<div class="project-detail"><strong>' + t('proj.sites') + '</strong> ' + escapeHtml(p.project_area) + '</div>';
      }
      if (Array.isArray(p.actions) && p.actions.length) {
        html += '<div class="project-detail"><strong>' + t('proj.work') + '</strong><ul>';
        p.actions.forEach(function (action) {
          html += '<li>' + escapeHtml(action) + '</li>';
        });
        html += '</ul></div>';
      }
      if (hasDetails) html += '</details>';
      const marker = PROJECT_MARKER_TYPES[p.marker_type];
      if (marker) {
        html += '<div class="project-location-note" title="' + escapeAttr(marker.tip) + '">' +
          '<strong>' + t('proj.marker') + '</strong> ' + marker.label + '</div>';
      }
      if (p.reader_submitted) {
        html += '<div class="project-reader-note">' + t('proj.reader') + '</div>';
      } else if (projectsSourcesLastChecked) {
        html += '<div class="project-source-checked">' + t('proj.checked') +
          escapeHtml(localDate(projectsSourcesLastChecked)) + '</div>';
      }
      let hasSourceLink = false;
      if (p.project_url && /^https?:\/\//i.test(p.project_url)) {
        html += '<a class="popup-btn" href="' + escapeAttr(p.project_url) + '" target="_blank" rel="noopener noreferrer">' + t('proj.details') + '</a>';
        hasSourceLink = true;
      }
      if (p.source_url && /^https?:\/\//i.test(p.source_url)) {
        html += '<a class="popup-btn" href="' + escapeAttr(p.source_url) + '" target="_blank" rel="noopener noreferrer">' + t('proj.update') + '</a>';
        hasSourceLink = true;
      }
      if (!hasSourceLink) {
        html += '<div class="project-source-missing">' + t('proj.noSource') + '</div>';
      }
      html += '<button type="button" class="popup-info-link" data-info="projects">' + t('proj.learnMore') + '</button>';
      html += '</div>';
      layer.bindPopup(html, popupOptions({ maxWidth: 360, minWidth: 240 }));
      if (feature.properties.name) projectPinsByName.set(feature.properties.name, { layer: layer, cluster: null });
    }
  };

  const projectSiteGroups = new Map();
  projectFeatures.filter(projectPassesFilters).forEach(function (feature, index) {
    const properties = feature.properties || {};
    const siteGroup = typeof properties.cluster_group === 'string'
      ? properties.cluster_group.trim()
      : '';
    // Group by the hand-set cluster_group, otherwise by location (same spot,
    // ~10 m). Not by the "Sites" text: two projects far apart can list the
    // same places, and grouping them hid both pins.
    const coords = feature.geometry && feature.geometry.coordinates;
    const spotKey = Array.isArray(coords) && isFinite(coords[0]) && isFinite(coords[1])
      ? 'at:' + Number(coords[0]).toFixed(4) + ',' + Number(coords[1]).toFixed(4)
      : 'project-' + index;
    const siteKey = siteGroup ? siteGroup.toLocaleLowerCase() : spotKey;
    if (!projectSiteGroups.has(siteKey)) projectSiteGroups.set(siteKey, []);
    projectSiteGroups.get(siteKey).push(feature);
  });

  projectLayer = L.featureGroup();
  projectSiteGroups.forEach(function (features) {
    const siteLayer = L.geoJSON(
      { type: 'FeatureCollection', features: features },
      projectLayerOptions
    );
    if (features.length === 1) {
      projectLayer.addLayer(siteLayer);
      return;
    }

    // Several projects at one site: one pin with a count badge.
    // Clicking fans the pins out on the spot (no zooming in).
    const siteCluster = L.markerClusterGroup({
      clusterPane: 'projectPane',
      maxClusterRadius: 50,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: false,
      spiderfyOnMaxZoom: false,
      spiderLegPolylineOptions: { weight: 1.5, color: '#1D4E89', opacity: 0.6 },
      iconCreateFunction: function (cluster) {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: '<span class="project-pin-wrap" title="' + escapeAttr(t('proj.count', count)) + '">' +
            PROJECT_PIN_SVG + '<span class="project-pin-count">' + count + '</span></span>',
          className: 'project-marker-icon project-cluster-pin',
          iconSize: [24, 32],
          iconAnchor: [12, 31]
        });
      }
    });
    siteCluster.on('clusterclick', function (e) { e.layer.spiderfy(); });
    siteCluster.on('spiderfied', function (e) {
      if (openProjectSpider && openProjectSpider.cluster !== e.cluster) {
        openProjectSpider.cluster.unspiderfy();
      }
      openProjectSpider = { cluster: e.cluster, markers: e.markers };
    });
    siteCluster.on('unspiderfied', function (e) {
      if (openProjectSpider && openProjectSpider.cluster === e.cluster) openProjectSpider = null;
    });
    siteCluster.addLayer(siteLayer);
    siteLayer.eachLayer(function (layer) {
      const name = layer.feature && layer.feature.properties && layer.feature.properties.name;
      if (name && projectPinsByName.has(name)) projectPinsByName.get(name).cluster = siteCluster;
    });
    projectLayer.addLayer(siteCluster);
  });
  projectLayer.addTo(map);
  openRequestedProject();
}

// Approved reader suggestions arrive from Firebase (site/remember.js)
function setReaderProjects(features) {
  readerProjectFeatures = features;
  projectFeatures = baseProjectFeatures.concat(readerProjectFeatures);
  buildProjectLayer();
  refreshSelectionPanel();
}

// ?project=<name> (from the projects page): zoom to that project and open it.
// The pins are redrawn a few times while data loads (which closes popups),
// so the popup is reopened after each redraw until the reader touches the map.
const requestedProjectName = new URLSearchParams(window.location.search).get('project');
let keepRequestedProjectOpen = !!requestedProjectName;
let requestedProjectZoomed = false;
['mousedown', 'touchstart', 'wheel', 'keydown'].forEach(function (type) {
  map.getContainer().addEventListener(type, function () { keepRequestedProjectOpen = false; }, { passive: true });
});

function openRequestedProject() {
  if (!keepRequestedProjectOpen) return;
  const pin = projectPinsByName.get(requestedProjectName);
  if (!pin) return;   // may still arrive from Firebase
  if (!requestedProjectZoomed) {
    requestedProjectZoomed = true;
    map.setView(pin.layer.getLatLng(), Math.max(map.getZoom(), 14), { animate: false });
  }
  setTimeout(function () {
    if (!keepRequestedProjectOpen || !map.hasLayer(projectLayer)) return;
    const parent = pin.cluster ? pin.cluster.getVisibleParent(pin.layer) : pin.layer;
    if (parent && parent !== pin.layer && parent.spiderfy) {
      pin.cluster.once('spiderfied', function () { pin.layer.openPopup(); });
      parent.spiderfy();
    } else {
      pin.layer.openPopup();
    }
  }, 50);
}

fetch('data/projects.geojson')
  .then(function (response) {
    if (!response.ok) throw new Error('HTTP ' + response.status + ' loading projects.geojson');
    return response.json();
  })
  .then(function (data) {
    if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
      throw new Error('projects.geojson must be a GeoJSON FeatureCollection');
    }
    baseProjectFeatures = data.features;
    projectFeatures = baseProjectFeatures.concat(readerProjectFeatures);
    projectsSourcesLastChecked = data.metadata && data.metadata.sources_last_checked
      ? data.metadata.sources_last_checked
      : null;
    projectsLoaded = true;
    buildProjectLayer();
    if (BOROUGH_PANEL && !BOROUGH_PANEL.hidden) renderSelectionPanel();
  })
  .catch(function (err) {
    projectsLoadFailed = true;
    showDataLoadError(t('err.projects'), err);
    if (BOROUGH_PANEL && !BOROUGH_PANEL.hidden) renderSelectionPanel();
  });