# 점자 읽기(4지선다) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 연습 화면에 점자를 보고 묵자를 찾는 4지선다 읽기 문제를 추가해 쓰기 문제와 섞어 풀 수 있게 한다.

**Architecture:** `js/core.js`에 순수 함수 `MB.allItems`, `MB.buildDeck`, `MB.makeChoices`를 추가해 쓰기·읽기 문제 덱과 4지선다 보기를 결정적으로 생성한다. `js/app.js`와 `css/style.css`는 연습 상단 모드 전환(`섞어 풀기 / 쓰기만 / 읽기만`), 4지선다 보기 렌더링, 키보드 `1~4` 및 `엔터` 조작, 오답 숨김/정답 보기/기록 저장을 처리한다.

**Tech Stack:** Vanilla JS (ES2022), KaTeX, CSS, Node.js `node:test`, Playwright (Chrome).

**Spec:** `docs/superpowers/specs/2026-12-30-braille-reading-quiz-design.md`

## Review Focus
1. 정답과 점자(`braille`·`alt`)가 동일한 다른 문제는 오답 보기로 절대 나오지 않는다.
2. 정답·오답 보기 4개는 표시 내용(`tex`+`label`+`print2`)이 서로 모두 다르다.
3. 문제 수가 적은 단원에서도 같은 과목 다른 단원까지 확장해 항상 정확히 4개 보기를 만든다.
4. 새로고침 후 이어서 하기 시 쓰기/읽기 구분과 연습 모드가 그대로 유지된다.
5. 읽기 문제에서 숫자 키 `1~4`와 클릭이 모두 작동하고, 쓰기 문제의 6키 입력(`FDSJKL`)과 충돌하지 않는다.

---

### Task 1: 덱·4지선다 순수 함수 (`js/core.js`)
- `MB.allItems(problems)` → 쓰기(`kind: "write"`, `id: p.id`) + 읽기(`kind: "read"`, `id: p.id + ":r"`) 전체 항목 배열 반환
- `MB.buildDeck(problems, mode)` → `"write"` / `"read"` / `"mix"`(쓰기·읽기 교차 혼합, 결정적 순서)
- `MB.makeChoices(problem, unit, allUnits)` → 정답 1개 + 오답 3개 = 정확히 4개 보기(결정적 셔플, 점자·묵자 중복 금지)
- 테스트: `tests/core.test.js`, `tests/data.test.js` (전체 1,923문제 4지선다 무결성 검증)

### Task 2: 연습 화면·진행률·스타일 (`js/app.js`, `css/style.css`)
- 과목·단원 진행률 및 틀린 문제 수를 `MB.allItems(u.problems)` 기준으로 집계
- 연습 상단에 `섞어 풀기 / 쓰기만 / 읽기만` 모드 전환 버튼 추가 (틀린 문제 모드 제외)
- 읽기 문제 UI: 위 문제 영역에 점자 크게 표시, 아래에 4지선다 버튼(번호 `1~4` + 묵자/수식/그림 + 보조설명), 틀린 보기 빨간 표시·비활성, `정답 보기` 시 정답 강조 및 틀린 문제 기록
- 키보드 `1~4`(넘패드 포함) 선택, `엔터`로 다음 문제 이동

### Task 3: 전체 검증
- `node --test tests/*.js` 전체 통과
- Playwright(Chrome)로 국어·수학·과학 섞어 풀기, 4지선다 오답/정답/정답보기, 모드 전환, 새로고침 이어하기 확인 및 스크린샷 육안 검수
