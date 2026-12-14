> 이 저장소는 Playwright 회귀테스트 예제 프로젝트를 GitHub Actions 클라우드 러너에서 실제로 실행해 확인하는 자리입니다. 데모 앱과 테스트, 워크플로가 한 저장소에 들어 있습니다.

# QA 없는 소규모 팀을 위한 AI + Playwright 회귀테스트 자동화 실행팩

전자책 본문은 상위 폴더의 `manuscript.md`에 있습니다. 이 폴더(`pack/`)는 그대로 실행되는 저장소입니다.

## 30초 요약

```bash
cd pack
npm install
npx playwright install chromium
npm test            # 셋업 1 + 테스트 17개 전체
npm run test:smoke  # @smoke 3개 + 셋업 1개
npm run report      # HTML 리포트
```

테스트는 저장소 안의 데모 앱(`demo-app/`)을 대상으로 돕니다. 외부 사이트, 유료 계정, API 키가 필요 없습니다.

CI는 `.github/workflows/`의 세 파일이 맡습니다. `pr-smoke.yml`은 PR에서 `@smoke`만, `nightly-regression.yml`은 야간 전체 회귀(수동 실행도 가능), `verify-windows.yml`은 같은 단계를 윈도우 러너에서 확인하는 수동 실행용입니다.

## 폴더 구성

| 경로 | 무엇 |
|---|---|
| `demo-app/server.mjs` | Node 표준 모듈만 쓰는 데모 서버 (`/health`, `POST /api/pay`, 정적 파일) |
| `demo-app/public/` | 화면 (index.html, app.js, styles.css). 모든 조작 요소에 `data-testid` |
| `playwright.config.ts` | baseURL, `webServer` 자동 기동, trace·스크린샷 설정 |
| `tests/` | 테스트 5개 파일 17개 + `auth.setup.ts`(로그인 상태 저장) |
| `probes/` + `probe.config.ts` | 본문 5장의 AI 실패 6종 재현 실험. `npm test` 대상이 아니고, 일부러 실패한다 |
| `scripts/run-regression.sh` | 의존성 확인 → 브라우저 확인 → 실행 |
| `.github/workflows/pr-smoke.yml` | PR에서 @smoke만 |
| `.github/workflows/nightly-regression.yml` | 야간 전체 + 실패 시 이슈 생성 |
| `.github/workflows/verify-windows.yml` | 윈도우 러너 확인용(수동 실행) |
| `prompts/ai-test-prompts.md` | AI에게 테스트를 맡길 때 쓰는 프롬프트 10종 |
| `sheets/` | 테스트 인벤토리, flaky triage, 릴리스 게이트 |

## 데모 앱 계정

- 관리자: `admin` / `admin123`
- 일반: `minji` / `user123`

## 본문 5장의 실패 재현

```bash
npx playwright test --config probe.config.ts                       # 6종 한 번에
npx playwright test --config probe.config.ts probes/04-flaky-fixed-wait.spec.ts --repeat-each=20
```

`probes/02-missing-helper.spec.ts`는 import 오류로 실행 전체가 시작되지 않습니다(본문 5.3). 나머지 실험은 이 파일을 빼고 돌려도 됩니다.

## 검증 기록

셋업 1개와 테스트 17개가 로컬 실행과 GitHub Actions 러너(Linux, Windows)에서 모두 통과했습니다. 로그인이 필요한 테스트는 `tests/auth.setup.ts`가 저장한 `playwright/.auth/admin.json` 상태로 시작합니다(저장소에는 올리지 않습니다). 실행 환경, 러너별 소요 시간, 실행 ID는 여기 저장소의 Actions 탭에 남아 있습니다.

## 사용 범위

받으신 파일은 사내 업무에 쓰시면 됩니다. 재판매와 외부 배포는 안 됩니다.
