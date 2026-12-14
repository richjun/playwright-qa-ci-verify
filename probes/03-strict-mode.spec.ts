import { test } from '@playwright/test';
import { login } from '../tests/helpers';

// AI가 "삭제 버튼을 누른다"를 셀렉터 하나로 옮겼다.
// 화면에는 항목마다 삭제 버튼이 있어 locator가 여러 개로 풀린다.
test('03 AI가 셀렉터를 하나로 좁히지 않음', async ({ page }) => {
  await login(page);
  await page.getByTestId('delete-task').click();
});
