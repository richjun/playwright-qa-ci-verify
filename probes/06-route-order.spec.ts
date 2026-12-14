import { test, expect } from '@playwright/test';
import { login } from '../tests/helpers';

// 가로채기를 클릭 뒤에 걸면 이미 나간 요청에는 적용되지 않는다.
test('06 가로채기를 클릭 뒤에 건 경우', async ({ page }) => {
  await login(page);

  await page.getByTestId('pay-button').click();

  await page.route('**/api/pay', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, message: '카드사 응답 시간 초과' }),
    }),
  );

  await expect(page.getByTestId('pay-result')).toHaveText('결제 실패 · 카드사 응답 시간 초과');
});
