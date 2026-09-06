const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const failures = [];
  const output = path.join(root, 'reports/premium');
  fs.mkdirSync(output, { recursive: true });
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => failures.push(error.message));
    for (const file of ['index.html', 'laboratorio.html', 'arquitectonica.html', 'cirrus.html', 'cabinas.html', 'control.html']) {
      await page.goto(pathToFileURL(path.join(root, file)).href);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          scrollTo(0, y);
          await new Promise(resolve => setTimeout(resolve, 35));
        }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) failures.push('Overflow ' + file + ' ' + width);
      const broken = await page.locator('img').evaluateAll(imgs => imgs.filter(img => img.complete && !img.naturalWidth && img.getAttribute('src')).map(img => img.src));
      failures.push(...broken);
      if (await page.locator('body').innerText().then(text => /membres[ií]a|acceso exclusivo/i.test(text))) failures.push('Membership copy remains');
      if (width !== 768 && ['index.html', 'laboratorio.html', 'cirrus.html'].includes(file)) {
        await page.screenshot({ path: path.join(output, file + '-' + width + '.png'), fullPage: true });
        if (file === 'index.html') await page.screenshot({ path: path.join(output, 'hero-' + width + '.png') });
      }
      if (file === 'index.html') {
        await page.locator('.service-stories summary').nth(1).click();
        if (!await page.locator('.service-stories details').nth(1).getAttribute('open').then(v => v !== null)) failures.push('Service disclosure failed');
        await page.locator('.catalog-disclosure>summary').click();
        await page.locator('#solution-search').fill('acustica');
        if (!await page.locator('.solution:visible').count()) failures.push('Search failed');
        await page.locator('#solution-search').fill('zzzzzz');
        if (!await page.locator('.catalog-empty').isVisible()) failures.push('Empty state failed');
        await page.locator('[data-reset]').click();
        await page.locator('#solution-category').selectOption('producto');
        if (await page.locator('.solution:visible').count() !== 5) failures.push('Product filter failed');
        if (width <= 900) {
          await page.locator('.spectrum-menu-toggle').click();
          if (!await page.locator('#spectrum-navigation').isVisible()) failures.push('Menu failed');
          await page.keyboard.press('Escape');
          if (await page.locator('#spectrum-navigation').isVisible()) failures.push('Escape failed');
        }
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify({ failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
