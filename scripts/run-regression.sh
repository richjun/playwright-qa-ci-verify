#!/usr/bin/env bash
# 로컬 회귀 실행 스크립트. 데모 앱을 띄우고, 테스트를 돌리고, 리포트를 엽니다.
# 사용법:
#   ./scripts/run-regression.sh          # 전체
#   ./scripts/run-regression.sh smoke    # @smoke 태그만
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d node_modules ]; then
  echo "[1/4] 의존성 설치"
  npm install
fi

if ! npx playwright --version >/dev/null 2>&1; then
  echo "Playwright CLI를 찾지 못했습니다. npm install을 먼저 실행하세요." >&2
  exit 1
fi

MODE="${1:-all}"

echo "[2/4] 브라우저 확인"
npx playwright install chromium

case "$MODE" in
  smoke)
    echo "[3/4] 스모크 테스트(@smoke) 실행"
    npx playwright test --grep @smoke
    ;;
  all)
    echo "[3/4] 전체 회귀 실행"
    npx playwright test
    ;;
  *)
    echo "알 수 없는 모드: $MODE (all 또는 smoke)" >&2
    exit 1
    ;;
esac

echo "[4/4] 완료. 리포트: playwright-report/index.html"
