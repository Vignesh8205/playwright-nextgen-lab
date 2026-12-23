import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: locator.within() (Playwright 1.64.0 — 2026-10-07)
 * Combines two existing locators in natural reading order: "this element, within that container".
 * Relative selectors like .nth() / .first() resolve INSIDE EACH matched parent separately.
 */
test.describe('Phase 3 / Locators: locator.within()', () => {
  test('scopes a duplicate button inside a specific card container', async ({ labControlsPage, page }) => {
    await labControlsPage.open();

    // Traditional approach: parent-first chaining
    const traditionalSave = labControlsPage.shippingCard.getByRole('button', { name: 'Save' });
    await traditionalSave.click();
    await expect(labControlsPage.nestedStatus).toHaveText('Saved shipping card.');

    // New approach (1.64.0): child-first reading order with .within(parent)
    const saveButton = page.getByRole('button', { name: 'Save' });
    await saveButton.within(labControlsPage.billingCard).click();
    await expect(labControlsPage.nestedStatus).toHaveText('Saved billing card.');
  });

  test('extracts a table column by resolving .nth() separately inside each row', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    const dataRows = labControlsPage.matrixTable.locator('tbody tr');

    // Old way required mapping over rows or using CSS td:nth-child(3)
    const traditionalCells = dataRows.locator('td:nth-child(3)');
    await expect(traditionalCells).toHaveText(['1.64–1.66', '1.59–1.66', '1.63–1.66']);

    // New way (1.64.0): .nth(2) applies per row, not across the entire table
    const versionColumn = page.getByRole('cell').nth(2).within(dataRows);
    await expect(versionColumn).toHaveText(['1.64–1.66', '1.59–1.66', '1.63–1.66']);
  });

  test('reuses a generic Save locator inside a modal dialog', async ({ dashboardPage, page }) => {
    await dashboardPage.open();
    await dashboardPage.openSettingsButton.click();
    await expect(dashboardPage.settingsDialog).toBeVisible();

    const saveButton = page.getByRole('button', { name: 'Save' });
    await saveButton.within(dashboardPage.settingsDialog).click();
    await expect(dashboardPage.settingsStatus).toHaveText('Saved workspace: SDET Core Lab');
  });
});
