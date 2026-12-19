import { test as setup, expect } from '@fixtures';
import { users } from '@features/auth/users';
import { AUTH_FILE } from '@features/auth/storageState';

/**
 * Logs in once and saves the session, so every other test starts logged in.
 *
 * SauceDemo has no login API, so this goes through the UI. On an app with one,
 * prefer the API: it is faster and less brittle.
 *
 *   setup('authenticate', async ({ request }) => {
 *     await request.post('/api/login', { data: { username, password } });
 *     await request.storageState({ path: AUTH_FILE });
 *   });
 */
setup('authenticate as standard user', async ({ loginPage, page }) => {
  await loginPage.goto();
  await loginPage.login(users.standard.username, users.standard.password);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: AUTH_FILE });
});
