const title = document.querySelector('#catalog-title');
const status = document.querySelector('#catalog-status');
const makes = document.querySelector('#catalog-makes');
const shades = document.querySelector('#catalog-shades');
const content = document.querySelector('#catalog-content');
const makeId = new URLSearchParams(location.search).get('make');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

const groupSwatches = new Map([
  ['Серые', '#778087'], ['Чёрные', '#24292d'], ['Красные', '#a72c39'],
  ['Зелёные', '#52703d'], ['Синие', '#345486'], ['Серебристые', '#bec7ce'],
  ['Голубые', '#74a6bc'], ['Коричневые', '#795447'], ['Белые', '#edf0f1'],
]);

function createPaletteJumps(groups) {
  const nav = element('nav', '', 'palette-jumps');
  nav.setAttribute('aria-label', 'Цветовые группы LADA');
  for (const [index, group] of groups.entries()) {
    const link = element('a', group);
    link.href = '#palette-group-' + (index + 1);
    const swatch = element('span', '', 'palette-group-swatch');
    swatch.style.setProperty('--group-swatch', groupSwatches.get(group) ?? '#778087');
    swatch.setAttribute('aria-hidden', 'true');
    link.prepend(swatch);
    nav.append(link);
  }
  return nav;
}

function bindPaletteScroll(nav) {
  const header = document.querySelector('.site-header');
  const entries = [...nav.querySelectorAll('a')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  let active;
  let frame;
  let anchor;
  let settleTimer;

  function update() {
    frame = undefined;
    const headerHeight = header.getBoundingClientRect().height;
    const navHeight = nav.getBoundingClientRect().height;
    shades.style.setProperty('--palette-sticky-top', headerHeight + 'px');
    shades.style.setProperty('--palette-jumps-height', navHeight + 'px');

    // The header can still be compacting after the browser calculates an anchor offset.
    const line = Math.max(headerHeight + navHeight, nav.getBoundingClientRect().bottom) + 48;
    const visible = entries.filter(({ section }) => !section.hidden);
    if (anchor?.section.hidden) anchor = undefined;
    if (!visible.length) {
      active?.link.removeAttribute('aria-current');
      active = undefined;
      return;
    }
    const last = visible.at(-1);
    const reachedEnd = last.section.getBoundingClientRect().bottom <= window.innerHeight;
    const current = anchor || (reachedEnd
      ? last
      : visible.findLast(({ section }) => section.getBoundingClientRect().top <= line) || visible[0]);
    if (current === active) return;

    active?.link.removeAttribute('aria-current');
    current.link.setAttribute('aria-current', 'location');
    active = current;

    const track = nav.getBoundingClientRect();
    const item = current.link.getBoundingClientRect();
    if (item.left < track.left || item.right > track.right) {
      nav.scrollLeft += item.left - track.left - (track.width - item.width) / 2;
    }
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  function settleAnchor() {
    clearTimeout(settleTimer);
    if (!anchor || anchor.section.hidden) return;
    settleTimer = setTimeout(() => {
      // Layout can shift as the header compacts and earlier cards finish loading.
      if (!anchor || anchor.section.hidden) return;
      const section = anchor.section;
      const offset = parseFloat(getComputedStyle(section).scrollMarginTop);
      if (Math.abs(section.getBoundingClientRect().top - offset) > 1) {
        section.scrollIntoView({ behavior: 'instant' });
      }
      schedule();
    }, 180);
  }

  function followAnchor() {
    anchor = entries.find(({ link, section }) => link.hash === location.hash && !section.hidden);
    schedule();
    settleAnchor();
  }

  function resumeScrollSpy() {
    anchor = undefined;
    clearTimeout(settleTimer);
    schedule();
  }

  window.addEventListener('scroll', () => {
    schedule();
    if (anchor) settleAnchor();
  }, { passive: true });
  window.addEventListener('hashchange', followAnchor);
  window.addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && !event.shiftKey) resumeScrollSpy();
  }, { passive: true });
  window.addEventListener('touchmove', event => {
    if (!nav.contains(event.target)) resumeScrollSpy();
  }, { passive: true });
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resumeScrollSpy();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash === location.hash) followAnchor();
  });
  const observer = new ResizeObserver(schedule);
  observer.observe(header);
  observer.observe(nav);
  followAnchor();
  update();
  return { refresh: resumeScrollSpy };
}

function createPaletteSearch() {
  const control = element('div', '', 'palette-search');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const circle = document.createElementNS(icon.namespaceURI, 'circle');
  circle.setAttribute('cx', '10.5');
  circle.setAttribute('cy', '10.5');
  circle.setAttribute('r', '6.5');
  const handle = document.createElementNS(icon.namespaceURI, 'path');
  handle.setAttribute('d', 'M15.5 15.5 21 21');
  icon.append(circle, handle);
  const input = element('input');
  input.type = 'search';
  input.id = 'palette-search';
  input.placeholder = 'Код или название цвета';
  input.setAttribute('aria-label', 'Код или название цвета');
  input.setAttribute('aria-controls', 'catalog-content');
  input.autocomplete = 'off';
  input.spellcheck = false;
  const clear = element('button', '×', 'palette-search-clear');
  clear.type = 'button';
  clear.setAttribute('aria-label', 'Очистить поиск');
  clear.hidden = true;
  control.append(icon, input, clear);
  return { control, input, clear };
}

function showShades(make) {
  title.textContent = make.name;
  const breadcrumb = document.querySelector('#catalog-brand-breadcrumb');
  const separator = element('span', '/');
  separator.setAttribute('aria-hidden', 'true');
  const current = element('span', make.name);
  current.setAttribute('aria-current', 'page');
  breadcrumb.append(separator, current);
  document.querySelector('#catalog-description').hidden = false;
  const count = document.querySelector('#catalog-count');
  count.textContent = 'Цветов в каталоге: ' + make.shades.length + '.';
  count.hidden = false;

  const brandCard = makes.querySelector(`.marque[href="?make=${CSS.escape(make.id)}"]`);
  if (brandCard) {
    const badge = document.querySelector('.palette-brand-emblem');
    badge.append(brandCard.querySelector('.marque-foil').cloneNode(true));
    badge.hidden = false;
  }

  const toolbar = element('div', '', 'palette-toolbar');
  toolbar.append(element('h2', 'Цвета эмали', 'palette-heading'));
  const search = make.shades.length > 10 ? createPaletteSearch() : null;
  if (search) toolbar.append(search.control);
  content.append(toolbar);
  const searchStatus = search ? element('p', '', 'palette-search-status') : null;
  if (searchStatus) {
    searchStatus.id = 'palette-search-status';
    searchStatus.setAttribute('role', 'status');
    searchStatus.setAttribute('aria-atomic', 'true');
    searchStatus.hidden = true;
    search.input.setAttribute('aria-describedby', searchStatus.id);
    content.append(searchStatus);
  }
  document.title = make.name + ' — цвета NeoEnamele';

  const groups = new Map();
  for (const shade of make.shades) {
    const group = make.id === 'lada' ? shade.group : '';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(shade);
  }

  const jumps = make.id === 'lada' ? createPaletteJumps([...groups.keys()]) : null;
  if (jumps) content.append(jumps);

  const searchableGroups = [];
  for (const [index, [group, shades]] of [...groups.entries()].entries()) {
    const section = element('section', '', 'shade-group');
    if (group) {
      section.id = 'palette-group-' + (index + 1);
      section.append(element('h3', group));
    }
    const list = element('ul', '', 'shade-list palette-grid');
    const cards = [];
    for (const shade of shades) {
      const row = element('li');
      const pack = shade.sizes.includes('0,9 кг') ? 'neo-base-enamel.webp' : 'neo-base-canister.webp';
      const surfaceTrial = make.id === 'volkswagen' && shade.variants.some(item => item.sku === 'BCNEO1033');
      const photo = element('img', '', shade.image ? 'palette-image product-slide' : 'palette-image palette-image--pack');
      photo.src = '../assets/' + (surfaceTrial ? 'palette/lc9x-surface-trial.png' : shade.image || pack);
      if (surfaceTrial) photo.className = 'palette-image palette-image--surface';
      photo.alt = !surfaceTrial && (!shade.image || shade.imagePackagingOnly) ? 'Упаковка базовой эмали NeoEnamele' : '';
      photo.width = 600;
      photo.height = 800;
      photo.loading = 'lazy';
      photo.decoding = 'async';
      const copy = element('div', '', 'palette-card-copy');
      const code = shade.name.match(/\(([A-Z0-9]+)\)/i);
      if (code) copy.append(element('span', code[1], 'palette-card-code'));
      const name = code ? shade.name.replace(' ' + code[0], '') : shade.name;
      copy.append(element('strong', name), element('small', shade.sizes.join(' · '), 'palette-card-sizes'));
      if (!shade.image || shade.imagePackagingOnly) copy.append(element('small', 'Фото упаковки'));
      const link = element('a', '', 'palette-product-link');
      link.href = 'product.html?' + new URLSearchParams({ make: make.id, shade: shade.variants[0].sku });
      link.append(photo, copy);
      row.append(link);
      list.append(row);
      cards.push({ row, name: shade.name });
    }
    section.append(list);
    content.append(section);
    searchableGroups.push({ section, cards, jump: jumps?.children[index] });
  }
  const scroll = jumps ? bindPaletteScroll(jumps) : null;
  if (search) {
    const normalize = text => text.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
    function filter() {
      const query = normalize(search.input.value);
      const terms = query.split(/\s+/).filter(Boolean);
      let total = 0;
      for (const { section, cards, jump } of searchableGroups) {
        let count = 0;
        for (const { row, name } of cards) {
          row.hidden = !terms.every(term => normalize(name).includes(term));
          if (!row.hidden) count++;
        }
        section.hidden = count === 0;
        if (jump) jump.hidden = section.hidden;
        total += count;
      }
      if (jumps) jumps.hidden = total === 0;
      search.clear.hidden = !search.input.value;
      searchStatus.hidden = !query;
      searchStatus.textContent = !query ? '' : total
        ? 'Найдено цветов: ' + total + '.'
        : 'Цвета не найдены. Попробуйте другой код или название.';
      // Filtering must not keep scrolling towards a group that is now hidden.
      if (location.hash && document.getElementById(location.hash.slice(1))?.hidden) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      scroll?.refresh();
    }
    search.input.addEventListener('input', filter);
    search.input.addEventListener('search', filter);
    search.clear.addEventListener('click', () => {
      search.input.value = '';
      filter();
      search.input.focus();
    });
    search.input.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      search.input.value = '';
      filter();
    });
  }

}

async function loadCatalog() {
  makes.hidden = true;
  shades.hidden = false;
  try {
    const response = await fetch('assortment.json?v=shade-variants');
    if (!response.ok) throw new Error('Catalog data unavailable');
    const catalog = await response.json();
    const make = catalog.find(entry => entry.id === makeId);
    if (!make) {
      shades.hidden = true;
      makes.hidden = false;
      return;
    }
    status.hidden = true;
    showShades(make);
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  } catch {
    status.textContent = 'Ассортимент не загрузился. Обновите страницу.';
  }
}

if (makeId) loadCatalog();
