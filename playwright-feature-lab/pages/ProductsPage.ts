import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class ProductsPage extends BasePage {
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly sortSelect: Locator;
  readonly resultsCount: Locator;
  readonly cartBadge: Locator;
  readonly table: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByLabel('Search products');
    this.categorySelect = page.getByLabel('Category');
    this.sortSelect = page.getByLabel('Sort by');
    this.resultsCount = page.locator('#results-count');
    this.cartBadge = page.getByTestId('cart-count');
    this.table = page.getByRole('table', { name: 'Product catalog' });
    this.rows = this.table.locator('tbody tr');
  }

  async open(): Promise<void> {
    await this.goto('/products');
  }
}
