import { test } from '@playwright/test';

// AI가 흔히 쓰는 셀렉터: 화면에 없는 data-testid('login-email')를 있다고 가정했다.
// 실제 화면의 입력칸은 login-id / login-password 다.
test('01 AI가 지어낸 셀렉터', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('login-email').fill('admin');
  await page.getByTestId('login-password').fill('admin123');
  await page.getByTestId('login-submit').click();
});
