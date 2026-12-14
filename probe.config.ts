import { defineConfig } from '@playwright/test';

// 원고 5장에 실은 "AI가 짠 테스트가 실패하는 전형"을 실제로 재현하는 설정.
// 본편 테스트(tests/)와 섞이지 않도록 probes/ 폴더만 돌린다.
// 실행: npx playwright test --config probe.config.ts
export default defineConfig({
  testDir: './probes',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'probe-report' }]],
  outputDir: 'probe-results',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  webServer: {
    command: 'node demo-app/server.mjs',
    url: 'http://127.0.0.1:4173/health',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
