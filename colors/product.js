const params = new URLSearchParams(location.search);
const byId = id => document.getElementById(id);
const status = byId('product-status');
const stores = [...document.querySelectorAll('[data-shop]')].map(link => ({
  link,
  storefront: link.href,
}));

function addCrumb(label, href) {
  const nav = byId('product-breadcrumb');
  const separator = document.createElement('span');
  separator.textContent = '/';
  separator.setAttribute('aria-hidden', 'true');
  const item = document.createElement(href ? 'a' : 'span');
  item.textContent = label;
  if (href) item.href = href;
  else item.setAttribute('aria-current', 'page');
  nav.append(separator, item);
}

function showVariant(variant, shade) {
  byId('product-sku').textContent = variant.sku;
  byId('product-weight').textContent = variant.size;
  byId('product-ean').textContent = variant.ean;
  byId('product-ean-line').hidden = !variant.ean;

  const packagingOnly = !variant.image || variant.imagePackagingOnly;
  const filename = variant.image || (variant.size === '0,9 кг' ? 'neo-base-enamel.webp' : 'neo-base-canister.webp');
  const image = byId('product-image');
  image.classList.toggle('product-slide', Boolean(variant.image));
  image.src = '../assets/' + filename;
  image.alt = (packagingOnly ? 'Упаковка базовой эмали «Неоэнамель»' : shade.name) + ', ' + variant.size;
  const fullImage = byId('product-full-image');
  fullImage.hidden = !variant.fullImage;
  if (variant.fullImage) fullImage.href = '../assets/' + variant.fullImage;
  else fullImage.removeAttribute('href');
  byId('product-image-link').href = variant.fullImage ? fullImage.href : image.src;
  byId('product-image-caption').hidden = !packagingOnly;

  for (const { link, storefront } of stores) {
    const product = variant.shops[link.dataset.shop];
    link.href = product || storefront;
    link.querySelector('span').textContent = product ? 'Открыть товар' : 'Открыть витрину';
  }
}

function showProduct(make, shade) {
  const code = shade.name.match(/\(([A-Z0-9]+)\)/i);
  const name = code ? shade.name.replace(' ' + code[0], '') : shade.name;
  const groups = [...new Set(make.shades.map(item => item.group))];
  const anchor = make.id === 'lada' ? '#palette-group-' + (groups.indexOf(shade.group) + 1) : '';
  const palette = './?make=' + encodeURIComponent(make.id) + anchor;
  addCrumb(make.name, palette);
  byId('product-palette-link').href = palette;
  addCrumb(shade.name);

  byId('product-title').textContent = name;
  byId('product-make').textContent = make.name;
  byId('product-code-line').hidden = !code;
  if (code) byId('product-code').textContent = code[1];
  document.title = shade.name + ' — базовая эмаль «Неоэнамель»';

  const selected = shade.variants.find(item => item.sku === params.get('variant')) || shade.variants[0];
  for (const variant of shade.variants) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    const text = document.createElement('span');
    input.type = 'radio';
    input.name = 'size';
    input.checked = variant === selected;
    text.textContent = variant.size;
    label.append(input, text);
    byId('product-sizes').append(label);
    input.addEventListener('change', () => {
      showVariant(variant, shade);
      const url = new URL(location.href);
      url.searchParams.set('variant', variant.sku);
      history.replaceState(null, '', url);
    });
  }
  showVariant(selected, shade);
  status.hidden = true;
  byId('shade-product-content').hidden = false;
}

async function loadProduct() {
  try {
    const response = await fetch('assortment.json?v=full-image');
    if (!response.ok) throw new Error('Catalog unavailable');
    const catalog = await response.json();
    const make = catalog.find(item => item.id === params.get('make'));
    const shade = make?.shades.find(item => item.variants.some(variant => variant.sku === params.get('shade')));
    if (shade) showProduct(make, shade);
    else status.textContent = 'Оттенок не найден. Выберите марку и оттенок в каталоге.';
  } catch {
    status.textContent = 'Карточка не загрузилась. Попробуйте обновить страницу.';
  }
}
loadProduct();
