// Render two-sum-pair.html to two-sum-pair.png (2x). Run: node render-pair.mjs <path to @playwright/test index.mjs>
import { pathToFileURL, fileURLToPath } from 'node:url';
const { chromium } = await import(pathToFileURL(process.argv[2]).href);
const here = fileURLToPath(new URL('.', import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.goto(pathToFileURL(here + 'two-sum-pair.html').href);
await page.locator('#pair').screenshot({ path: here + 'two-sum-pair.png' });
await page.locator('#pair > div').first().locator('img').screenshot({ path: here + 'two-sum-ns.png' });
await browser.close();
