// Document Settings (UX W5): the settings saved in the file, such as the language of drawn labels.
import { expect, test } from './fixtures';

import { canvas, drawnText, openApp, pageTitle, press } from './support';

test('T-0812: ADR-0041 · UX Q9: the language of drawn labels redraws the If branches, and undo puts them back', async ({
  page,
}) => {
  await openApp(page);
  await canvas(page).focus();
  await press(page, 'a', 'i');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(drawnText(page, 'true')).toBeVisible();

  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await page.getByRole('menuitem', { name: /Document Settings/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Document Settings' });
  await expect(dialog.getByText('true · false, ⋯ n blocks')).toBeVisible();
  await dialog.getByLabel('Language of drawn labels').selectOption({ label: '한국어' });
  await expect(drawnText(page, '참')).toBeVisible();
  await expect(drawnText(page, '거짓')).toBeVisible();
  // The menus stay in the screen language.
  await expect(dialog.getByRole('heading', { name: 'Document Settings' })).toBeVisible();

  await page.keyboard.press('Escape');
  await canvas(page).focus();
  await page.keyboard.press('Control+z');
  await expect(drawnText(page, 'true')).toBeVisible();
  await expect(drawnText(page, '참')).toHaveCount(0);
});

test('T-0976 · R-LAY-08 · R-NFR-07: the theme recolors the drawing and the inline editor, and undo puts it back', async ({
  page,
}) => {
  await openApp(page);
  const paper = page.locator('.ans-document svg > rect').first();
  await expect(paper).toHaveAttribute('fill', '#ffffff');

  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await page.getByRole('menuitem', { name: /Document Settings/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Document Settings' });
  await expect(dialog.getByText('The colors of the drawing, saved with it')).toBeVisible();
  await dialog.getByLabel('Theme').selectOption({ label: 'Dark' });
  await expect(paper).toHaveAttribute('fill', '#171a21');
  await dialog.getByLabel('Theme').selectOption({ label: 'High contrast' });
  await expect(paper).toHaveAttribute('fill', '#000000');
  await page.keyboard.press('Escape');

  // The inline editor is drawn on the paper of the theme.
  await canvas(page).focus();
  await press(page, 'a', 'i');
  const field = page.locator('.ans-inline-editor');
  await expect(field).toBeVisible();
  await expect(page.locator('.ans-field-frame rect')).toHaveCSS('fill', 'rgb(0, 0, 0)');
  await expect(field).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  await canvas(page).focus();
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await expect(paper).toHaveAttribute('fill', '#171a21');
  await page.keyboard.press('Control+z');
  await expect(paper).toHaveAttribute('fill', '#ffffff');
});

test('T-1370 · R-BLK-08: the result symbol is chosen in Document Settings, marks the document unsaved and is one undo step', async ({
  page,
}) => {
  await openApp(page);
  await expect(page).toHaveTitle(pageTitle);
  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await page.getByRole('menuitem', { name: /Document Settings/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Document Settings' });
  const symbol = dialog.getByLabel('Result symbol');
  await expect(symbol.locator('option')).toHaveText(['←', '=']);
  await symbol.selectOption({ label: '=' });
  await expect(page).toHaveTitle('● Untitled.ns.svg – AriadneNSD');

  await page.keyboard.press('Escape');
  await canvas(page).focus();
  await page.keyboard.press('Control+z');
  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await page.getByRole('menuitem', { name: /Document Settings/ }).click();
  await expect(dialog.getByLabel('Result symbol')).toHaveValue('0');
});

test('T-0977 · R-NFR-07: the screen colors follow the OS asking for more contrast', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', contrast: 'more' });
  await openApp(page);
  await expect(page.locator('.ans-app')).toHaveCSS('color', 'rgb(0, 0, 0)');
  await page.emulateMedia({ colorScheme: 'light', contrast: 'no-preference' });
  await expect(page.locator('.ans-app')).toHaveCSS('color', 'rgb(28, 34, 48)');
});
