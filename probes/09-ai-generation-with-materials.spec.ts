// 09. 같은 모델(ChatGPT 웹, 2026-12-14, "High")에게 5.1의 자료 목록을 함께 주고 받은 코드.
// 프롬프트에 화면 설명, 사용할 수 있는 data-testid 전체 목록, 기존 테스트 1개, 규칙(고정 대기 금지,
// 검증 약화 금지, 없는 셀렉터 금지, 이름 규칙)을 넣었다. 코드는 손대지 않았고, 계정만 환경변수로 넘겼다.
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// 기존 인증 상태의 영향을 받지 않도록 비로그인 상태에서 시작한다.
test.use({
  storageState: { cookies: [], origins: [] },
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('login-view')).toBeVisible();
});

test('비로그인 상태로 접속하면 로그인 화면이 표시되고 보드는 열리지 않는다 @smoke', async ({ page }) => {
  await expect(page.getByTestId('login-form')).toBeVisible();
  await expect(page.getByTestId('login-id')).toBeVisible();
  await expect(page.getByTestId('login-password')).toBeVisible();
  await expect(page.getByTestId('login-submit')).toBeVisible();
  await expect(page.getByTestId('board-view')).not.toBeVisible();
});

test('비밀번호를 입력하면 입력값이 마스킹된다', async ({ page }) => {
  const password = page.getByTestId('login-password');

  await password.fill('test-password');

  await expect(password).toHaveAttribute('type', 'password');
  await expect(password).toHaveValue('test-password');
});

test('잘못된 인증 정보로 로그인하면 오류가 표시되고 보드는 열리지 않는다 @smoke', async ({ page }) => {
  await page.getByTestId('login-id').fill(`invalid-${randomUUID()}`);
  await page.getByTestId('login-password').fill(`invalid-${randomUUID()}`);
  await page.getByTestId('login-submit').click();

  const error = page.getByTestId('login-error');

  await expect(error).toBeVisible();
  await expect(error).toHaveText('아이디 또는 비밀번호가 맞지 않습니다.');
  await expect(page.getByTestId('login-view')).toBeVisible();
  await expect(page.getByTestId('board-view')).not.toBeVisible();
});

test('올바른 인증 정보로 로그인하면 보드가 열린다 @smoke', async ({ page }) => {
  // 유효한 계정 정보가 제공되지 않았으므로 실행 환경에서 주입해야 한다.
  // 아래 환경변수명은 이 테스트에서 정의한 입력 규약이다.
  const id = process.env.E2E_LOGIN_ID;
  const password = process.env.E2E_LOGIN_PASSWORD;

  if (!id || !password) {
    throw new Error(
      '유효한 테스트 계정의 E2E_LOGIN_ID와 E2E_LOGIN_PASSWORD를 설정해야 합니다.',
    );
  }

  await page.getByTestId('login-id').fill(id);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();

  await expect(page.getByTestId('board-view')).toBeVisible();
  await expect(page.getByTestId('login-error')).not.toBeVisible();
});
