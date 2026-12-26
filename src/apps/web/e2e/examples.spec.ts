// The examples (R-EDIT-25, 10-screen-layout "예제", UX EX1 ~ EX3): the first visit's welcome,
// Help › Examples… and the toolbar's "Examples", which open the same modal.
import { expect, test } from './fixtures';

import { canvas, openApp, pageTitle, placesModal } from './support';

const modal = '.ans-backdrop[data-kind="examples"] .ans-modal';

test('T-0280 · R-EDIT-25: a first visit is welcomed with ten examples, a blank document and open file', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  const dialog = page.locator(modal);
  await expect(dialog.locator('h1')).toHaveText('Nassi–Shneiderman diagram maker');
  await expect(dialog.locator('h2')).toHaveText('Start with an example');
  await expect(dialog.locator('.ans-example-card')).toHaveCount(12);
  await expect(dialog.locator('.ans-example-name').first()).toContainText('Merge sort');

  await dialog.locator('[data-example="merge-sort"]').click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveTitle('Merge sort.ns.svg – AriadneNSD');
  await expect(page.locator('.ans-canvas svg text', { hasText: 'Method' }).first()).toBeVisible();

  // Answered once: not asked again.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator(modal)).toHaveCount(0);
});

test('T-0281 · UX EX2: closing the welcome with Esc keeps the new document and does not ask again', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator(modal)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator(modal)).toHaveCount(0);
  await expect(page).toHaveTitle(pageTitle);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator(modal)).toHaveCount(0);
});

test('T-0282 · UX EX3: Help › Examples… opens the same modal with its own words', async ({
  page,
}) => {
  await openApp(page);
  await expect(page.locator(modal)).toHaveCount(0);
  await page.getByRole('button', { name: 'Help' }).click();
  await page.getByRole('menuitem', { name: 'Examples…' }).click();
  const dialog = page.locator(modal);
  await expect(dialog.locator('h2')).toHaveText('Open an Example');
  await expect(dialog.locator('[data-example="blank"]')).toContainText('Blank document');
  await dialog.locator('[data-example="raft"]').click();
  await expect(page).toHaveTitle('Raft consensus.ns.svg – AriadneNSD');
});

test('T-0283 · UX EX3: the toolbar\'s "Examples" opens the examples modal', async ({ page }) => {
  await openApp(page);
  await page.getByRole('toolbar').getByRole('button', { name: 'Examples' }).click();
  const dialog = page.locator(modal);
  await expect(dialog.locator('h2')).toHaveText('Open an Example');
  await expect(dialog.locator('.ans-example-card')).toHaveCount(12);
  await expect(dialog.locator('.ans-example-name').first()).toContainText('Merge sort');
  await dialog.locator('[data-example="dijkstra"]').click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveTitle("Dijkstra's shortest path.ns.svg – AriadneNSD");
});

test('T-3513 · UX EX2: the blank document card replaces the example with an empty new document', async ({
  page,
}) => {
  await openApp(page);
  const examples = page.getByRole('toolbar').getByRole('button', { name: 'Examples' });
  await examples.click();
  await page.locator(`${modal} [data-example="merge-sort"]`).click();
  await expect(page).toHaveTitle('Merge sort.ns.svg – AriadneNSD');
  await examples.click();
  await page.locator(`${modal} [data-example="blank"]`).click();
  await expect(page.locator(modal)).toHaveCount(0);
  await expect(page).not.toHaveTitle(/Merge sort/);
  await expect(page.locator('.ans-canvas svg text', { hasText: 'merge' })).toHaveCount(0);
});

test('T-3514 · UX EX2 · BS1: the open file card shows the open modal', async ({ page }) => {
  await openApp(page);
  await page.getByRole('toolbar').getByRole('button', { name: 'Examples' }).click();
  await page.locator(`${modal} [data-example="open"]`).click();
  await expect(page.locator(modal)).toHaveCount(0);
  await expect(placesModal(page)).toBeVisible();
});

test("T-0284 · BUG-02: the toolbar's dropdown opens over the canvas, not inside the toolbar", async ({
  page,
}) => {
  await openApp(page);
  // Wrap ▾ is the toolbar's dropdown since zoom became buttons (M76 Z1); a new document's empty
  // block is selected, so it opens.
  await page.locator('.ans-toolbar').getByRole('button', { name: 'Wrap', exact: true }).click();
  const last = page.locator('.ans-dropdown [role="menuitem"]').last();
  await expect(last).toBeVisible();
  // The toolbar must not clip it: the element seen at the item's centre is the item.
  const isOnTop = await last.evaluate((item) => {
    const box = item.getBoundingClientRect();
    const seen = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return seen !== null && item.contains(seen);
  });
  expect(isOnTop).toBe(true);
});

test('T-0285 · BUG-01: a diagram larger than the window scrolls in the canvas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 600 });
  await openApp(page);
  await page.getByRole('toolbar').getByRole('button', { name: 'Examples' }).click();
  await page.locator(`${modal} [data-example="raft"]`).click();
  await expect(page).toHaveTitle('Raft consensus.ns.svg – AriadneNSD');
  const area = canvas(page);
  await expect(area).toHaveCSS('overflow', 'auto');
  const sizes = await area.evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }));
  expect(sizes.scrollHeight).toBeGreaterThan(sizes.clientHeight);
  await area.evaluate((element) => {
    element.scrollTop = 200;
  });
  expect(await area.evaluate((element) => element.scrollTop)).toBe(200);
});

test('T-0286 · BUG-05: Escape closes a menu opened with the mouse', async ({ page }) => {
  await openApp(page);
  await page.getByRole('menubar').getByText('File', { exact: true }).click();
  const menu = page.getByRole('menu', { name: 'File' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
});

test('T-0835 · R-EDIT-25: an English screen opens the vending machine in English', async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole('toolbar').getByRole('button', { name: 'Examples' }).click();
  await page.locator(`${modal} [data-example="vending-machine"]`).click();
  await expect(page).toHaveTitle('Vending machine.ns.svg – AriadneNSD');
  const drawing = page.locator('.ans-canvas svg');
  await expect(drawing.locator('text', { hasText: 'When a coin is inserted' })).toBeVisible();
  expect(await drawing.locator('text').allTextContents()).not.toContainEqual(
    expect.stringMatching(/[가-힯]/u),
  );
});

test.describe('Korean screen', () => {
  test.use({ locale: 'ko-KR' });

  test('T-0836 · R-EDIT-25: a Korean screen opens the vending machine in Korean', async ({
    page,
  }) => {
    await openApp(page);
    await page.getByRole('toolbar').getByRole('button', { name: '예제' }).click();
    await page.locator(`${modal} [data-example="vending-machine"]`).click();
    await expect(page).toHaveTitle('자판기.ns.svg – AriadneNSD');
    await expect(
      page.locator('.ans-canvas svg text', { hasText: '동전이 들어오면' }).first(),
    ).toBeVisible();
  });
});
