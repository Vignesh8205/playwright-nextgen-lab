import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.js';
import type { DemoUser } from '../test-data/users.js';

/**
 * Playwright 1.65+ note:
 * Because tsconfig sets "useDefineForClassFields": true, locator fields that
 * reference `this.page` are initialized inside the constructor instead of as
 * class field initializers referencing a constructor parameter property.
 */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly fillDemoButton: Locator;
  readonly statusMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByLabel('Email address');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Sign in' });
    this.fillDemoButton = page.getByRole('button', { name: 'Fill Demo Credentials' });
    this.statusMessage = page.locator('#login-status');
  }

  async open(): Promise<void> {
    await this.goto('/login');
  }

  async loginAs(user: Pick<DemoUser, 'email' | 'password'>): Promise<void> {
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.submitButton.click();
  }
}
