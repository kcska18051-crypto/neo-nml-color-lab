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

function showShades(make) {
  title.textContent = make.name;
  const description = document.querySelector('#catalog-description');
  description.textContent = 'Палитра базовых автоэмалей «Неоэнамель». Оттенков в каталоге: ' + make.shades.length + '.';
  description.hidden = false;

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

  if (make.id === 'lada') {
    const jumps = element('nav', '', 'palette-jumps');
    jumps.setAttribute('aria-label', 'Цветовые группы LADA');
    for (const [index, group] of [...groups.keys()].entries()) {
      const link = element('a', group);
      link.href = '#palette-group-' + (index + 1);
      jumps.append(link);
    }
    const markGroup = () => {
      for (const link of jumps.querySelectorAll('a')) {
        if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    window.addEventListener('hashchange', markGroup);
    markGroup();
    content.append(jumps);
  }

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
      const photo = element('img', '', shade.image ? 'palette-image' : 'palette-image palette-image--pack');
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
      row.append(photo, copy);
      list.append(row);
    }
    section.append(list);
    content.append(section);
  }
}

async function loadCatalog() {
  makes.hidden = true;
  shades.hidden = false;
  try {
    const response = await fetch('assortment.json');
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
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  } catch {
    status.textContent = 'Ассортимент не загрузился. Обновите страницу.';
  }
}

if (makeId) loadCatalog();
