// ============================================================
// lang.js — shared French / English switch for the catalog and projects
// pages. Same rules as the map (app.js) and home page (home.js):
//   French by default, ?lang=en|fr in the address wins, the choice is
//   remembered in localStorage under "lang", so every page opens in the
//   language the reader last picked.
// Each page keeps its own text in an { fr: {...}, en: {...} } object
// and calls applyPageText(TEXT) once; then pt(TEXT, 'key', …) anywhere.
// Elements in the HTML are marked:
//   data-i18n="key"            → plain text
//   data-i18n-html="key"       → text with links / emphasis (HTML)
//   data-i18n-attr="attr:key;…" → attributes (aria-label, placeholder…)
// ============================================================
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

// Text for a key in the current language (English if a French entry is missing)
function pt(dict, key) {
  let v = dict[PAGE_LANG][key];
  if (v === undefined) v = dict.en[key];
  if (typeof v === 'function') return v.apply(null, Array.prototype.slice.call(arguments, 2));
  return v === undefined ? key : v;
}

function applyPageText(dict) {
  if (dict[PAGE_LANG]['page.title']) document.title = pt(dict, 'page.title');
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = pt(dict, el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = pt(dict, el.getAttribute('data-i18n-html')); });
  document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      const kv = pair.split(':');
      if (kv.length === 2) el.setAttribute(kv[0].trim(), pt(dict, kv[1].trim()));
    });
  });
  // EN | FR toggle: save the choice and reload in that language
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
}

// Numbers in the reader's language ("1 708" / "1,708")
function pfmt(n) { return Number(n).toLocaleString(PAGE_LANG === 'fr' ? 'fr-CA' : 'en-CA'); }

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
