import { test, expect } from '@playwright/test';

test.describe('로그인', () => {
  test('아이디가 틀리면 오류 문구가 뜨고 보드는 열리지 않는다 @smoke', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('login-id').fill('admin');
    await page.getByTestId('login-password').fill('wrong-password');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('login-error')).toHaveText('아이디 또는 비밀번호가 맞지 않습니다.');
    await expect(page.getByTestId('board-view')).toBeHidden();
  });

  test('관리자로 로그인하면 보드와 이름이 보인다 @smoke', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('login-id').fill('admin');
    await page.getByTestId('login-password').fill('admin123');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('board-view')).toBeVisible();
    await expect(page.getByTestId('login-view')).toBeHidden();
    await expect(page.getByTestId('who')).toHaveText('박지훈 (관리자)');
    await expect(page.getByTestId('task-item')).toHaveCount(3);
  });

  test('로그아웃하면 로그인 화면으로 돌아가고 비밀번호가 비워진다', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('login-id').fill('minji');
    await page.getByTestId('login-password').fill('user123');
    await page.getByTestId('login-submit').click();
    await page.getByTestId('logout').click();

    await expect(page.getByTestId('login-view')).toBeVisible();
    await expect(page.getByTestId('board-view')).toBeHidden();
    await expect(page.getByTestId('login-password')).toHaveValue('');
    await expect(page.getByTestId('login-id')).toHaveValue('minji');
  });
});
