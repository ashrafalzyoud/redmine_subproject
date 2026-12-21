/* Redmine Subproject Collapse – progressive enhancement of the native project board. */
(function () {
  'use strict';

  const meta = document.querySelector('meta[name="subproject-collapse-config"]');
  let cfg;
  try { cfg = meta && JSON.parse(meta.content); } catch (_) { return; }
  if (!cfg) return;

  const labels = Object.assign({
    title: 'Project workspace', subtitle: '', search: 'Search projects', clearSearch: 'Clear search',
    tree: 'Tree', cards: 'Cards', table: 'Table', compact: 'Compact', org: 'Organization chart', views: 'View', all: 'All projects',
    sector: 'Sector', allSectors: 'All sectors', overdueFilter: 'Overdue issues', portfolio: 'Project portfolio',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit to width', projectsCount: '__COUNT__ projects',
    done: 'Completion', actions: 'Actions', directIssues: 'Direct issues', nearDue: 'Due soon', updated: 'Updated',
    closedIssues: 'Closed issues', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen',
    myProjects: 'My projects', bookmarked: 'Bookmarked', active: 'Active', closed: 'Closed',
    archived: 'Archived', other: 'Other', filter: 'Filter', sort: 'Sort', naturalOrder: 'Hierarchy',
    mostSubprojects: 'Most subprojects', nameAsc: 'Name (A–Z)', nameDesc: 'Name (Z–A)', mostIssues: 'Most open issues', recent: 'Recently updated',
    totalProjects: 'Projects', mainProjects: 'Main projects', subprojects: 'Subprojects',
    openIssues: 'Open issues', overdueIssues: 'Overdue', project: 'Project', status: 'Status',
    progress: 'Progress', issues: 'Issues', activity: 'Activity', settings: 'Settings',
    favorite: 'Add to favorites', unfavorite: 'Remove from favorites', favorites: 'Favorites',
    empty: 'No projects match your filters.', showing: '__SHOWN__ of __TOTAL__ projects',
    descriptions: 'Descriptions', showDetails: 'Project details', expandAll: 'Expand all', collapseAll: 'Collapse all',
    expand: 'Show subprojects', collapse: 'Hide subprojects', count: 'Subprojects: __COUNT__',
    advancedView: 'Advanced view', nativeView: 'Standard view', totalIssues: 'Total issues', noMetrics: 'No visible issues', reset: 'Reset'
  }, cfg.labels || {});
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const preferenceKey = cfg.storageKey + ':preferences:v2';
  const stateKey = cfg.storageKey + ':state:v3';
  const views = ['cards', 'tree', 'table', 'compact', 'org'];
  const statuses = ['active', 'closed', 'archived', 'other'];
  let locale = document.documentElement.lang || undefined;
  if (locale) locale = locale.replace(/_/g, '-');
  try { new Intl.NumberFormat(locale); } catch (_) { locale = undefined; }
  const formatNumber = new Intl.NumberFormat(locale);
  const formatDate = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });

  function readStorage(key) {
    if (!cfg.remember) return Object.create(null);
    try {
      const data = JSON.parse(window.localStorage.getItem(key) || '{}');
      return data && typeof data === 'object' && !Array.isArray(data)
        ? Object.assign(Object.create(null), data) : Object.create(null);
    } catch (_) { return Object.create(null); }
  }

  function writeStorage(key, value) {
    if (!cfg.remember) return;
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* Storage can be unavailable. */ }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, action) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function child(parent, tag, className) {
    return Array.from(parent.children).find(node => node.tagName === tag &&
      (!className || node.classList.contains(className)));
  }

  function projectLink(head) {
    const anchors = Array.from(head.children).filter(node => node.tagName === 'A');
    return anchors.find(anchor => anchor.classList.contains('project')) ||
      anchors.find(anchor => /\/projects\/[^/?#]+/.test(anchor.getAttribute('href') || ''));
  }

  function identifier(link) {
    const match = (link.getAttribute('href') || '').match(/\/projects\/([^/?#]+)/);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch (_) { return match[1]; }
  }

  function nativeStatus(li, link) {
    if (li.classList.contains('archived') || link.classList.contains('archived')) return 'archived';
    if (li.classList.contains('closed') || link.classList.contains('closed')) return 'closed';
    return 'active';
  }

  function countValue(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
  }

  function serverFiltered() {
    if (!cfg.expandOnFilter) return false;
    const params = new URLSearchParams(window.location.search);
    return params.has('f[]') || params.has('name') || params.has('search');
  }

  function capture(list) {
    const records = [];
    const identifiers = new Set();
    const projectData = cfg.projects || {};

    function collect(nativeList, parent) {
      const siblings = [];
      for (const li of Array.from(nativeList.children)) {
        const head = child(li, 'DIV');
        const link = head && projectLink(head);
        const key = link && identifier(link);
        if (li.tagName !== 'LI' || !head || !key || identifiers.has(key)) {
          throw new Error('Unsupported Redmine project hierarchy');
        }
        identifiers.add(key);
        const nestedList = child(li, 'UL', 'projects');
        const description = Array.from(head.children).find(node => node.classList.contains('description'));
        const metadata = own(projectData, key) && projectData[key] ? projectData[key] : {};
        const status = statuses.includes(metadata.status) ? metadata.status : nativeStatus(li, link);
        const record = {
          li, head, link, key, parent, nestedList, description,
          depth: parent ? parent.depth + 1 : 0,
          name: link.textContent.trim(),
          status,
          member: typeof metadata.member === 'boolean' ? metadata.member : !!head.querySelector('.my-project'),
          bookmarked: typeof metadata.bookmarked === 'boolean' ? metadata.bookmarked : !!head.querySelector('.icon-bookmarked-project'),
          total: countValue(metadata.total), open: countValue(metadata.open), overdue: countValue(metadata.overdue),
          closed: countValue(metadata.closed), nearDue: countValue(metadata.nearDue),
          progress: countValue(metadata.progress), progressSum: countValue(metadata.progressSum),
          updated: Date.parse(metadata.updatedOn || '') || 0,
          hrefs: metadata.hrefs || {},
          index: records.length,
          original: {
            liClass: li.className, headClass: head.className, headChildren: Array.from(head.childNodes),
            liStyle: li.getAttribute('style'), liRole: li.getAttribute('role'), headRole: head.getAttribute('role'),
            descriptionClass: description && description.className,
            nestedClass: nestedList && nestedList.className, nestedId: nestedList && nestedList.id,
            liHidden: li.hidden, nestedHidden: nestedList && nestedList.hidden
          }
        };
        const ancestors = parent ? parent.path.concat(parent.name) : [];
        record.path = ancestors;
        record.sector = parent ? parent.sector : record;
        record.searchText = [record.name, key, description && description.textContent].filter(Boolean).join(' ').toLocaleLowerCase();
        records.push(record);
        siblings.push(record);
        record.children = nestedList ? collect(nestedList, record) : [];
        record.descendants = record.children.reduce((sum, entry) => sum + entry.descendants + 1, 0);
        record.levels = record.children.reduce((max, entry) => Math.max(max, entry.levels + 1), 0);
        record.size = !record.descendants ? 'leaf' : record.descendants > 12 || record.levels >= 3
          ? 'large' : record.descendants > 4 ? 'medium' : 'small';
      }
      return siblings;
    }

    const top = collect(list, null);
    return { top, records };
  }

  function replaceTemplate(template, values) {
    return Object.keys(values).reduce((result, key) => result.split('__' + key.toUpperCase() + '__').join(values[key])
      .split('%{' + key + '}').join(values[key]), template);
  }

  function safeHref(raw) {
    if (typeof raw !== 'string' || !raw) return null;
    try {
      const url = new URL(raw, document.baseURI);
      return url.origin === window.location.origin && /^https?:$/.test(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }

  function start(root, list, model) {
    const { top, records } = model;
    const originalRootClass = root.className;
    const originalListClass = list.className;
    const originalListStyle = list.getAttribute('style');
    const originalListRole = list.getAttribute('role');
    const originalRootChildren = Array.from(root.childNodes);
    const state = readStorage(stateKey);
    const preferences = readStorage(preferenceKey);
    const favorites = Object.assign(Object.create(null), preferences.favorites || {});
    const allowFavorites = !!cfg.remember;
    const hasMetrics = cfg.showMetrics !== false && records.some(record => record.total !== null);
    const hasRecent = records.some(record => record.updated > 0);
    const sortModes = ['mostSubprojects', 'naturalOrder', 'nameAsc', 'nameDesc'];
    if (hasMetrics) sortModes.push('mostIssues');
    if (hasRecent) sortModes.push('recent');
    const filters = ['all', 'myProjects', 'bookmarked'];
    if (hasMetrics) filters.push('overdueFilter');
    if (allowFavorites) filters.push('favorites');
    filters.push(...statuses);
    const defaultView = views.includes(cfg.defaultView) ? cfg.defaultView : 'cards';
    let view = views.includes(preferences.view) ? preferences.view : defaultView;
    let sort = sortModes.includes(preferences.sortV3) ? preferences.sortV3 : 'mostSubprojects';
    let showDescriptions = preferences.descriptions !== false;
    let showDetails = preferences.detailsV3 === true;
    let filter = 'all';
    let sector = 'allSectors';
    let query = '';
    let chartZoom = 1;
    let frame = null;
    let gridColumns = 1;
    const initialExpanded = serverFiltered();
    let dashboard, toolbar, results, display, tableHead, treeHead, empty, search, filterSelect, sectorSelect, sortSelect, descriptionToggle, detailsToggle;
    let chartTools, chartRoot, chartViewport, chartCanvas, zoomValue, clearButton, resizeObserver;
    let expandButton, collapseButton;
    const viewButtons = Object.create(null);
    const kpiValues = Object.create(null);

    function savePreferences() {
      writeStorage(preferenceKey, { view, sortV3: sort, descriptions: showDescriptions, detailsV3: showDetails, favorites });
    }

    function defaultOpen(record) {
      return initialExpanded || cfg.defaultState === 'expanded' || (cfg.defaultState === 'first_level' && record.depth === 0) ||
        (cfg.defaultState === 'smart' && record.descendants <= (record.depth === 0 ? 6 : 3));
    }

    function isFiltering() { return !!query || filter !== 'all' || sector !== 'allSectors'; }
    function hierarchical() { return view !== 'table'; }

    function sortRecords(list) {
      const sorted = list.slice();
      if (sort === 'nameAsc' || sort === 'nameDesc') {
        const direction = sort === 'nameAsc' ? 1 : -1;
        sorted.sort((a, b) => collator.compare(a.name, b.name) * direction || a.index - b.index);
      } else if (sort === 'mostSubprojects') {
        sorted.sort((a, b) => (b.descendants - a.descendants) || collator.compare(a.name, b.name) || a.index - b.index);
      } else if (sort === 'mostIssues') {
        sorted.sort((a, b) => (b.open ?? -1) - (a.open ?? -1) || a.index - b.index);
      } else if (sort === 'recent') {
        sorted.sort((a, b) => b.updated - a.updated || a.index - b.index);
      }
      return sorted;
    }

    function setExpanded(record, open) {
      root.classList.add('sc-ready');
      record.expanded = open;
      state[record.key] = open;
      writeStorage(stateKey, state);
      updateVisibility();
    }

    function toggleAll(open) {
      root.classList.add('sc-ready');
      records.forEach(record => {
        if (!record.children.length) return;
        record.expanded = open;
        state[record.key] = open;
      });
      writeStorage(stateKey, state);
      updateVisibility();
    }

    function measure(value, label, className) {
      const metric = element('span', 'sc-metric ' + (className || ''));
      metric.title = label;
      metric.append(element('span', 'sc-metric-value', value === null ? '–' : formatNumber.format(value)), element('span', 'sc-metric-label', label));
      return metric;
    }

    function updateFavorite(record) {
      const selected = favorites[record.key] === true;
      const label = selected ? labels.unfavorite : labels.favorite;
      record.favoriteButton.textContent = selected ? '★' : '☆';
      record.favoriteButton.setAttribute('aria-pressed', String(selected));
      record.favoriteButton.setAttribute('aria-label', label + ': ' + record.name);
      record.favoriteButton.title = label;
    }

    function sectorColors() {
      const hues = [212, 262, 172, 24, 338, 142, 198, 42, 292, 4, 92, 232];
      const used = new Set();
      function pinned(key) {
        const raw = cfg.colors && own(cfg.colors, key) ? String(cfg.colors[key]) : '';
        if (/^\d{1,3}$/.test(raw)) return Number(raw) % 360;
        const hex = /^#?([0-9a-f]{6})$/i.exec(raw);
        if (!hex) return null;
        const [r, g, b] = hex[1].match(/../g).map(value => parseInt(value, 16) / 255);
        const max = Math.max(r, g, b), min = Math.min(r, g, b), diff = max - min;
        const hue = !diff ? 0 : max === r ? ((g - b) / diff) % 6 : max === g ? (b - r) / diff + 2 : (r - g) / diff + 4;
        return Math.round((hue * 60 + 360) % 360);
      }
      top.forEach(record => {
        record.hue = pinned(record.key);
        if (record.hue !== null) used.add(record.hue);
      });
      top.forEach(record => {
        if (record.hue !== null) return;
        const hash = Array.from(record.key).reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 0);
        const candidates = hues.map((_, offset) => hues[(hash + offset) % hues.length]);
        let hue = candidates.find(candidate => !used.has(candidate));
        if (hue === undefined) {
          hue = hash % 360;
          for (let offset = 0; used.has(hue) && offset < 360; offset++) hue = (hue + 37) % 360;
        }
        record.hue = hue;
        used.add(hue);
      });
    }

    function augment(record) {
      const { li, head, description, nestedList } = record;
      li.classList.add('sc-project');
      li.classList.toggle('sc-root', !record.parent);
      li.classList.toggle('sc-parent', record.children.length > 0);
      li.dataset.scSize = record.size;
      li.dataset.scCount = String(record.descendants);
      li.dataset.scWeight = record.descendants >= 8 ? 'big' : record.descendants >= 3 ? 'mid' : 'small';
      li.style.setProperty('--sc-hue', String(record.sector.hue));
      li.style.setProperty('--sc-depth', String(record.depth));
      head.classList.add('sc-row');
      record.expanded = !initialExpanded && own(state, record.key) && typeof state[record.key] === 'boolean'
        ? state[record.key] : defaultOpen(record);
      const main = element('div', 'sc-project-main');
      if (record.children.length) {
        nestedList.classList.add('sc-children');
        if (!nestedList.id) nestedList.id = 'sc-list-' + record.index;
        record.toggle = button('sc-toggle', null, () => setExpanded(record, !record.expanded));
        record.toggle.setAttribute('aria-controls', nestedList.id);
        main.append(record.toggle);
      } else {
        const spacer = element('span', 'sc-spacer');
        spacer.setAttribute('aria-hidden', 'true');
        main.append(spacer);
      }
      const identity = element('div', 'sc-project-identity');
      const title = element('div', 'sc-project-name');
      record.original.headChildren.forEach(node => {
        if (node !== description) title.append(node);
      });
      if (cfg.showCount !== false && record.descendants) {
        const badge = element('span', 'sc-count', formatNumber.format(record.descendants));
        badge.title = replaceTemplate(labels.count, { count: formatNumber.format(record.descendants), n: formatNumber.format(record.descendants) });
        badge.setAttribute('aria-label', badge.title);
        title.append(badge);
      }
      record.seqNode = element('span', 'sc-seq');
      record.seqNode.setAttribute('aria-hidden', 'true');
      title.prepend(record.seqNode);
      identity.append(title);
      const path = element('div', 'sc-project-path', record.path.length ? record.path.join(' / ') : record.key);
      path.title = record.key;
      identity.append(path);
      if (record.children.length) {
        record.rollup = element('div', 'sc-rollup');
        record.rollupCount = element('span', 'sc-rollup-count');
        record.rollupProgress = element('span', 'sc-rollup-progress');
        record.rollup.append(record.rollupCount, record.rollupProgress);
        identity.append(record.rollup);
      }
      if (description) {
        description.classList.add('sc-description');
        identity.append(description);
      }
      main.append(identity);
      head.append(main);

      const status = element('div', 'sc-status', labels[record.status]);
      status.dataset.status = record.status;
      head.append(status);

      const sectorCell = element('div', 'sc-sector', record.sector.name);
      head.insertBefore(sectorCell, status);
      const progress = element('div', 'sc-progress');
      record.progressValue = element('span', 'sc-progress-value');
      record.progressTrack = element('span', 'sc-progress-track');
      record.progressFill = element('span', 'sc-progress-fill');
      record.progressTrack.append(record.progressFill);
      record.progressTrack.setAttribute('role', 'progressbar');
      record.progressTrack.setAttribute('aria-label', labels.progress + ': ' + record.name);
      record.progressTrack.setAttribute('aria-valuemin', '0');
      record.progressTrack.setAttribute('aria-valuemax', '100');
      progress.append(record.progressValue, record.progressTrack);
      record.progressCell = progress;
      head.append(progress);
      const metrics = element('div', 'sc-project-meta');
      record.openMetric = measure(record.open, labels.openIssues, 'sc-metric-open');
      record.closedMetric = measure(record.closed, labels.closedIssues, 'sc-metric-closed');
      record.overdueMetric = measure(record.overdue, labels.overdueIssues, 'sc-metric-overdue');
      record.nearDueMetric = measure(record.nearDue, labels.nearDue, 'sc-metric-near-due');
      metrics.append(record.openMetric, record.closedMetric, record.overdueMetric, record.nearDueMetric);
      head.append(metrics);
      const updatedCell = element('div', 'sc-updated', record.updated ? formatDate.format(new Date(record.updated)) : '–');
      head.append(updatedCell);
      const actions = element('div', 'sc-actions');
      ['issues', 'activity', 'settings'].forEach(name => {
        const href = safeHref(record.hrefs[name]);
        if (!href) return;
        const action = element('a', 'sc-action sc-action-' + name, labels[name]);
        action.href = href;
        action.setAttribute('aria-label', labels[name] + ': ' + record.name);
        actions.append(action);
      });
      if (allowFavorites) {
        record.favoriteButton = button('sc-favorite', null, () => {
          if (favorites[record.key] === true) delete favorites[record.key];
          else favorites[record.key] = true;
          savePreferences();
          updateFavorite(record);
          updateVisibility();
        });
        updateFavorite(record);
        actions.append(record.favoriteButton);
      }
      head.append(actions);
      record.statusCell = status;
      record.metricsCell = metrics;
      record.actionsCell = actions;
      record.tableCells = [main, sectorCell, status, progress, metrics, updatedCell, actions];
    }

    function createDashboard() {
      const section = element('section', 'sc-dashboard');
      const heading = element('div', 'sc-dashboard-heading');
      heading.append(element('h3', '', labels.title));
      if (labels.subtitle) heading.append(element('p', 'sc-subtitle', labels.subtitle));
      section.append(heading);
      const cards = element('div', 'sc-kpis');
      const keys = ['totalProjects', 'mainProjects', 'subprojects'];
      if (hasMetrics) keys.push('openIssues', 'overdueIssues', 'progress');
      keys.forEach(key => {
        const card = element('div', 'sc-kpi sc-kpi-' + key);
        const value = element('span', 'sc-kpi-value');
        kpiValues[key] = value;
        const icon = element('span', 'sc-kpi-icon');
        icon.setAttribute('aria-hidden', 'true');
        card.append(icon, element('span', 'sc-kpi-label', labels[key]), value);
        cards.append(card);
      });
      section.append(cards);
      return section;
    }

    function control(key, options, current, action, counter) {
      const label = element('label', 'sc-control');
      label.append(element('span', 'sc-control-label', labels[key]));
      const select = element('select', 'sc-select sc-select-' + key);
      options.forEach(option => {
        const count = counter ? counter(option) : null;
        const choice = element('option', '', count === null ? labels[option] : labels[option] + ' (' + formatNumber.format(count) + ')');
        choice.value = option;
        if (count === 0 && option !== current) choice.disabled = true;
        select.append(choice);
      });
      select.value = current;
      select.addEventListener('change', () => action(select.value));
      label.append(select);
      return { label, select };
    }

    function createToolbar() {
      const bar = element('div', 'sc-toolbar');
      const primary = element('div', 'sc-toolbar-primary');
      const searchWrap = element('div', 'sc-search-wrap');
      search = element('input', 'sc-search');
      search.type = 'search';
      search.placeholder = labels.search;
      search.setAttribute('aria-label', labels.search);
      search.autocomplete = 'off';
      search.addEventListener('input', () => {
        query = search.value.trim().toLocaleLowerCase();
        updateVisibility();
      });
      clearButton = button('sc-clear', '×', () => {
        search.value = '';
        query = '';
        updateVisibility();
        search.focus();
      });
      clearButton.title = labels.clearSearch;
      clearButton.setAttribute('aria-label', labels.clearSearch);
      searchWrap.append(search, clearButton);
      primary.append(searchWrap);
      const switcher = element('div', 'sc-view-switch');
      switcher.setAttribute('role', 'group');
      switcher.setAttribute('aria-label', labels.views);
      views.forEach(mode => {
        const viewButton = button('sc-btn sc-view-' + mode, labels[mode], () => {
          if (view === mode) return;
          view = mode;
          savePreferences();
          applyLayout();
          updateVisibility();
        });
        viewButtons[mode] = viewButton;
        switcher.append(viewButton);
      });
      primary.append(switcher);
      const nativeButton = element('button', 'sc-mode-btn sc-mode-native', labels.nativeView);
      nativeButton.type = 'button';
      nativeButton.addEventListener('click', () => setMode('native'));
      primary.append(nativeButton);
      bar.append(primary);
      const controls = element('div', 'sc-controls');
      const fields = element('div', 'sc-fields');
      const actionbar = element('div', 'sc-actionbar');
      const segment = element('div', 'sc-segment');
      const sectorLabel = element('label', 'sc-control');
      sectorLabel.append(element('span', 'sc-control-label', labels.sector));
      sectorSelect = element('select', 'sc-select sc-sector-select');
      const all = element('option', '', labels.allSectors);
      all.value = 'allSectors';
      sectorSelect.append(all);
      top.slice().sort((a, b) => collator.compare(a.name, b.name)).forEach(record => {
        const option = element('option', '', record.name);
        option.value = 'sector:' + record.key;
        sectorSelect.append(option);
      });
      sectorSelect.addEventListener('change', () => { sector = sectorSelect.value; updateVisibility(); });
      sectorLabel.append(sectorSelect);
      fields.append(sectorLabel);
      const filterControl = control('filter', filters, filter, value => {
        filter = value;
        updateVisibility();
      }, option => (option === 'all' ? records.length : records.filter(record => matchesChoice(record, option)).length));
      filterSelect = filterControl.select;
      const sortControl = control('sort', sortModes, sort, value => {
        sort = value;
        savePreferences();
        applyLayout();
        updateVisibility();
      });
      sortSelect = sortControl.select;
      fields.append(filterControl.label, sortControl.label);
      expandButton = button('sc-btn sc-btn-expand', labels.expandAll, () => toggleAll(true));
      collapseButton = button('sc-btn sc-btn-collapse', labels.collapseAll, () => toggleAll(false));
      segment.append(expandButton, collapseButton);
      actionbar.append(segment);
      const checkboxLabel = element('label', 'sc-descriptions sc-chip sc-chip-desc');
      descriptionToggle = element('input');
      descriptionToggle.type = 'checkbox';
      descriptionToggle.checked = showDescriptions;
      descriptionToggle.addEventListener('change', () => {
        showDescriptions = descriptionToggle.checked;
        savePreferences();
        updateVisibility();
      });
      checkboxLabel.append(descriptionToggle, element('span', '', labels.descriptions));
      actionbar.append(checkboxLabel);
      const detailsLabel = element('label', 'sc-descriptions sc-chip sc-details-label');
      detailsToggle = element('input', 'sc-details-toggle');
      detailsToggle.type = 'checkbox';
      detailsToggle.checked = showDetails;
      detailsToggle.addEventListener('change', () => {
        showDetails = detailsToggle.checked;
        savePreferences();
        updateVisibility();
      });
      detailsLabel.append(detailsToggle, element('span', '', labels.showDetails));
      actionbar.append(detailsLabel);
      if (document.fullscreenEnabled && root.requestFullscreen) {
        const fullscreen = button('sc-btn sc-fullscreen', labels.fullscreen, async () => {
          try {
            if (document.fullscreenElement === root) await document.exitFullscreen();
            else await root.requestFullscreen();
          } catch (_) { /* Fullscreen may be disabled by browser policy. */ }
        });
        fullscreen.setAttribute('aria-pressed', 'false');
        root.addEventListener('fullscreenchange', () => {
          const enabled = document.fullscreenElement === root;
          fullscreen.setAttribute('aria-pressed', String(enabled));
          fullscreen.textContent = enabled ? labels.exitFullscreen : labels.fullscreen;
          scheduleCards();
        });
        actionbar.append(fullscreen);
      }
      actionbar.append(button('sc-btn sc-reset', labels.reset, () => {
        filter = 'all';
        sector = 'allSectors';
        sectorSelect.value = sector;
        query = '';
        search.value = '';
        filterSelect.value = filter;
        sort = 'mostSubprojects';
        sortSelect.value = sort;
        view = defaultView;
        showDescriptions = true;
        descriptionToggle.checked = true;
        showDetails = false;
        detailsToggle.checked = false;
        records.forEach(record => {
          delete state[record.key];
          record.expanded = defaultOpen(record);
        });
        writeStorage(stateKey, state);
        savePreferences();
        applyLayout();
        updateVisibility();
      }));
      controls.append(fields, actionbar);
      bar.append(controls);
      return bar;
    }

    function createTableHead() {
      const heading = element('div', 'sc-table-head');
      ['project', 'sector', 'status', 'progress', 'issues', 'updated', 'actions'].forEach(key => {
        const column = element('span', 'sc-table-col-' + key, key === 'actions' ? (labels.actions || '') : labels[key]);
        column.setAttribute('role', 'columnheader');
        heading.append(column);
      });
      heading.setAttribute('role', 'row');
      return heading;
    }

    function createTreeHead() {
      const heading = element('div', 'sc-tree-head');
      heading.setAttribute('aria-hidden', 'true');
      ['project', 'status', 'progress', 'issues', 'actions'].forEach(key => {
        const column = element('span', 'sc-tree-col-' + key, labels[key]);
        if (!hasMetrics && (key === 'progress' || key === 'issues')) column.hidden = true;
        heading.append(column);
      });
      return heading;
    }

    function chartToolsNode() {
      const tools = element('div', 'sc-chart-tools');
      const zoomOut = button('sc-btn sc-zoom-out', '−', () => setZoom(chartZoom - 0.15));
      const zoomIn = button('sc-btn sc-zoom-in', '+', () => setZoom(chartZoom + 0.15));
      [[zoomOut, labels.zoomOut], [zoomIn, labels.zoomIn]].forEach(([node, title]) => {
        node.title = title; node.setAttribute('aria-label', title);
      });
      zoomValue = element('span', 'sc-chart-zoom-value', '100%');
      zoomValue.setAttribute('aria-live', 'polite');
      const fit = button('sc-btn sc-chart-fit', labels.fit, () => {
        setZoom(1);
        requestAnimationFrame(() => {
          if (view !== 'org') return;
          const width = Math.max(chartCanvas.scrollWidth, chartCanvas.getBoundingClientRect().width);
          if (width > 0) setZoom(Math.min(1, chartViewport.clientWidth / width));
        });
      });
      tools.append(zoomOut, zoomValue, zoomIn, fit);
      return tools;
    }

    function setZoom(value) {
      chartZoom = Math.max(0.25, Math.min(1.75, value));
      chartCanvas.style.setProperty('--sc-chart-zoom', String(chartZoom));
      zoomValue.textContent = formatNumber.format(Math.round(chartZoom * 100)) + '%';
    }

    function originalAttribute(node, name, value) {
      if (value === null) node.removeAttribute(name);
      else node.setAttribute(name, value);
    }

    function clearCardPlacement() {
      ['grid-template-columns', 'grid-auto-flow', 'grid-auto-columns', 'inline-size', 'width'].forEach(property => list.style.removeProperty(property));
      top.forEach(record => {
        ['grid-column', 'grid-row', 'width', 'inline-size', 'min-width', 'max-width', 'max-inline-size', 'float',
          'margin', 'justify-self', 'align-self', 'position', 'left', 'right', 'top'].forEach(property => record.li.style.removeProperty(property));
        record.li.removeAttribute('data-sc-wide');
      });
    }

    function arrangeCards() {
      if (view !== 'cards' || !root.isConnected) return;
      const width = chartViewport.getBoundingClientRect().width || display.getBoundingClientRect().width || root.getBoundingClientRect().width;
      if (!width) return;
      gridColumns = Math.max(1, Math.floor((width + 16) / (305 + 16)));
      root.dataset.scCols = String(gridColumns);
      const important = (node, props) => Object.entries(props).forEach(([property, value]) => node.style.setProperty(property, value, 'important'));
      important(list, { 'grid-template-columns': `repeat(${gridColumns}, minmax(0, 1fr))`, 'grid-auto-flow': 'row dense',
        'grid-auto-columns': 'auto', 'inline-size': '100%', width: '100%' });
      top.forEach(record => {
        const open = record.children.length && !record.nestedList.hidden;
        const column = open && record.size === 'large' ? '1 / -1' : open && record.size === 'medium' && gridColumns > 1 ? 'span 2' : 'auto';
        important(record.li, { 'grid-column': column, 'grid-row': 'auto', width: 'auto', 'inline-size': 'auto',
          'min-width': '0', 'max-width': 'none', 'max-inline-size': 'none', float: 'none',
          margin: '0', 'justify-self': 'stretch', 'align-self': 'stretch', position: 'relative', left: 'auto', right: 'auto', top: 'auto' });
        record.li.toggleAttribute('data-sc-wide', record.li.getBoundingClientRect().width >= 600);
      });
    }

    function scheduleCards() {
      if (frame !== null) cancelAnimationFrame(frame);
      if (view === 'cards') frame = requestAnimationFrame(() => { frame = null; arrangeCards(); });
      else frame = null;
    }

    function applyLayout() {
      clearCardPlacement();
      records.forEach(record => {
        if (record.nestedList) record.nestedList.remove();
      });
      if (hierarchical()) {
        const appendBranch = (siblings, target) => sortRecords(siblings).forEach(record => {
          target.append(record.li);
          if (record.nestedList) {
            record.li.append(record.nestedList);
            appendBranch(record.children, record.nestedList);
          }
        });
        appendBranch(top, list);
      } else {
        // Table: one row per project, ordered sector by sector (depth first) and numbered 1, 1.1, 1.1.1 ...
        const appendRows = (siblings, prefix) => sortRecords(siblings).forEach((record, position) => {
          const number = prefix ? prefix + '.' + (position + 1) : String(position + 1);
          record.seqNode.textContent = number;
          list.append(record.li);
          appendRows(record.children, number);
        });
        appendRows(top, '');
      }
      root.dataset.view = view;
      list.dataset.view = view;
      const inTable = view === 'table';
      tableHead.hidden = !inTable;
      treeHead.hidden = view !== 'tree';
      chartTools.hidden = view !== 'org';
      chartRoot.hidden = view !== 'org';
      if (view === 'org') {
        chartViewport.tabIndex = 0;
        chartViewport.setAttribute('role', 'region');
        chartViewport.setAttribute('aria-label', labels.org);
        setZoom(chartZoom);
      } else {
        chartViewport.removeAttribute('tabindex');
        chartViewport.removeAttribute('role');
        chartViewport.removeAttribute('aria-label');
      }
      if (inTable) display.setAttribute('role', 'table');
      else display.removeAttribute('role');
      if (inTable) {
        list.setAttribute('role', 'rowgroup');
      } else {
        list.removeAttribute('role');
      }
      records.forEach(record => {
        if (inTable) {
          record.li.setAttribute('role', 'presentation');
          record.head.setAttribute('role', 'row');
          record.tableCells.forEach(cell => cell.setAttribute('role', 'cell'));
        } else {
          record.li.removeAttribute('role');
          record.head.removeAttribute('role');
          record.tableCells.forEach(cell => cell.removeAttribute('role'));
        }
      });
      views.forEach(mode => viewButtons[mode].setAttribute('aria-pressed', String(mode === view)));
      if (inTable) {
        tableHead.children[3].hidden = !hasMetrics;
        tableHead.children[4].hidden = !hasMetrics;
      }
    }

    function matchesFilter(record) {
      if (sector !== 'allSectors' && sector !== 'sector:' + record.sector.key) return false;
      if (query && !query.split(/\s+/).every(word => record.searchText.includes(word))) return false;
      return matchesChoice(record, filter);
    }

    function matchesChoice(record, choice) {
      switch (choice) {
        case 'all': return true;
        case 'myProjects': return record.member;
        case 'bookmarked': return record.bookmarked;
        case 'overdueFilter': return record.overdue !== null && record.overdue > 0;
        case 'favorites': return favorites[record.key] === true;
        default: return record.status === choice;
      }
    }

    function statsFor(record, include) {
      const stats = { projects: include ? 1 : 0, total: 0, open: 0, closed: 0, overdue: 0, nearDue: 0, progressSum: 0, known: 0 };
      if (include && record.total !== null) {
        stats.known = 1;
        stats.total = record.total;
        stats.open = record.open || 0;
        stats.closed = record.closed === null ? stats.total - stats.open : record.closed;
        stats.overdue = record.overdue || 0;
        stats.nearDue = record.nearDue || 0;
        stats.progressSum = record.progressSum !== null ? record.progressSum : (record.progress || 0) * record.total;
      }
      return stats;
    }

    function addStats(target, source) {
      Object.keys(target).forEach(key => { target[key] += source[key]; });
      return target;
    }

    function renderMetrics(record, value, projects) {
      const percent = value.known && value.total > 0 ? Math.max(0, Math.min(100, Math.round(value.progressSum / value.total))) : null;
      record.progressValue.textContent = percent === null ? '–' : formatNumber.format(percent) + '%';
      record.progressTrack.hidden = percent === null;
      if (percent !== null) {
        record.progressTrack.setAttribute('aria-valuenow', String(percent));
        record.progressFill.style.width = percent + '%';
      }
      record.progressCell.title = value.known ? labels.totalIssues + ': ' + formatNumber.format(value.total) : labels.noMetrics;
      record.openMetric.firstElementChild.textContent = value.known ? formatNumber.format(value.open) : '–';
      record.closedMetric.firstElementChild.textContent = value.known ? formatNumber.format(value.closed) : '–';
      record.overdueMetric.firstElementChild.textContent = value.known ? formatNumber.format(value.overdue) : '–';
      record.nearDueMetric.firstElementChild.textContent = value.known ? formatNumber.format(value.nearDue) : '–';
      record.overdueMetric.classList.toggle('sc-has-overdue', value.overdue > 0);
      record.nearDueMetric.classList.toggle('sc-has-near-due', value.nearDue > 0);
      if (record.rollup) {
        record.rollup.hidden = !hierarchical() || !showDetails;
        record.rollupCount.textContent = replaceTemplate(labels.projectsCount, { count: formatNumber.format(projects) });
        record.rollupProgress.textContent = value.known ? labels.totalIssues + ': ' + formatNumber.format(value.total) : '';
      }
    }

    function updateMetrics(matchSet) {
      for (let index = records.length - 1; index >= 0; index--) {
        const record = records[index];
        const direct = statsFor(record, matchSet.has(record));
        const subtree = Object.assign({}, direct);
        record.children.forEach(childRecord => addStats(subtree, childRecord.subtreeStats));
        record.subtreeStats = subtree;
        renderMetrics(record, hierarchical() ? subtree : direct, subtree.projects);
      }
    }

    function summarize(matches) {
      const main = matches.filter(record => !record.parent).length;
      const sum = key => {
        const available = matches.filter(record => record[key] !== null);
        return available.length || !matches.length ? available.reduce((total, record) => total + record[key], 0) : null;
      };
      const values = {
        totalProjects: matches.length, mainProjects: main, subprojects: matches.length - main,
        openIssues: sum('open'), overdueIssues: sum('overdue'),
        progress: null
      };
      const portfolio = matches.reduce((total, record) => addStats(total, statsFor(record, true)), statsFor({}, false));
      if (portfolio.total > 0) values.progress = Math.max(0, Math.min(100, Math.round(portfolio.progressSum / portfolio.total)));
      Object.entries(kpiValues).forEach(([key, value]) => {
        value.textContent = values[key] === null ? '–' : formatNumber.format(values[key]) + (key === 'progress' ? '%' : '');
      });
      results.textContent = replaceTemplate(labels.showing, {
        shown: formatNumber.format(matches.length), total: formatNumber.format(records.length)
      });
      empty.hidden = matches.length > 0;
    }

    function updateVisibility() {
      const activeFilter = isFiltering();
      const tree = hierarchical();
      const matches = records.filter(matchesFilter);
      const matchSet = new Set(matches);
      const shown = new Set(matches);
      const visibleBranches = new Set();
      if (tree) {
        matches.forEach(record => {
          for (let parent = record.parent; parent; parent = parent.parent) {
            shown.add(parent);
            visibleBranches.add(parent);
          }
        });
      }
      records.forEach(record => {
        record.li.hidden = !shown.has(record);
        record.li.classList.toggle('sc-context', tree && shown.has(record) && !matchSet.has(record));
        if (!record.nestedList) return;
        const open = tree && (activeFilter ? visibleBranches.has(record) : record.expanded);
        record.nestedList.hidden = !open;
        record.li.classList.toggle('sc-collapsed', !open);
        if (record.toggle) {
          record.toggle.hidden = !tree;
          record.toggle.disabled = activeFilter;
          record.toggle.setAttribute('aria-expanded', String(open));
          const label = (open ? labels.collapse : labels.expand) + ': ' + record.name;
          record.toggle.setAttribute('aria-label', label);
          record.toggle.title = label;
        }
      });
      expandButton.hidden = !tree;
      collapseButton.hidden = !tree;
      expandButton.disabled = activeFilter || !records.some(record => record.children.length && !record.expanded);
      collapseButton.disabled = activeFilter || !records.some(record => record.children.length && record.expanded);
      root.classList.toggle('sc-hide-descriptions', !showDescriptions);
      root.classList.toggle('sc-hide-details', !showDetails);
      [tableHead, treeHead].forEach(heading => {
        const prefix = heading === tableHead ? '.sc-table-col-' : '.sc-tree-col-';
        ['status', 'progress', 'issues', 'actions'].forEach(key => {
          heading.querySelector(prefix + key).hidden = !showDetails || (!hasMetrics && (key === 'progress' || key === 'issues'));
        });
      });
      records.forEach(record => {
        record.statusCell.hidden = !showDetails;
        record.progressCell.hidden = !showDetails || !hasMetrics;
        record.metricsCell.hidden = !showDetails || !hasMetrics;
        record.actionsCell.hidden = !showDetails;
      });
      clearButton.hidden = !search.value;
      updateMetrics(matchSet);
      summarize(matches);
      chartRoot.textContent = labels.portfolio + ' · ' + formatNumber.format(matches.length);
      scheduleCards();
    }

    function restore() {
      root.className = originalRootClass;
      delete root.dataset.view;
      delete root.dataset.scCols;
      list.className = originalListClass;
      delete list.dataset.view;
      originalAttribute(list, 'role', originalListRole);
      originalAttribute(list, 'style', originalListStyle);
      records.forEach(record => {
        record.li.className = record.original.liClass;
        record.li.hidden = record.original.liHidden;
        originalAttribute(record.li, 'role', record.original.liRole);
        originalAttribute(record.li, 'style', record.original.liStyle);
        ['scSize', 'scCount', 'scWeight', 'scWide'].forEach(key => delete record.li.dataset[key]);
        record.head.className = record.original.headClass;
        originalAttribute(record.head, 'role', record.original.headRole);
        record.head.replaceChildren(...record.original.headChildren);
        if (record.description) record.description.className = record.original.descriptionClass;
        if (record.nestedList) {
          record.nestedList.className = record.original.nestedClass;
          record.nestedList.id = record.original.nestedId;
          record.nestedList.hidden = record.original.nestedHidden;
          record.li.append(record.nestedList);
        }
      });
      function restoreBranch(siblings, target) {
        siblings.forEach(record => {
          target.append(record.li);
          if (record.nestedList) restoreBranch(record.children, record.nestedList);
        });
      }
      restoreBranch(top, list);
      root.replaceChildren(...originalRootChildren);
    }

    try {
      sectorColors();
      records.forEach(augment);
      dashboard = createDashboard();
      toolbar = createToolbar();
      results = element('div', 'sc-result-count');
      results.setAttribute('role', 'status');
      const resultsWrap = element('div', 'sc-results');
      resultsWrap.append(results);
      empty = element('p', 'sc-empty', labels.empty);
      display = element('div', 'sc-display');
      tableHead = createTableHead();
      treeHead = createTreeHead();
      chartTools = chartToolsNode();
      chartViewport = element('div', 'sc-chart-viewport');
      chartCanvas = element('div', 'sc-chart-canvas');
      chartRoot = element('div', 'sc-chart-root');
      list.classList.add('sc-content');
      chartCanvas.append(chartRoot, list);
      chartViewport.append(chartCanvas);
      display.append(tableHead, treeHead, chartTools, chartViewport);
      root.append(dashboard, toolbar, resultsWrap, display, empty);
      root.classList.add('sc-enhanced');
      // Themes that draw link icons as CSS background images (Redmine 5) need room for them.
      root.querySelectorAll('a.project.icon').forEach(link => {
        try { if (window.getComputedStyle(link).backgroundImage !== 'none') link.classList.add('sc-bg-icon'); } catch (_) { /* ignore */ }
      });
      root.classList.toggle('sc-no-metrics', !hasMetrics);
      applyLayout();
      updateVisibility();
      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(() => scheduleCards());
        resizeObserver.observe(chartViewport);
      }
      window.addEventListener('resize', scheduleCards);
    } catch (error) {
      if (resizeObserver) resizeObserver.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      restore();
      if (window.console) console.warn('Redmine project workspace could not initialize.', error);
    }
  }

  function setMode(mode) {
    try {
      document.cookie = (cfg.modeCookie || 'sc_mode') + '=' + mode + '; path=/; max-age=31536000; SameSite=Lax';
    } catch (_) { /* Cookies can be blocked. */ }
    window.location.reload();
  }

  // Standard (native) mode: leave Redmine's own list untouched and only offer the switch.
  function offerAdvanced(root) {
    if (root.previousElementSibling && root.previousElementSibling.classList.contains('sc-mode-bar')) return;
    const bar = element('div', 'sc-mode-bar');
    const open = element('button', 'sc-mode-btn sc-mode-advanced', labels.advancedView);
    open.type = 'button';
    open.addEventListener('click', () => setMode('advanced'));
    bar.append(open);
    root.before(bar);
  }

  function released() { document.documentElement.classList.remove('sc-booting'); }

  function init() {
    const root = document.getElementById('projects-index');
    if (!root || root.classList.contains('sc-enhanced')) { released(); return; }
    if (cfg.mode === 'native') { offerAdvanced(root); released(); return; }
    const list = child(root, 'UL', 'projects');
    if (!list || !list.children.length) { released(); return; }
    try { start(root, list, capture(list)); } catch (error) {
      if (window.console) console.warn('Redmine project workspace skipped an unsupported board.', error);
    } finally { released(); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('turbo:load', init);
})();
