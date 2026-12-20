/*
 * Redmine Subproject Collapse
 * Vanilla JS (no jQuery) so it works on Redmine 5, 6 and 7.
 *
 * Expects the markup produced by Redmine's render_project_hierarchy:
 *   #projects-index > ul.projects > li > div (+ ul.projects > li ...)
 */
(function () {
  'use strict';

  var META_NAME = 'subproject-collapse-config';
  var PENDING = 'subproject-collapse-pending';
  var html = document.documentElement;

  var meta = document.querySelector('meta[name="' + META_NAME + '"]');
  var cfg = null;
  try { cfg = meta && JSON.parse(meta.getAttribute('content')); } catch (e) { cfg = null; }
  if (!cfg) { return; }

  // Hide nested lists right away (before first paint) to avoid a flash.
  // init() always removes this class again, so a JS error can never leave
  // subprojects hidden for good.
  html.classList.add(PENDING);

  /* ---------- storage (per user, per browser) ---------- */

  function loadState() {
    if (!cfg.remember) { return {}; }
    try {
      var raw = window.localStorage.getItem(cfg.storageKey);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) { return {}; }
  }

  function saveState(state) {
    if (!cfg.remember) { return; }
    try { window.localStorage.setItem(cfg.storageKey, JSON.stringify(state)); } catch (e) { /* private mode, quota... */ }
  }

  /* ---------- helpers ---------- */

  function childByTag(el, tag, cls) {
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (c.tagName === tag && (!cls || c.classList.contains(cls))) { return c; }
    }
    return null;
  }

  function projectKey(li, fallback) {
    var head = childByTag(li, 'DIV');
    var a = head && head.querySelector('a[href*="/projects/"]');
    var m = a && a.getAttribute('href').match(/\/projects\/([^\/?#]+)/);
    return m ? m[1] : 'idx' + fallback;
  }

  function depthOf(li, root) {
    var d = 0;
    for (var p = li.parentNode; p && p !== root; p = p.parentNode) {
      if (p.tagName === 'LI') { d++; }
    }
    return d;
  }

  function filtered() {
    // A name/status filter makes Redmine render only matching branches:
    // keep everything open so results are never hidden.
    return cfg.expandOnFilter && /(^|[?&])(f%5B%5D|f\[\]|name=|search=)/.test(window.location.search);
  }

  function defaultOpen(depth, count) {
    if (filtered()) { return true; }
    switch (cfg.defaultState) {
      case 'expanded': return true;
      case 'first_level': return depth === 0;
      // smart: small families stay open, big ones start collapsed
      case 'smart': return count <= (depth === 0 ? 6 : 3);
      default: return false;
    }
  }

  // how much room a project needs, from its number of descendants / depth
  function sizeClass(n, levels) {
    if (n === 0) { return 'leaf'; }
    if (n > 12 || levels >= 3) { return 'lg'; }
    return n > 4 ? 'md' : 'sm';
  }
  function levelsBelow(ul) {
    var max = 0;
    Array.prototype.forEach.call(ul.querySelectorAll('ul.projects'), function (u) {
      var d = 1, p = u.parentNode;
      while (p && p !== ul) { if (p.tagName === 'UL') { d++; } p = p.parentNode; }
      if (d > max) { max = d; }
    });
    return max + 1;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }

  /* ---------- main ---------- */

  function init() {
    try {
      var root = document.getElementById('projects-index');
      if (!root || root.getAttribute('data-subproject-collapse') === '1') { return; }

      var topList = null;      // set by layout()
      var currentCols = 1;
      var mode = /[?&]sc_layout=flex\b/.test(window.location.search) ? 'flex' : 'grid';
      var GAP = 18;
      var saved = loadState();
      var useSaved = !filtered();
      var items = [];
      var leaves = [];
      var uid = 0;

      Array.prototype.forEach.call(root.querySelectorAll('li'), function (li, i) {
        var head = childByTag(li, 'DIV');
        if (!head) { return; }
        var ul = childByTag(li, 'UL', 'projects');
        if (!ul) { leaves.push(head); return; }

        li.classList.add('sc-parent');
        var count = ul.querySelectorAll('li').length;
        li.setAttribute('data-sc-count', count);
        li.setAttribute('data-sc-size', sizeClass(count, levelsBelow(ul)));
        li.setAttribute('data-sc-weight', count >= 8 ? 'big' : (count >= 3 ? 'mid' : 'small'));
        var key = projectKey(li, i);
        var depth = depthOf(li, root);
        var listId = 'sc-list-' + (++uid);
        ul.id = ul.id || listId;

        var btn = el('button', 'sc-toggle');
        btn.type = 'button';
        btn.setAttribute('aria-controls', ul.id);
        head.insertBefore(btn, head.firstChild);

        var badge = null;
        if (cfg.showCount) {
          badge = el('span', 'sc-count', String(count));
          badge.title = cfg.labels.count.replace('__COUNT__', count);
          // after the project link/name, before the description
          var link = head.querySelector('a');
          if (link && link.parentNode === head) { link.insertAdjacentElement('afterend', badge); } else { head.appendChild(badge); }
        }

        items.push({ li: li, ul: ul, btn: btn, key: key, depth: depth, count: count });
      });

      // each top-level project (sector) gets its own accent colour:
      // pinned by the admin setting, else a stable hash, nudged to a free
      // hue so two sectors on the page never share a colour.
      var HUES = [212, 262, 172, 24, 338, 142, 198, 42, 292, 4, 92, 232];
      var taken = {};
      var rootLis = Array.prototype.slice.call(root.querySelectorAll('li.root'));
      function hexToHue(hex) {
        var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) { return null; }
        var r = parseInt(m[1].substr(0, 2), 16) / 255, g = parseInt(m[1].substr(2, 2), 16) / 255, b = parseInt(m[1].substr(4, 2), 16) / 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
        if (d) { h = mx === r ? ((g - b) / d) % 6 : (mx === g ? (b - r) / d + 2 : (r - g) / d + 4); }
        return Math.round(((h * 60) + 360) % 360);
      }
      function pinned(key) {
        var v = cfg.colors && cfg.colors[key]; if (v == null) { return null; }
        if (/^\d{1,3}$/.test(v)) { return parseInt(v, 10) % 360; }
        return hexToHue(v);
      }
      var keys = rootLis.map(function (li, i) { return projectKey(li, i); });
      keys.forEach(function (k) { var h = pinned(k); if (h != null) { taken[h] = true; } });
      rootLis.forEach(function (li, i) {
        var k = keys[i], hue = pinned(k);
        if (hue == null) {
          var h = 0, c;
          for (c = 0; c < k.length; c++) { h = (h * 31 + k.charCodeAt(c)) >>> 0; }
          for (c = 0; c < HUES.length; c++) {
            hue = HUES[(h + c) % HUES.length];
            if (!taken[hue]) { break; }
          }
          taken[hue] = true;
        }
        li.classList.add('sc-root');
        li.style.setProperty('--sc-hue', hue);
        if (!childByTag(li, 'UL', 'projects')) { li.setAttribute('data-sc-size', 'leaf'); }
      });

      if (!items.length) { return; }

      // keep names aligned: leaves get a spacer the width of the toggle
      leaves.forEach(function (head) { head.insertBefore(el('span', 'sc-spacer'), head.firstChild); });

      // Place a top-level card in the grid inline (!important) so a theme's own
      // grid-row / grid-column / justify rules cannot pin cards into one row.
      function placeCard(li) {
        if (!topList || li.parentNode !== topList) { return; }
        var size = li.getAttribute('data-sc-size');
        var open = li.classList.contains('sc-parent') && !li.classList.contains('sc-collapsed');
        var span = 1;
        if (open && size === 'lg') { span = currentCols; }
        else if (open && size === 'md' && currentCols > 1) { span = 2; }
        if (mode === 'flex') {
          // percentage widths: no grid tracks involved
          var n = currentCols;
          var basis = span >= n ? '100%'
            : 'calc(((100% - ' + ((n - 1) * GAP) + 'px) / ' + n + ') * ' + span + ' + ' + ((span - 1) * GAP) + 'px)';
          li.style.setProperty('flex', '0 0 ' + basis, 'important');
          li.style.setProperty('width', basis, 'important');
          li.style.setProperty('max-width', basis, 'important');
          return;
        }
        li.style.setProperty('grid-column', span >= currentCols && size === 'lg' && open ? '1 / -1' : (span > 1 ? 'span ' + span : 'auto'), 'important');
        li.style.setProperty('grid-row', 'auto', 'important');
      }

      function setOpen(item, open) {
        item.ul.hidden = !open;
        item.li.classList.toggle('sc-collapsed', !open);
        item.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var label = open ? cfg.labels.collapse : cfg.labels.expand;
        item.btn.setAttribute('aria-label', label);
        item.btn.title = label;
        placeCard(item.li);
      }

      // animate only in response to the user, never on page load
      function motion() { root.classList.add('sc-ready'); }

      function isOpen(item) { return !item.ul.hidden; }

      items.forEach(function (item) {
        var open = useSaved && Object.prototype.hasOwnProperty.call(saved, item.key)
          ? !!saved[item.key]
          : defaultOpen(item.depth, item.count);
        setOpen(item, open);
        item.btn.addEventListener('click', function () {
          motion();
          var next = !isOpen(item);
          setOpen(item, next);
          saved[item.key] = next;
          saveState(saved);
        });
      });

      // toolbar: expand all / collapse all
      var bar = el('div', 'sc-toolbar');
      bar.setAttribute('role', 'group');
      [['expand', cfg.labels.expandAll, true], ['collapse', cfg.labels.collapseAll, false]].forEach(function (d) {
        var b = el('button', 'sc-btn sc-btn-' + d[0], d[1]);
        b.type = 'button';
        b.addEventListener('click', function () {
          motion();
          items.forEach(function (item) { setOpen(item, d[2]); saved[item.key] = d[2]; });
          saveState(saved);
        });
        bar.appendChild(b);
      });
      root.insertBefore(bar, root.firstChild);

      // ---- layout: measured by script, applied inline with !important so a
      // theme's own column/flex rules cannot break the grid ------------------
      topList = root.querySelector('ul.projects.root') || root.querySelector('ul.projects');
      function imp(node, props) {
        Object.keys(props).forEach(function (k) { node.style.setProperty(k, props[k], 'important'); });
      }
      function layout() {
        if (!topList) { return; }
        // the theme may make #projects-index a flex/grid row: stack toolbar and list
        imp(root, { display: 'block', 'flex-direction': 'column', width: 'auto', 'max-width': 'none' });
        imp(bar, { display: 'flex', width: '100%', 'max-width': '100%', flex: '0 0 100%', float: 'none', clear: 'both', 'box-sizing': 'border-box' });
        var holder = topList.parentNode;
        var w = holder.getBoundingClientRect().width || root.getBoundingClientRect().width || window.innerWidth;
        var MIN = 330;
        var cols = Math.max(1, Math.floor((w + GAP) / (MIN + GAP)));
        currentCols = cols;
        root.setAttribute('data-sc-cols', cols);
        if (mode === 'flex') {
          imp(topList, {
            display: 'flex', 'flex-wrap': 'wrap', 'flex-direction': 'row', 'align-items': 'flex-start',
            'justify-content': 'flex-start', 'grid-template-columns': 'none', gap: GAP + 'px',
            columns: 'auto', 'column-count': 'auto', width: '100%', 'max-width': 'none', height: 'auto',
            'max-height': 'none', float: 'none', margin: '0', padding: '0', 'box-sizing': 'border-box'
          });
        } else imp(topList, {
          display: 'grid', 'grid-template-columns': 'repeat(' + cols + ', minmax(0, 1fr))',
          columns: 'auto', 'column-count': 'auto', gap: GAP + 'px', 'align-items': 'start',
          'grid-auto-flow': 'row dense', 'grid-template-rows': 'none', 'grid-auto-rows': 'auto', 'grid-auto-columns': 'auto', width: '100%', 'max-width': 'none', height: 'auto',
          'max-height': 'none', float: 'none', margin: '0', padding: '0', 'box-sizing': 'border-box',
          flex: '0 0 100%', 'inline-size': '100%', 'min-width': '0', 'padding-inline': '0', 'margin-inline': '0', border: '0', position: 'static', transform: 'none', zoom: '1'
        });
        Array.prototype.forEach.call(topList.children, function (li) {
          if (li.tagName !== 'LI') { return; }
          imp(li, { float: 'none', width: 'auto', 'inline-size': 'auto', 'max-width': 'none', 'max-inline-size': 'none', margin: '0', display: 'block', 'min-width': '0', 'justify-self': 'stretch', 'align-self': 'start', position: 'relative', left: 'auto', right: 'auto', top: 'auto' });
          placeCard(li);
        });
        // cards wide enough for two-column tiles
        Array.prototype.forEach.call(topList.children, function (li) {
          if (li.getBoundingClientRect().width >= 600) { li.setAttribute('data-sc-wide', ''); } else { li.removeAttribute('data-sc-wide'); }
        });
      }
      layout();
      // self-check: if a card is far narrower than its column should be, the grid
      // is being distorted by something outside our control -> use the flex layout
      function verifyGrid() {
        if (mode !== 'grid' || currentCols < 2) { return; }
        var li = null;
        Array.prototype.forEach.call(topList.children, function (c) {
          if (!li && c.tagName === 'LI' && !(c.classList.contains('sc-parent') && !c.classList.contains('sc-collapsed'))) { li = c; }
        });
        if (!li) { return; }
        var expected = (topList.getBoundingClientRect().width - (currentCols - 1) * GAP) / currentCols;
        if (li.getBoundingClientRect().width < expected * 0.8) { mode = 'flex'; root.setAttribute('data-sc-mode', 'flex'); layout(); }
      }
      verifyGrid();
      if (window.requestAnimationFrame) { window.requestAnimationFrame(verifyGrid); }
      if (mode === 'flex') { root.setAttribute('data-sc-mode', 'flex'); }
      if (window.ResizeObserver) { new ResizeObserver(layout).observe(topList.parentNode); }
      window.addEventListener('resize', layout);

      root.setAttribute('data-subproject-collapse', '1');
    } finally {
      html.classList.remove(PENDING);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  // Turbo/Turbolinks style navigation, if a theme or future Redmine uses it
  document.addEventListener('turbo:load', init);
})();
