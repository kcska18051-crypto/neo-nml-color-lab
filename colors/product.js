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

  const surfaceTrial = params.get('make') === 'volkswagen' && shade.variants.some(item => item.sku === 'BCNEO1033');
  const packagingOnly = !surfaceTrial && (!variant.image || variant.imagePackagingOnly);
  const filename = surfaceTrial ? 'palette/lc9x-surface-trial.png' : variant.image || (variant.size === '0,9 кг' ? 'neo-base-enamel.webp' : 'neo-base-canister.webp');
  const image = byId('product-image');
  image.classList.toggle('product-slide', !surfaceTrial && Boolean(variant.image));
  image.classList.toggle('product-surface-trial', surfaceTrial);
  image.src = '../assets/' + filename;
  image.alt = (packagingOnly ? 'Упаковка базовой эмали NeoEnamele' : shade.name) + ', ' + variant.size;
  byId('product-image-link').dataset.fullImage = !surfaceTrial && variant.fullImage ? '../assets/' + variant.fullImage : image.src;
  byId('product-image-caption').hidden = !packagingOnly;

  const direct = byId('product-direct-stores');
  const fallback = byId('product-fallback-stores');
  let directCount = 0;
  for (const { link, storefront } of stores) {
    const product = variant.shops[link.dataset.shop];
    link.href = product || storefront;
    link.querySelector('span').textContent = product ? 'Открыть товар' : 'Открыть витрину';
    if (product) {
      direct.append(link);
      directCount += 1;
    } else {
      fallback.append(link);
    }
  }

  direct.hidden = directCount === 0;
  byId('product-buy-title').textContent = 'Купить эмаль ' + variant.size;
  byId('product-no-direct').hidden = directCount > 0;
  byId('product-store-fallback').hidden = directCount === stores.length;
  byId('product-store-note').textContent = directCount
    ? 'На этих площадках нет прямой ссылки для выбранной фасовки. Можно открыть витрины NeoEnamele.'
    : 'Можно открыть витрины NeoEnamele.';

}

function bindProductImageViewer() {
  const viewer = byId('product-image-viewer');
  const opener = byId('product-image-link');
  const preview = byId('product-image');
  const image = byId('product-viewer-image');
  const stage = viewer.querySelector('.product-viewer-stage');
  const zoom = byId('product-viewer-zoom');

  function setZoom(enabled) {
    stage.classList.toggle('is-zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }

  opener.addEventListener('click', () => {
    image.src = opener.dataset.fullImage;
    image.alt = preview.alt;
    byId('product-viewer-title').textContent = byId('product-title').textContent + ', ' + byId('product-weight').textContent;
    setZoom(false);
    viewer.showModal();
    document.body.classList.add('product-viewer-open');
  });
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));
  image.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));
  byId('product-viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('product-viewer-open');
    opener.focus({ preventScroll: true });
  });
}

function bindProductNavigation() {
  const main = document.querySelector('.shade-product');
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.shade-product-jumps');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => byId(link.hash.slice(1)));
  let active;
  let frame;

  function update() {
    frame = undefined;
    const top = header.getBoundingClientRect().height;
    const navBox = nav.getBoundingClientRect();
    main.style.setProperty('--product-nav-top', top + 'px');
    main.style.setProperty('--product-nav-height', navBox.height + 'px');

    const line = Math.max(top + navBox.height, navBox.bottom) + 44;
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
    const current = links[Math.max(index, 0)];
    if (active === current) return;
    active?.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
    active = current;
    const item = current.getBoundingClientRect();
    if (item.left < navBox.left || item.right > navBox.right) {
      nav.scrollLeft += item.left - navBox.left - (navBox.width - item.width) / 2;
    }
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  const observer = new ResizeObserver(schedule);
  observer.observe(header);
  observer.observe(nav);
  update();
  if (location.hash) byId(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}

function bindCompactProductHeading() {
  const narrowScreen = matchMedia('(max-width: 375px)');
  const title = byId('product-title');
  const label = title.previousElementSibling;
  const copy = title.parentElement;
  const heading = document.createElement('div');
  heading.className = 'shade-product-copy shade-product-compact-heading';

  function positionHeading() {
    if (narrowScreen.matches) {
      heading.append(label, title);
      copy.previousElementSibling.before(heading);
    } else {
      copy.prepend(label, title);
      heading.remove();
    }
  }

  narrowScreen.addEventListener('change', positionHeading);
  positionHeading();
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
  const heading = byId('product-title');
  const titleName = document.createElement('span');
  titleName.className = 'shade-product-title-name';
  titleName.textContent = name;
  heading.replaceChildren(titleName);
  if (code) {
    const titleCode = document.createElement('span');
    titleCode.className = 'shade-product-title-code';
    titleCode.textContent = code[1];
    heading.append(document.createTextNode(' '), titleCode);
  }
  byId('product-code-line').hidden = !code;
  if (code) byId('product-code').textContent = code[1];
  document.title = shade.name + ' — базовая эмаль NeoEnamele';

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
  bindCompactProductHeading();
  bindProductNavigation();
  bindProductImageViewer();
}

async function loadProduct() {
  try {
    const response = await fetch('assortment.json?v=full-image');
    if (!response.ok) throw new Error('Catalog unavailable');
    const catalog = await response.json();
    const make = catalog.find(item => item.id === params.get('make'));
    const sku = params.get('shade');
    const shade = make?.shades.find(item => item.variants.some(variant => variant.sku === sku));
    if (shade) showProduct(make, shade);
    else status.textContent = 'Цвет не найден. Выберите марку и цвет в каталоге.';
  } catch {
    status.textContent = 'Карточка не загрузилась. Попробуйте обновить страницу.';
  }
}
loadProduct();
