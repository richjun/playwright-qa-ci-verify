import { test, expect } from '@playwright/test';
import { login } from '../tests/helpers';

// 5.5 약한 검증 실험.
// 앱에 실험용 스위치(?no-add)를 붙여 "추가가 되지 않는 상태"를 만든다.
// 같은 상태에서 약한 검증은 통과하고, 제목을 확인하는 검증은 실패해야 한다.
test.describe('05 약해진 검증', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/?no-add');
    await page.getByTestId('board-view').waitFor({ state: 'visible' });
    await page.getByTestId('new-task-title').fill('환불 요청 이메일 발송');
    await page.getByTestId('add-task').click();
  });

  test('목록 항목이 하나라도 보이면 통과한다', async ({ page }) => {
    await expect(page.getByTestId('task-item').first()).toBeVisible();
  });

  test('추가한 제목이 목록에 보여야 한다', async ({ page }) => {
    await expect(page.getByText('환불 요청 이메일 발송')).toBeVisible();
  });
});
