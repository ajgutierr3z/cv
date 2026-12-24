(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'ajg-theme';

  function syncThemeColor(isDark) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0c3b2e' : '#E6F2EA');
  }

  function applyTheme(isDark) {
    if (isDark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    syncThemeColor(isDark);
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var shouldDark = saved === 'dark' || (!saved && systemDark);
    applyTheme(!!shouldDark);
  }

  initTheme();

  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var isDark = root.getAttribute('data-theme') === 'dark';
      var next = isDark ? 'light' : 'dark';
      applyTheme(next === 'dark');
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY && e.newValue) {
      applyTheme(e.newValue === 'dark');
    }
  });

  /* ---------- Escaparate (solo index.html) ---------- */
  var chips = document.querySelectorAll('.chip[data-filter]');
  var entries = document.querySelectorAll('.feed .entry');
  var searchInput = document.getElementById('filter-search');
  var countEl = document.getElementById('filter-count');

  function applyFilters() {
    if (!entries.length) return;
    var activeChip = document.querySelector('.chip[aria-pressed="true"]');
    var cat = activeChip ? activeChip.getAttribute('data-filter') : 'all';
    var q = (searchInput && searchInput.value ? searchInput.value : '').trim().toLowerCase();
    var visible = 0;

    entries.forEach(function (entry) {
      var matchCat = cat === 'all' || entry.getAttribute('data-cat') === cat;
      var text = (entry.textContent || '').toLowerCase();
      var matchQ = !q || text.indexOf(q) !== -1;
      var show = matchCat && matchQ;
      entry.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (countEl) countEl.textContent = visible + ' de ' + entries.length + ' logros';
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        applyFilters();
      });
    });
  }

  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (entries.length) applyFilters();

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && searchInput &&
        document.activeElement !== searchInput &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  /* ---------- Router de vistas (solo index.html) ---------- */
  var viewAbout = document.getElementById('view-about');
  var viewProjects = document.getElementById('view-projects');

  if (viewAbout && viewProjects) {
    var navAbout = document.getElementById('nav-about');
    var navProjects = document.getElementById('nav-projects');

    function setActiveNav(name) {
      if (navAbout) navAbout.removeAttribute('aria-current');
      if (navProjects) navProjects.removeAttribute('aria-current');
      if (name === 'projects' && navProjects) navProjects.setAttribute('aria-current', 'page');
      if (name === 'about' && navAbout) navAbout.setAttribute('aria-current', 'page');
    }

    function showView(name) {
      viewAbout.hidden = (name !== 'about');
      viewProjects.hidden = (name !== 'projects');
      setActiveNav(name);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function onHash() {
      var hash = location.hash;
      if (hash === '#projects' || hash === '#proyectos') {
        showView('projects');
      } else {
        showView('about');
        if (hash === '#escaparate') {
          var el = document.getElementById('escaparate');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }

    window.addEventListener('hashchange', onHash);
    onHash();
  }
})();