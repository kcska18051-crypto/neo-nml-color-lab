const title = document.querySelector('#catalog-title');
const status = document.querySelector('#catalog-status');
const content = document.querySelector('#catalog-content');
const makeId = new URLSearchParams(location.search).get('make');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showMakes(catalog) {
  const list = element('ul', '', 'make-grid');
  for (const make of catalog) {
    const link = element('a', make.name);
    link.href = '?make=' + encodeURIComponent(make.id);
    const row = element('li');
    row.append(link);
    list.append(row);
  }
  content.append(list);
}

function showShades(make) {
  title.textContent = make.name;
  document.title = make.name + ' — оттенки «Неоэнамель»';
  document.querySelector('#catalog-back').hidden = false;

  const groups = new Map();
  for (const shade of make.shades) {
    const group = make.id === 'lada' ? shade.group : '';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(shade);
  }

  for (const [group, shades] of groups) {
    const section = element('section', '', 'shade-group');
    if (group) section.append(element('h2', group));
    const list = element('ul', '', 'shade-list');
    for (const shade of shades) {
      const row = element('li');
      row.append(element('span', shade.name), element('small', shade.sizes.join(' / ')));
      list.append(row);
    }
    section.append(list);
    content.append(section);
  }
}

async function loadCatalog() {
  try {
    const response = await fetch('assortment.json');
    if (!response.ok) throw new Error('Catalog data unavailable');
    const catalog = await response.json();
    const make = catalog.find(entry => entry.id === makeId);
    status.hidden = true;
    if (make) showShades(make);
    else showMakes(catalog);
  } catch {
    status.textContent = 'Ассортимент не загрузился. Обновите страницу.';
  }
}

loadCatalog();
