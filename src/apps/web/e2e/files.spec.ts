// Browser flows of the web shell (06-web 1, 2) that the acceptance tests do not cover: refusing an
// SVG without a model, two tabs, and the documents kept in this browser. The download flow
// (Firefox, Safari) removes the File System Access pickers.
import { readFile } from 'node:fs/promises';

import type { Page } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';

import { expect, test } from './fixtures';
import {
  acceptDownloadName,
  command,
  onThisComputer,
  openApp,
  pageTitle,
  useDownloads,
} from './support';

test.describe('download flow (no File System Access)', () => {
  test.beforeEach(async ({ page }) => {
    await useDownloads(page);
  });

  test('T-0334 · R-WEB-02: an SVG without a model is not opened, and the reason is shown', async ({
    page,
  }) => {
    await openApp(page);
    const choosing = page.waitForEvent('filechooser');
    await command(page, 'file.open').click();
    await onThisComputer(page);
    await (
      await choosing
    ).setFiles({
      name: 'plain.svg',
      mimeType: 'image/svg+xml',
      buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'),
    });
    await expect(
      page.getByTestId('toast').getByText('“plain.svg” has no AriadneNSD model in it'),
    ).toBeVisible();
    await expect(page).toHaveTitle(pageTitle);
  });
});

test.describe('two tabs', () => {
  test('T-0338: 06-web 2: the second tab with the same file only views', async ({ context }) => {
    await context.addInitScript(() => {
      const target = window as unknown as Record<string, unknown>;
      delete target.showOpenFilePicker;
      delete target.showSaveFilePicker;
    });
    const first = await context.newPage();
    await openApp(first);
    const choosing = first.waitForEvent('filechooser');
    await command(first, 'file.open').click();
    await onThisComputer(first);
    const file = {
      name: 'shared.ns.svg',
      mimeType: 'image/svg+xml',
      buffer: Buffer.from(await sampleDocument(first)),
    };
    await (await choosing).setFiles(file);
    await expect(first).toHaveTitle('shared.ns.svg – AriadneNSD');

    const second = await context.newPage();
    await openApp(second);
    await second.getByRole('button', { name: 'File', exact: true }).click();
    await second.getByRole('menuitem', { name: 'Recent Files' }).hover();
    await second.getByRole('menuitem', { name: /shared\.ns\.svg/ }).click();
    await expect(
      second.getByTestId('toast').getByText('Another tab is editing this file'),
    ).toBeVisible();
  });
});

/** A saved document made by the app itself: download the new document. */
async function sampleDocument(page: Page): Promise<string> {
  const downloading = page.waitForEvent('download');
  await command(page, 'file.save').click();
  await onThisComputer(page);
  await acceptDownloadName(page);
  return readFile(await (await downloading).path(), 'utf8');
}

test.describe('documents in this browser (R-WEB-09)', () => {
  test.beforeEach(async ({ page }) => {
    // Firefox and Safari: no file to write, so the browser is where a document is saved.
    await useDownloads(page);
  });

  test('T-0971 · R-WEB-09 · UX BS1 · UX BS2 · UX BS3 · UX BS4: saves in the browser, opens it after a reload, saves an edit, exports all and deletes', async ({
    page,
  }) => {
    await openApp(page);
    await command(page, 'block.insert.process').click();
    await page.keyboard.type('stored');
    await page.keyboard.press('Enter');

    // Save As asks where; the first time on this computer.
    await page.keyboard.press('Control+Shift+S');
    const modal = page.getByRole('dialog', { name: 'Save As' });
    await expect(modal.getByRole('tab', { name: 'Files on This Computer' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await modal.getByRole('tab', { name: 'This Browser' }).click();
    await expect(modal.getByRole('note')).toContainText('Kept only in this browser.');
    const name = modal.getByRole('textbox', { name: 'Name' });
    await expect(name).toHaveValue('Untitled');
    await name.fill('Merge Sort');
    await name.press('Enter');
    await expect(page).toHaveTitle('Merge Sort – AriadneNSD');
    const fileName = page.getByTestId('file-name');
    await expect(fileName).toContainText('Merge Sort');
    await expect(fileName).toContainText('Browser');

    // After a reload Open… opens on the browser side, where the document is.
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await command(page, 'file.open').click();
    const open = page.getByRole('dialog', { name: 'Open' });
    const row = open.getByRole('row', { name: /Merge Sort/ });
    await expect(row).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page.locator('.ans-document text').filter({ hasText: /^stored$/ })).toHaveCount(1);
    await expect(page).toHaveTitle('Merge Sort – AriadneNSD');

    // Ctrl+S writes the browser document, even here where files cannot be written.
    await page
      .locator('.ans-document text')
      .filter({ hasText: /^stored$/ })
      .click();
    await page.keyboard.press('o');
    await page.keyboard.type('edited');
    await page.keyboard.press('Enter');
    await expect(page).toHaveTitle('● Merge Sort – AriadneNSD');
    await page.keyboard.press('Control+S');
    await expect(page).toHaveTitle('Merge Sort – AriadneNSD');
    await command(page, 'file.new').click();
    await expect(page.locator('.ans-document text').filter({ hasText: /^edited$/ })).toHaveCount(0);
    await command(page, 'file.open').click();
    // The list is read from the browser asynchronously; Enter opens the selected row.
    await expect(row).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page.locator('.ans-document text').filter({ hasText: /^edited$/ })).toHaveCount(1);

    // Export All to Files saves one zip with the document as a .ns.svg file.
    await command(page, 'file.open').click();
    await expect(open.getByRole('note')).toContainText('export them to files now and then');
    const downloading = page.waitForEvent('download');
    await open.getByRole('button', { name: 'Export All to Files (.zip)' }).click();
    const zip = await downloading;
    expect(zip.suggestedFilename()).toMatch(/^AriadneNSD-\d{4}-\d{2}-\d{2}\.zip$/);
    const files = unzipSync(new Uint8Array(await readFile(await zip.path())));
    expect(Object.keys(files)).toEqual(['Merge Sort.ns.svg']);
    expect(strFromU8(files['Merge Sort.ns.svg'] ?? new Uint8Array())).toContain('edited');

    // Delete asks first; the open document stays as a new one that is not saved.
    await open.getByRole('grid').press('Delete');
    const question = page.getByRole('dialog', { name: 'Question' });
    await expect(question).toContainText('Delete “Merge Sort” from this browser?');
    await question.getByRole('button', { name: 'Delete' }).click();
    await expect(open.getByText('No documents in this browser yet.')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(open).toHaveCount(0);
    await expect(page).toHaveTitle('● Merge Sort.ns.svg – AriadneNSD');
  });

  test('T-3746 · UX BC1: clears what is kept in this browser; nothing comes back after leaving', async ({
    page,
  }) => {
    await openApp(page);
    const kept = (): Promise<number[]> =>
      page.evaluate(
        () =>
          new Promise<number[]>((resolve, reject) => {
            const opening = indexedDB.open('ariadne-nsd-web');
            opening.onerror = () => {
              reject(new Error('no database'));
            };
            opening.onsuccess = () => {
              const stores = ['recent', 'backups', 'documents'];
              const reading = opening.result.transaction(stores);
              const counts = stores.map((name) => reading.objectStore(name).count());
              reading.oncomplete = () => {
                opening.result.close();
                resolve(counts.map((count) => count.result));
              };
            };
          }),
      );
    await command(page, 'block.insert.process').click();
    await page.keyboard.type('private');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+S');
    const save = page.getByRole('dialog', { name: 'Save As' });
    await save.getByRole('tab', { name: 'This Browser' }).click();
    await save.getByRole('textbox').fill('Merge Sort');
    await page.keyboard.press('Enter');
    await expect(page).toHaveTitle('Merge Sort – AriadneNSD');
    await expect.poll(kept).toEqual([1, 0, 1]);

    await page.getByRole('button', { name: 'File', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Clear Data in This Browser…' }).click();
    const modal = page.getByRole('dialog', { name: 'Clear Data in This Browser' });
    const documents = modal.getByRole('checkbox', { name: /Documents saved in this browser/ });
    await expect(documents).not.toBeChecked();
    await documents.check();
    await modal.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Removed from this browser: Recent files');
    await expect(page).toHaveTitle('● Merge Sort.ns.svg – AriadneNSD');
    await expect.poll(kept).toEqual([0, 0, 0]);

    page.on('dialog', (dialog) => {
      void dialog.accept();
    });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    expect(await kept()).toEqual([0, 0, 0]);
  });
});
