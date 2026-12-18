import { test, expect } from '../src/fixtures/test';

test.describe('Inventory', () => {
  test('shows products after login @smoke', async ({ loggedInPage }) => {
    await expect(loggedInPage.items).toHaveCount(6);
  });

  test('adding an item updates the cart badge', async ({ loggedInPage }) => {
    await loggedInPage.addToCart('Sauce Labs Backpack');
    await expect(loggedInPage.cartBadge).toHaveText('1');
  });
});
