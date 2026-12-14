export const AUTH_FILE = 'playwright/.auth/admin.json';

import type { Page } from '@playwright/test';

export async function login(page: Page, id = 'admin', password = 'admin123') {
  await page.goto('/');
  await page.getByTestId('login-id').fill(id);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
  await page.getByTestId('board-view').waitFor({ state: 'visible' });
}

export const tasks = {
  count: (page: Page) => page.getByTestId('task-item').count(),
};
