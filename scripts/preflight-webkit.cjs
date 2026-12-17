const assert = require('node:assert/strict');
const { webkit } = require('playwright-core');

const base = new URL(process.env.NEO_CHECK_URL || 'http://127.0.0.1:8371/');
const pages = [
  ['home', './'],
  ['reviews', 'reviews/'],
  ['LADA', 'colors/?make=lada'],
  ['shade', 'colors/product.html?make=bmw&shade=BCNEO1089'],
];

async function verifyRibbon(page, selector) {
  const ribbon = page.locator(selector);
  assert.ok(await ribbon.evaluate(node => node.scrollWidth > node.clientWidth), selector + ' should overflow internally');
  await ribbon.evaluate(node => { node.scrollLeft = node.scrollWidth; });
  assert.ok(await ribbon.evaluate(node => node.scrollLeft > 0), selector + ' must scroll');
}

async function verifyMobileFooter(page) {
  const footer = page.locator('#footer');
  const groups = await footer.locator('.site-footer-contacts > div').evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().toJSON()));
  assert.equal(groups.length, 4);
  for (const [i, group] of groups.entries()) {
    assert.equal(group.left, groups[0].left);
    if (i) assert.ok(group.top >= groups[i - 1].bottom, 'Footer contacts must stack vertically');
  }
  const mail = footer.locator('a[href^="mailto:"]');
  assert.equal(await mail.getAttribute('href'), 'mailto:fullprokraska@yandex.ru');
  const textBounds = locator => locator.evaluate(node => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return Array.from(range.getClientRects(), rect => rect.toJSON());
  });
  assert.equal((await textBounds(mail)).length, 1, 'Footer email must fit on one line');
  const logo = await footer.locator('.site-footer-brand img').boundingBox();
  const [tagline] = await textBounds(footer.locator('.site-footer-tagline'));
  assert.ok(tagline.top >= logo.y + logo.height && Math.abs(tagline.left - logo.x) < 1,
    'Footer slogan must align below the logo');
  const back = await footer.locator('a[href="#top"]').boundingBox();
  assert.ok(back.x >= logo.x + logo.width && back.y < logo.y + logo.height && back.y + back.height > logo.y,
    'Back to top must be beside the logo');
}

async function run() {
  const browser = await webkit.launch();
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width === 390 });
      await page.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
      for (const [name, path] of pages) {
        await page.goto(new URL(path, base).href, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const header = page.locator('.site-header');
        assert.equal(await header.evaluate(node => getComputedStyle(node).position), 'fixed', 'Shared styles must load');
        if (width === 390) {
          await verifyMobileFooter(page);
          const toggle = page.getByRole('button', { name: 'Меню', exact: true });
          await toggle.click();
          await page.locator('#site-navigation').waitFor({ state: 'visible' });
          assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
          await toggle.click();
        }
        if (name === 'home') {
          const chooseMake = page.getByRole('link', { name: 'Выбрать марку авто', exact: true });
          assert.equal(await chooseMake.getAttribute('href'), '#colors');
          const icon = chooseMake.locator('svg[aria-hidden=true]');
          assert.ok(await icon.isVisible());
          assert.equal(await icon.locator('path').count(), 1);
          const catalogue = page.getByRole('link', { name: 'Каталог цветов', exact: true });
          assert.ok(await catalogue.isVisible());
          assert.equal(await catalogue.getAttribute('href'), 'colors/');
        }
        if (name === 'reviews') {
          const ratings = page.getByRole('img', { name: '5 из 5', exact: true });
          assert.equal(await ratings.count(), 6);
          for (const rating of await ratings.all()) {
            assert.ok(await rating.isVisible());
            assert.equal(await rating.evaluate(node => node.localName), 'svg');
            assert.equal(await rating.locator('path').count(), 5);
          }
        }
        if (name === 'LADA') {
          await page.locator('.palette-jumps').waitFor();
          if (width === 390) await verifyRibbon(page, '.palette-jumps');
        }
        if (name === 'shade') {
          await page.locator('#shade-product-content').waitFor();
          if (width === 390) await verifyRibbon(page, '.shade-product-jumps');
        }
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.equal(scrollWidth, width, name + ' at ' + width + ' px must not scroll horizontally');
        console.log('WebKit', width + ' px:', name, 'OK');
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
