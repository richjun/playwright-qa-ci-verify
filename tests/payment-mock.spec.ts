import { test, expect } from '@playwright/test';
import { AUTH_FILE } from './helpers';

/**
 * 결제 API를 page.route()로 가로채는 예제.
 * 실제 카드사·PG 응답 없이 성공/실패/네트워크 오류를 각각 재현합니다.
 */
test.use({ storageState: AUTH_FILE });

test.describe('결제 응답 가로채기', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('board-view').waitFor({ state: 'visible' });
  });

  test('성공 응답을 주면 주문번호가 표시된다', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/pay', async (route) => {
      calls += 1;
      const body = route.request().postDataJSON();
      expect(body.amount).toBe(4900);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, orderId: 'ORD-TEST-0001' }),
      });
    });

    await page.getByTestId('pay-button').click();

    await expect(page.getByTestId('pay-result')).toHaveText('결제 완료 · 주문번호 ORD-TEST-0001');
    expect(calls).toBe(1);
    await expect(page.getByTestId('pay-button')).toBeEnabled();
  });

  test('카드사 오류 응답을 주면 실패 문구가 표시된다', async ({ page }) => {
    await page.route('**/api/pay', (route) =>
      route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, message: '카드사 응답 시간 초과' }),
      }),
    );

    await page.getByTestId('pay-button').click();

    await expect(page.getByTestId('pay-result')).toHaveText('결제 실패 · 카드사 응답 시간 초과');
  });

  test('네트워크가 끊기면 재시도 가능한 상태로 남는다', async ({ page }) => {
    await page.route('**/api/pay', (route) => route.abort('failed'));

    await page.getByTestId('pay-button').click();

    await expect(page.getByTestId('pay-result')).toHaveText('결제 실패 · 네트워크 오류');
    await expect(page.getByTestId('pay-button')).toBeEnabled();
  });

  test('가로채지 않으면 데모 서버가 실제로 응답한다', async ({ page }) => {
    await page.getByTestId('pay-button').click();

    await expect(page.getByTestId('pay-result')).toHaveText('결제 완료 · 주문번호 ORD-20261213-0001');
  });
});
