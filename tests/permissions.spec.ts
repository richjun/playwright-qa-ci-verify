import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('역할별 화면 차이', () => {
  test('일반 사용자에게는 삭제 버튼이 없다', async ({ page }) => {
    await login(page, 'minji', 'user123');

    await expect(page.getByTestId('who')).toHaveText('이민지 (일반)');
    await expect(page.getByTestId('task-item')).toHaveCount(3);
    await expect(page.getByTestId('delete-task')).toHaveCount(0);
  });

  test('관리자에게는 삭제 버튼이 항목마다 있다', async ({ page }) => {
    await login(page);

    await expect(page.getByTestId('delete-task')).toHaveCount(3);
  });

  test('첫 화면에 제목과 언어 속성이 있다', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('릴리스 체크리스트 보드 (데모)');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('릴리스 체크리스트 보드');
  });
});
