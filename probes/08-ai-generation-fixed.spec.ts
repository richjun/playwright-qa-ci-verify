// 08. 07에서 board 셀렉터 한 곳만 고친 것(2026-12-14, 모델 표시 "High")를 손대지 않고 돌린 것.
// 프롬프트: "Playwright(TypeScript)로 로그인 화면 테스트를 하나 짜줘. 화면에는 아이디 입력,
// 비밀번호 입력(input type=password), 로그인 버튼이 있고, 틀리면 "아이디 또는 비밀번호가 맞지
// 않습니다." 오류가 뜨고 보드는 열리지 않아. 맞으면 보드가 열려. 테스트 파일 하나로 완결되게,
// 고정 대기는 쓰지 말고. 코드만 줘."
// 유일한 설정은 실행 환경에서 넘긴 값이다(LOGIN_URL, 계정).
import { test, expect, type Page } from '@playwright/test';

const LOGIN_URL = process.env.LOGIN_URL ?? 'http://localhost:3000/login';
const VALID_ID = process.env.LOGIN_ID ?? 'testuser';
const VALID_PASSWORD = process.env.LOGIN_PASSWORD ?? 'testpassword';
const ERROR_MESSAGE = '아이디 또는 비밀번호가 맞지 않습니다.';

const loginForm = (page: Page) => ({
  id: page.getByRole('textbox', { name: '아이디', exact: true }),
  password: page.locator('input[type="password"]'),
  submit: page.getByRole('button', { name: '로그인', exact: true }),
  error: page.getByText(ERROR_MESSAGE, { exact: true }),
  board: page.getByTestId('board-view'),
});

async function login(page: Page, id: string, password: string) {
  const form = loginForm(page);

  await form.id.fill(id);
  await form.password.fill(password);
  await form.submit.click();
}

test.describe('로그인 화면 테스트', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
  });

  test('로그인 화면의 기본 요소가 표시된다', async ({ page }) => {
    const form = loginForm(page);

    await expect(form.id).toBeVisible();
    await expect(form.id).toBeEditable();
    await expect(form.password).toBeVisible();
    await expect(form.password).toBeEditable();
    await expect(form.password).toHaveAttribute('type', 'password');
    await expect(form.submit).toBeVisible();
    await expect(form.board).not.toBeVisible();
  });

  test('잘못된 아이디로 로그인하면 오류가 표시되고 보드가 열리지 않는다', async ({ page }) => {
    const form = loginForm(page);

    await login(page, `${VALID_ID}_invalid`, VALID_PASSWORD);

    await expect(form.error).toBeVisible();
    await expect(form.error).toHaveText(ERROR_MESSAGE);
    await expect(form.board).not.toBeVisible();
    await expect(form.submit).toBeVisible();
  });

  test('잘못된 비밀번호로 로그인하면 오류가 표시되고 보드가 열리지 않는다', async ({ page }) => {
    const form = loginForm(page);

    await login(page, VALID_ID, `${VALID_PASSWORD}_invalid`);

    await expect(form.error).toBeVisible();
    await expect(form.error).toHaveText(ERROR_MESSAGE);
    await expect(form.board).not.toBeVisible();
    await expect(form.submit).toBeVisible();
  });

  test('올바른 아이디와 비밀번호로 로그인하면 보드가 열린다', async ({ page }) => {
    const form = loginForm(page);

    await login(page, VALID_ID, VALID_PASSWORD);

    await expect(form.board).toBeVisible();
    await expect(form.error).not.toBeVisible();
  });

  test('로그인 실패 후 올바른 정보로 재시도하면 보드가 열린다', async ({ page }) => {
    const form = loginForm(page);

    await login(page, VALID_ID, `${VALID_PASSWORD}_invalid`);

    await expect(form.error).toBeVisible();
    await expect(form.board).not.toBeVisible();

    await login(page, VALID_ID, VALID_PASSWORD);

    await expect(form.board).toBeVisible();
    await expect(form.error).not.toBeVisible();
  });
});
