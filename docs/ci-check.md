# CI 확인 메모

이 문서는 PR 스모크 워크플로(`.github/workflows/pr-smoke.yml`)가 실제로 도는지 확인하려고 만든 변경입니다.
동작에는 영향이 없습니다.

- 확인 대상: `pull_request` 트리거, `@smoke` 태그 테스트 3개 + 로그인 셋업 1개
- 기대 결과: 잡 성공, `smoke-artifacts` 아티팩트는 실패 시에만 생성
