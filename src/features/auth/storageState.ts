import path from 'path';

/** Where the setup project saves the logged-in browser state. Git-ignored. */
export const AUTH_FILE = path.resolve(__dirname, '../../../playwright/.auth/user.json');

/** Use with test.use() for tests that must start logged out. */
export const LOGGED_OUT = { cookies: [], origins: [] };
