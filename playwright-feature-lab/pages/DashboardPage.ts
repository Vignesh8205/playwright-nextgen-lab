import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class DashboardPage extends BasePage {
  readonly greeting: Locator;
  readonly openSettingsButton: Locator;
  readonly signOutButton: Locator;
  readonly settingsDialog: Locator;
  readonly settingsStatus: Locator;
  readonly toggleInertButton: Locator;
  readonly inertRegion: Locator;
  readonly inertActionButton: Locator;
  readonly inertStatus: Locator;

  constructor(page: Page) {
    super(page);
    this.greeting = page.locator('#user-greeting');
    this.openSettingsButton = page.getByRole('button', { name: 'Open Settings Modal' });
    this.signOutButton = page.getByRole('button', { name: 'Sign out' });
    this.settingsDialog = page.getByRole('dialog', { name: 'Workspace Settings' });
    this.settingsStatus = page.locator('#settings-status');
    this.toggleInertButton = page.getByRole('button', { name: 'Toggle Inert Section' });
    this.inertRegion = page.locator('#inert-region');
    this.inertActionButton = page.getByRole('button', { name: 'Save Protected Preference' });
    this.inertStatus = page.locator('#inert-status');
  }

  async open(): Promise<void> {
    await this.goto('/dashboard');
  }
}
