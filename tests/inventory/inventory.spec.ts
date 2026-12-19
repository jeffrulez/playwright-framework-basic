import { test, expect } from '@fixtures';

// Already logged in through the saved storage state (see tests/auth.setup.ts).
test.describe('Inventory', () => {
  test('shows products @smoke', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('adding an item updates the cart badge', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
