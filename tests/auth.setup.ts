import { test as setup, expect } from '@playwright/test';
import { AUTH_FILE } from './helpers';

setup('관리자 로그인 상태 저장', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('login-id').fill('admin');
  await page.getByTestId('login-password').fill('admin123');
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('board-view')).toBeVisible();
  await page.context().storageState({ path: AUTH_FILE });
});
