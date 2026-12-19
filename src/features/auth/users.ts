import { env } from '@core/env';

export const users = {
  standard: { username: env.USERNAME, password: env.PASSWORD },
  locked: { username: 'locked_out_user', password: env.PASSWORD },
  invalid: { username: 'not_a_user', password: 'wrong_password' },
} as const;
