import { Locator, Page } from '@playwright/test';
import { BasePage } from '@core/BasePage';

export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';

  readonly pageTitle: Locator;
  readonly items: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    super(page);
    // These elements are plain <span>/<div>s with no role: use test ids.
    this.pageTitle = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async addToCart(productName: string): Promise<void> {
    await this.items
      .filter({ hasText: productName })
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }
}
