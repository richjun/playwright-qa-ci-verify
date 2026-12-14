import { test, expect } from '@playwright/test';
import { AUTH_FILE } from './helpers';

test.use({ storageState: AUTH_FILE });

test.describe('할 일 추가·완료·삭제', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('board-view').waitFor({ state: 'visible' });
  });

  test('할 일을 추가하면 목록과 개수에 반영된다 @smoke', async ({ page }) => {
    await page.getByTestId('new-task-title').fill('환불 요청 이메일 발송');
    await page.getByTestId('add-task').click();

    await expect(page.getByTestId('task-item')).toHaveCount(4);
    await expect(page.getByTestId('visible-count')).toHaveText('4개');
    await expect(page.getByText('환불 요청 이메일 발송')).toBeVisible();
    await expect(page.getByTestId('new-task-title')).toHaveValue('');
  });

  test('빈 제목으로 추가하면 오류가 뜨고 목록은 그대로다', async ({ page }) => {
    await page.getByTestId('new-task-title').fill('   ');
    await page.getByTestId('add-task').click();

    await expect(page.getByTestId('form-error')).toBeVisible();
    await expect(page.getByTestId('form-error')).toHaveText('제목을 입력하세요.');
    await expect(page.getByTestId('task-item')).toHaveCount(3);
  });

  test('완료로 바꾸면 완료 필터에 나타난다', async ({ page }) => {
    const target = page.getByTestId('task-item').filter({ hasText: '회원가입 이메일 중복 검사' });
    await target.getByTestId('toggle').check();

    await expect(target).toHaveAttribute('data-status', 'done');

    await page.getByTestId('filter-done').click();
    await expect(page.getByTestId('task-item')).toHaveCount(2);
    await expect(page.getByText('회원가입 이메일 중복 검사')).toBeVisible();
  });

  test('삭제를 누르면 목록에서 사라진다', async ({ page }) => {
    const target = page.getByTestId('task-item').filter({ hasText: '장바구니 수량 변경' });
    await target.getByTestId('delete-task').click();

    await expect(page.getByTestId('task-item')).toHaveCount(2);
    await expect(page.getByText('장바구니 수량 변경')).toBeHidden();
  });
});
