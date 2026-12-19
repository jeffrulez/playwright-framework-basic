import { test, expect } from '@fixtures';
import { users } from '@features/auth/users';
import { LOGGED_OUT } from '@features/auth/storageState';

// These tests exercise the login form itself, so they start logged out.
test.use({ storageState: LOGGED_OUT });

test.describe('Login', () => {
  test('standard user can log in @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
  });

  test('locked out user sees an error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.locked.username, users.locked.password);
    await expect(loginPage.errorMessage).toContainText('locked out');
  });

  test('invalid credentials show an error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.invalid.username, users.invalid.password);
    await expect(loginPage.errorMessage).toContainText('do not match');
  });
});
