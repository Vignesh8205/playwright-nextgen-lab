import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class LabControlsPage extends BasePage {
  readonly duplicateItems: Locator;
  readonly deployButtons: Locator;
  readonly deployStatus: Locator;
  readonly billingCard: Locator;
  readonly shippingCard: Locator;
  readonly nestedStatus: Locator;
  readonly envCodeField: Locator;
  readonly customElementStatus: Locator;
  readonly shadowPanel: Locator;
  readonly shadowStatus: Locator;
  readonly dropzone: Locator;
  readonly dropStatus: Locator;
  readonly armAsyncButton: Locator;
  readonly asyncTarget: Locator;
  readonly matrixTable: Locator;

  constructor(page: Page) {
    super(page);
    this.duplicateItems = page.locator('#duplicate-items .dup-item');
    this.deployButtons = page.locator('#duplicates-section button');
    this.deployStatus = page.locator('#deploy-status');
    this.billingCard = page.getByTestId('billing-card');
    this.shippingCard = page.getByTestId('shipping-card');
    this.nestedStatus = page.locator('#nested-status');
    this.envCodeField = page.getByLabel('Environment code');
    this.customElementStatus = page.locator('#custom-element-status');
    this.shadowPanel = page.locator('#shadow-panel');
    this.shadowStatus = page.locator('#shadow-status');
    this.dropzone = page.locator('#dropzone');
    this.dropStatus = page.locator('#drop-status');
    this.armAsyncButton = page.getByRole('button', { name: 'Trigger Delayed Ready' });
    this.asyncTarget = page.locator('#async-target');
    this.matrixTable = page.getByRole('table', { name: 'Feature matrix' });
  }

  async open(): Promise<void> {
    await this.goto('/lab-controls');
  }
}
