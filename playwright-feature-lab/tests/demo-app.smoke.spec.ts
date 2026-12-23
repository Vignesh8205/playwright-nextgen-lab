import { test, expect } from '../fixtures/lab.fixture.js';
import { DEMO_USERS } from '../test-data/users.js';

interface ProductsResponse {
  count: number;
  items: Array<{ id: string; name: string; category: string; price: number }>;
}

test.describe('Phase 2: Demo application smoke suite', () => {
  test('health endpoint and products API respond with expected shape', async ({ request }) => {
    const health = await request.get('/api/health');
    await expect(health).toBeOK();
    expect(await health.json()).toMatchObject({ ok: true, service: 'playwright-feature-lab-demo' });

    const products = await request.get<ProductsResponse>('/api/products?category=Observability');
    await expect(products).toBeOK();
    const data = await products.json();
    expect(data.count).toBe(2);
    expect(data.items.every((item) => item.category === 'Observability')).toBe(true);
  });

  test('user can sign in, view dashboard greeting, open modal, and sign out', async ({
    loginPage,
    dashboardPage,
    page,
  }) => {
    await loginPage.open();
    await loginPage.loginAs(DEMO_USERS.sdet);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.greeting).toContainText(DEMO_USERS.sdet.name);

    await dashboardPage.openSettingsButton.click();
    await expect(dashboardPage.settingsDialog).toBeVisible();
    await dashboardPage.settingsDialog.getByRole('button', { name: 'Save' }).click();
    await expect(dashboardPage.settingsStatus).toContainText('Saved workspace: SDET Core Lab');

    await dashboardPage.signOutButton.click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('products page filters and updates cart badge', async ({ productsPage }) => {
    await productsPage.open();
    await expect(productsPage.rows).toHaveCount(6);

    await productsPage.searchInput.fill('Aria');
    await expect(productsPage.rows).toHaveCount(1);

    await productsPage.rows.first().getByRole('button', { name: 'Add to Cart' }).click();
    await expect(productsPage.cartBadge).toHaveText('Cart: 1');
  });

  test('lab controls page exposes nested cards, custom element, shadow DOM, and visible iframe', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    await expect(labControlsPage.billingCard).toBeVisible();
    await expect(labControlsPage.shippingCard).toBeVisible();
    await expect(labControlsPage.shadowPanel.getByRole('button', { name: 'Trigger Shadow Pulse' })).toBeVisible();
    await expect(page.frameLocator('iframe.visible-frame').getByRole('button', { name: 'Ping Frame' })).toBeVisible();
    await expect(labControlsPage.dropzone).toBeVisible();
  });

  test('webmcp page loads cleanly', async ({ page }) => {
    await page.goto('/webmcp');
    await expect(page.getByRole('heading', { name: 'WebMCP Sample Tools' })).toBeVisible();
    await expect(page.locator('#webmcp-status')).toBeVisible();
  });
});
