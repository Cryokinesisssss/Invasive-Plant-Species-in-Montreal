// ============================================================
// INFO DIALOGS — shared by the map and the species catalog
// (on the map, French/English text comes from app.js I18N.dialogs)
// ------------------------------------------------------------
// Any element with data-info="risk" or data-info="projects" opens the
// matching explainer. The text lives only here, so every entry point
// (legend "?", popup badges, filter menus, catalog headings) stays in sync.
// ============================================================
(function () {
  const RISK_GUIDANCE_URL = 'https://bibliotheque.cecile-rouleau.gouv.qc.ca/documents/archives/pgq/E5E862_E86_2026.pdf';

  const QC_LIST_URL = 'https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/faune/gestion-faune-habitats-fauniques/gestion-especes-exotiques-envahissantes-animales/liste-especes';

  const REFEE_URL = 'https://www.publicationsduquebec.gouv.qc.ca/fileadmin/gazette/pdf_encrypte/lois_reglements/2026F/88027.pdf';

  const DIALOGS = {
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
            'projects regulated under Québec\'s Environment Quality Act.</li>' +
        '</ul>' +
        '<p class="risk-info-note">Source: <a href="' + QC_LIST_URL + '" target="_blank" rel="noopener noreferrer">' +
          'Liste des principales espèces exotiques envahissantes</a>, Gouvernement du Québec (list updated September 29, 2026).</p>'
    },
    refee: {
      title: 'What does “Cultivation & sale prohibited” mean?',
      body:
        '<p>This species is listed in Québec\'s <em>Règlement sur les espèces floristiques exotiques envahissantes</em> (REFEE), ' +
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
        '<p class="risk-info-note">Source: <a href="' + REFEE_URL + '" target="_blank" rel="noopener noreferrer">' +
          'Décret 675-2026</a>, <em>Gazette officielle du Québec</em>, May 20, 2026.</p>'
    },
    presence: {
      title: 'What does the Québec status mean?',
      body:
        '<p>The status comes from the Québec government\'s list of main invasive species ' +
          '(Ministère de l\'Environnement). It describes the species across <strong>all of Québec</strong>, ' +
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
        '<p class="risk-info-note">Source: <a href="' + QC_LIST_URL + '" target="_blank" rel="noopener noreferrer">' +
          'Liste des principales espèces exotiques envahissantes</a>, Gouvernement du Québec (list updated September 29, 2026).</p>'
    },
    risk: {
      title: 'What do the risk levels mean?',
      body:
        '<p>Québec classifies harmful invasive plant species by their known risk to biodiversity and the environment:</p>' +
        '<ul class="risk-info-list">' +
          '<li><span class="swatch" style="background:var(--risk-high);border-color:var(--risk-high-line)"></span><div><strong>High risk:</strong> a major threat to biodiversity and the proper functioning of ecosystems.</div></li>' +
          '<li><span class="swatch" style="background:var(--risk-moderate);border-color:var(--risk-moderate-line)"></span><div><strong>Moderate risk:</strong> may harm some native species or disrupt some ecosystems, but without causing severe impacts.</div></li>' +
          '<li><span class="swatch" style="background:var(--risk-low);border-color:var(--risk-low-line)"></span><div><strong>Low risk:</strong> impacts on biodiversity and ecosystems are limited.</div></li>' +
          '<li><span class="swatch" style="background:var(--risk-unknown);border-color:var(--risk-unknown-line)"></span><div><strong>Undetermined risk — species to watch</strong> (grey dots on the map, off by default; turn them on in the Risk filter): impacts and risk in Québec are not yet sufficiently understood.</div></li>' +
        '</ul>' +
        '<p class="risk-info-note">Priority for control is a separate classification: a species can be a priority even if its risk level is moderate or low.</p>' +
        '<p class="risk-info-note">Source: Québec\'s <a href="' + RISK_GUIDANCE_URL + '" target="_blank" rel="noopener noreferrer">risk criteria and control guidance</a>.</p>'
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
  };

  // ---- French versions (same text as the map's, app.js I18N.fr.dialogs) ----
  // Used on pages without app.js when the page is in French (site/lang.js).
  const DIALOG_URLS = { riskGuidance: RISK_GUIDANCE_URL, qcList: QC_LIST_URL, refee: REFEE_URL };
  const LINK = function (url, text) { return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + text + '</a>'; };
  const SW = function (tier) { return '<span class="swatch" style="background:var(--risk-' + tier + ');border-color:var(--risk-' + tier + '-line)"></span>'; };
  const DIALOGS_FR = {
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
  };

  // ---- Build one overlay that is reused for every dialog ----
  const overlay = document.createElement('div');
  overlay.className = 'risk-info-overlay';
  overlay.hidden = true;
  overlay.innerHTML =
    '<div class="risk-info" role="dialog" aria-modal="true" aria-labelledby="info-dialog-title">' +
      '<div class="risk-info-head">' +
        '<h2 id="info-dialog-title"></h2>' +
        '<button class="risk-info-close" type="button" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="info-dialog-body"></div>' +
    '</div>';
  document.body.appendChild(overlay);

  const titleEl = overlay.querySelector('#info-dialog-title');
  const bodyEl  = overlay.querySelector('.info-dialog-body');
  const closeBtn = overlay.querySelector('.risk-info-close');
  const panel = overlay.querySelector('.risk-info');
  let returnFocus = null;

  function openInfo(name) {
    // On the map, app.js provides the text in the page language (I18N);
    // other pages use the English text below.
    const fr = document.documentElement.lang === 'fr';
    const d = (typeof window.infoDialogText === 'function' && window.infoDialogText(name)) ||
      (fr && DIALOGS_FR[name] ? Object.assign({ close: 'Fermer' }, DIALOGS_FR[name]) : DIALOGS[name]);
    if (!d) return;
    returnFocus = document.activeElement;
    if (d.close) closeBtn.setAttribute('aria-label', d.close);
    titleEl.textContent = d.title;
    bodyEl.innerHTML = d.body;
    panel.scrollTop = 0;
    overlay.hidden = false;
    closeBtn.focus();
  }

  function closeInfo() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    if (returnFocus && returnFocus.focus && document.contains(returnFocus)) returnFocus.focus();
  }

  closeBtn.addEventListener('click', closeInfo);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeInfo();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeInfo();
  });

  // Capture phase so it still fires inside Leaflet popups/controls,
  // which stop click propagation.
  document.addEventListener('click', function (e) {
    const trigger = e.target.closest && e.target.closest('[data-info]');
    if (!trigger) return;
    e.preventDefault();
    e.stopPropagation();
    openInfo(trigger.getAttribute('data-info'));
  }, true);

  window.openInfoDialog = openInfo;
})();
