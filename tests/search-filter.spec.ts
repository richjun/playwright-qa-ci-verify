import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('검색과 상태 필터', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'minji', 'user123');
  });

  test('검색어로 목록이 좁혀진다', async ({ page }) => {
    await page.getByTestId('search').fill('결제');

    await expect(page.getByTestId('task-item')).toHaveCount(1);
    await expect(page.getByTestId('visible-count')).toHaveText('1개');
    await expect(page.getByText('결제 실패 재시도 로직 확인')).toBeVisible();
  });

  test('상태 필터와 검색어를 같이 쓸 수 있다', async ({ page }) => {
    await page.getByTestId('filter-todo').click();
    await expect(page.getByTestId('task-item')).toHaveCount(2);

    await page.getByTestId('search').fill('회원가입');
    await expect(page.getByTestId('task-item')).toHaveCount(1);
    await expect(page.getByTestId('filter-todo')).toHaveAttribute('aria-pressed', 'true');
  });

  test('맞는 항목이 없으면 안내 문구가 뜬다', async ({ page }) => {
    await page.getByTestId('search').fill('존재하지 않는 키워드');

    await expect(page.getByTestId('task-item')).toHaveCount(0);
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('visible-count')).toHaveText('0개');
  });
});
