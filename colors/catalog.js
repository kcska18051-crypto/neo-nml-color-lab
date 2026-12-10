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

  function update() {
    frame = undefined;
    const headerHeight = header.getBoundingClientRect().height;
    const navHeight = nav.getBoundingClientRect().height;
    shades.style.setProperty('--palette-sticky-top', headerHeight + 'px');
    shades.style.setProperty('--palette-jumps-height', navHeight + 'px');

    const line = Math.max(headerHeight + navHeight, nav.getBoundingClientRect().bottom) + 18;
    const current = entries.findLast(({ section }) => section.getBoundingClientRect().top <= line) || entries[0];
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

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  const observer = new ResizeObserver(schedule);
  observer.observe(header);
  observer.observe(nav);
  update();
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
  count.textContent = 'Оттенков в каталоге: ' + make.shades.length + '.';
  count.hidden = false;

  const brandCard = makes.querySelector(`.marque[href="?make=${CSS.escape(make.id)}"]`);
  if (brandCard) {
    const badge = document.querySelector('.palette-brand-emblem');
    badge.append(brandCard.querySelector('.marque-foil').cloneNode(true));
    badge.hidden = false;
  }

  content.append(element('h2', 'Оттенки эмали', 'palette-heading'));
  document.title = make.name + ' — оттенки «Неоэнамель»';

  const groups = new Map();
  for (const shade of make.shades) {
    const group = make.id === 'lada' ? shade.group : '';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(shade);
  }

  const jumps = make.id === 'lada' ? createPaletteJumps([...groups.keys()]) : null;
  if (jumps) content.append(jumps);

  for (const [index, [group, shades]] of [...groups.entries()].entries()) {
    const section = element('section', '', 'shade-group');
    if (group) {
      section.id = 'palette-group-' + (index + 1);
      section.append(element('h3', group));
    }
    const list = element('ul', '', 'shade-list palette-grid');
    for (const shade of shades) {
      const row = element('li');
      const pack = shade.sizes.includes('0,9 кг') ? 'neo-base-enamel.webp' : 'neo-base-canister.webp';
      const photo = element('img', '', shade.image ? 'palette-image product-slide' : 'palette-image palette-image--pack');
      photo.src = '../assets/' + (shade.image || pack);
      photo.alt = !shade.image || shade.imagePackagingOnly ? 'Упаковка базовой эмали «Неоэнамель»' : '';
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
    }
    section.append(list);
    content.append(section);
  }
  if (jumps) bindPaletteScroll(jumps);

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
