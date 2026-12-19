/**
 * Typed access to environment variables, with defaults for the demo site.
 * Uses `||` (not `??`) so empty values, e.g. unset CI secrets, fall back to defaults.
 */
export const env = {
  BASE_URL: process.env.BASE_URL || 'https://www.saucedemo.com',
  USERNAME: process.env.APP_USERNAME || 'standard_user',
  PASSWORD: process.env.APP_PASSWORD || 'secret_sauce',
};
