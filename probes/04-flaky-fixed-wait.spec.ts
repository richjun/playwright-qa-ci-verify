import { test, expect } from '@playwright/test';
import { login } from '../tests/helpers';

// 결제 응답이 80~200ms 사이로 들쭉날쭉한 상황을 만든다.
// 같은 상황에서 고정 대기 100ms는 간헐적으로 깨지고, 조건 대기는 깨지지 않는다.
function jitter() {
  return 80 + Math.floor(Math.random() * 120);
}

test.describe('04 응답이 늦는 결제', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/pay', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, jitter()));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, orderId: 'ORD-X' }),
      });
    });
    await login(page);
  });

  test('고정 대기 100ms 뒤에 텍스트를 읽는다', async ({ page }) => {
    await page.getByTestId('pay-button').click();
    await page.waitForTimeout(100);
    const text = await page.getByTestId('pay-result').textContent();
    expect(text).toBe('결제 완료 · 주문번호 ORD-X');
  });

  test('조건이 맞을 때까지 기다린다', async ({ page }) => {
    await page.getByTestId('pay-button').click();
    await expect(page.getByTestId('pay-result')).toHaveText('결제 완료 · 주문번호 ORD-X');
  });
});
