import { mergeTests } from '@playwright/test';
import { authTest } from '@features/auth/fixtures';
import { inventoryTest } from '@features/inventory/fixtures';

/**
 * The one `test` every spec imports. Each feature owns its fixtures;
 * add a new feature's fixtures to this list.
 */
export const test = mergeTests(authTest, inventoryTest);

export { expect } from '@playwright/test';
