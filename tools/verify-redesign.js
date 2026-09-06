const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const failures = [];
  fs.mkdirSync(path.join(root, 'reports/redesign'), { recursive: true });
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => failures.push(error.message));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await page.locator('.solution').last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(root, `reports/redesign/home-${width}.png`), fullPage: true });
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) failures.push(`Overflow home ${width}`);
    const broken = await page.locator('img').evaluateAll(imgs => imgs.filter(img => img.complete && img.naturalWidth === 0).map(img => img.src));
    failures.push(...broken);
    await page.locator('#solution-search').fill('acustica');
    if (await page.locator('.solution:visible').count() === 0) failures.push('Accent-insensitive search failed');
    await page.locator('#solution-search').fill('zzzzzz');
    if (!await page.locator('.catalog-empty').isVisible()) failures.push('Empty state failed');
    await page.locator('[data-reset]').click();
    await page.locator('#solution-category').selectOption('producto');
    if (await page.locator('.solution:visible').count() !== 5) failures.push('Product filter failed');
    if (width < 900) {
      await page.locator('.spectrum-menu-toggle').click();
      if (!await page.locator('#spectrum-navigation').isVisible()) failures.push('Mobile menu failed');
      await page.keyboard.press('Escape');
      if (await page.locator('#spectrum-navigation').isVisible()) failures.push('Menu escape failed');
    }
    for (const file of ['control.html', 'aviso.html', 'contact.html']) {
      await page.goto(pathToFileURL(path.join(root, file)).href);
      await page.waitForTimeout(700);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) failures.push(`Overflow ${file} ${width}`);
      await page.screenshot({ path: path.join(root, `reports/redesign/${file}-${width}.png`), fullPage: true });
    }
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify({ failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
