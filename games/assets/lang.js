/* English / Türkçe toggle for legal pages. No cookies, no storage: the choice is kept in the URL (#tr). */
(function () {
  var buttons = document.querySelectorAll('.lang-toggle button');
  var docs = document.querySelectorAll('article[data-lang]');
  function show(lang) {
    docs.forEach(function (d) { d.hidden = d.getAttribute('data-lang') !== lang; });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    document.documentElement.lang = lang;
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var lang = b.getAttribute('data-lang');
      show(lang);
      history.replaceState(null, '', lang === 'tr' ? '#tr' : location.pathname + location.search);
    });
  });
  show(location.hash === '#tr' ? 'tr' : 'en');
})();
