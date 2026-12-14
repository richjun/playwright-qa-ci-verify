import { test } from '@playwright/test';
import { loginAsAdmin } from '../tests/helpers';

// AI가 그럴듯한 이름의 도우미 함수를 만들어 쓴 경우.
// tests/helpers.ts가 내보내는 것은 login, AUTH_FILE, tasks 뿐이다.
test('02 AI가 지어낸 도우미 함수', async ({ page }) => {
  await page.goto('/');
  await loginAsAdmin(page);
});
