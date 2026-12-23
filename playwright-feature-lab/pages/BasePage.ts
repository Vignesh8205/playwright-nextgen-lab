import type { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  readonly page: Page;
  readonly primaryNav: Locator;

  constructor(page: Page) {
    this.page = page;
    this.primaryNav = page.getByRole('navigation', { name: 'Primary navigation' });
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }
}
