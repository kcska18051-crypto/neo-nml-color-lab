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
    const badge = document.querySelector('.palette-brand-badge');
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

  for (const [group, shades] of groups) {
    const section = element('section', '', 'shade-group');
    if (group) section.append(element('h3', group));
    const list = element('ul', '', 'shade-list palette-grid');
    for (const shade of shades) {
      const row = element('li');
      row.append(element('strong', shade.name), element('small', shade.sizes.join(' · ')));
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
  } catch {
    status.textContent = 'Ассортимент не загрузился. Обновите страницу.';
  }
}

if (makeId) loadCatalog();
