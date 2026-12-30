# 기출 실전 연습장 & 교정 모의고사 강화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `braillekorea.org` 기출문제와 함께 쓰는 자유 6키 점역 연습장(실시간 역읽기·줄/칸 카운터·BRF 저장)을 추가하고, 모의고사에 100% 검증된 규정 기반 '점자 교정(바른 점자 고르기)' 유형과 장문 쓰기 비중을 강화한다.

**Architecture:** 순수 HTML/CSS/JS 무빌드 구조를 유지한다. 점자 변환(`toBrf`, `toUnicode`, `padStats`)은 `js/core.js`에, 교정 4지선다 생성(`makeBrailleChoices`)과 모의고사 덱 편성(`buildExamDeck`)은 `js/quiz.js`에 순수 함수로 두고 Node 단위 테스트로 검증한 뒤, `js/extras.js`·`js/app.js`·`index.html`·`css/style.css`에서 터미널 사인 시스템 디자인 언어로 화면을 구성한다.

**Tech Stack:** Vanilla HTML/CSS/JS, KaTeX, Node.js `node:test`

**Spec:** `PRODUCT.md`, `DESIGN.md`, `.impeccable/surfaces/index-html.md`

## Global Constraints

- 순수 HTML/CSS/JS 유지, 빌드 도구나 외부 런타임 의존성 추가 금지.
- 저작권 있는 기출문제 원문/HWP 파일은 저장소에 포함하지 않으며 외부 링크(`https://www.braillekorea.org/menu/115/bbs/105/bbsPostList.do`)만 제공한다.
- 모든 모의고사 정답은 2024 개정 규정 원문 데이터(`data/*.js`)를 원본으로 삼고, 교정 오답은 정답 및 대안 정답(`alt`)과 100% 다르도록 검증한다.
- 기존 38개 단위 테스트와 키보드 단축키·라이트/다크 테마·구글 시트 동기화·`Made by JY` 푸터를 100% 유지한다.
- 유니코드 기호 아이콘(`←`, `✓`)·하드 오프셋 그림자·아이브로우 배지를 쓰지 않는다(`DESIGN.md`).

## Review Focus

- 빈 입력 상태에서 `toBrf([])`, `toUnicode([])`, `padStats([])`가 오류 없이 빈 문자열·0 통계를 반환해야 한다.
- 대안 정답(`alt`)이 있는 문제에서 교정 오답 보기가 `alt` 중 하나와 우연히 일치하면 복수정답 버그가 되므로 `alt` 전체를 제외 목록에 포함해야 한다.
- 1칸짜리 단독 기호나 공간 표기(여러 줄 구조식)에서도 `makeBrailleChoices`가 무한 루프 없이 반드시 4개 보기를 반환해야 한다.
- 자유 점역 연습장에서 새로고침하거나 다른 화면을 다녀와도 임시 입력 내용이 유지되고, 다시 쓰기 시 임시 저장도 깔끔히 비워져야 한다.
- 교정 집중 모의고사(`proofread`) 이력이 기존 종합 모의고사 이력과 혼동되지 않도록 트랙 이름(예: `국어(교정)`)을 구분해 저장해야 한다.

---

### Task 1: 점자 변환(BRF · 유니코드) 및 줄/칸 통계 유틸 (`js/core.js`)

**Files:**
- Modify: `E:\파이썬\Math_practice\js\core.js`
- Test: `E:\파이썬\Math_practice\tests\core.test.js`

**Interfaces:**
- Consumes: `MB.TABLE`, `MB.NL`, `MB.toCells` (`js/core.js`)
- Produces:
  - `MB.toBrf(cells: number[]) -> string` (대문자 표준 BRF ASCII, 공백 `" "`, 줄바꿈 `"\n"`)
  - `MB.toUnicode(cells: number[]) -> string` (점자 유니코드 `U+2800..U+283F`, 줄바꿈 `"\n"`)
  - `MB.padStats(cells: number[], lineLimit?: number) -> { lines: number, totalCells: number, currentLineCells: number, overLimitLines: number }`

- [ ] **Step 1: 실패 테스트 작성 (`tests/core.test.js`)** — `toBrf`, `toUnicode`, `padStats`(빈 입력, 여러 줄, 32칸 초과 포함) 검증.
- [ ] **Step 2: 테스트 실행해 실패 확인** (`node --test tests/core.test.js`).
- [ ] **Step 3: `js/core.js`에 `toBrf`, `toUnicode`, `padStats` 구현**.
- [ ] **Step 4: 테스트 실행해 통과 확인** (`node --test tests/core.test.js`).

---

### Task 2: 교정 문제(바른 점자 고르기) 생성기 & 모의고사 덱 편성 (`js/quiz.js`)

**Files:**
- Modify: `E:\파이썬\Math_practice\js\quiz.js`
- Test: `E:\파이썬\Math_practice\tests\quiz.test.js`

**Interfaces:**
- Consumes: `MB.toCells`, `MB.NL`, `MB.packProblems`
- Produces:
  - `MB.makeBrailleChoices(problem, unit, allUnits) -> Array<{ cells: number[], ascii: string, correct: boolean, flaw: string }>` (항상 4개, 정답 1 + 검증된 교정 오답 3, `problem.alt`와 충돌 0건)
  - `MB.buildExamDeck(units, subjects, mode?: "mixed" | "proofread") -> Array<{ unit, problem, kind: "write" | "read" | "proof", choices? }>` (`mixed`: 장문·복합 우선 쓰기 8 + 교정 6 + 읽기 6 = 20문항, `proofread`: 교정 20문항)

- [ ] **Step 1: 실패 테스트 작성 (`tests/quiz.test.js`)** — 전 과목 모든 문제에서 `makeBrailleChoices`가 정답/alt 충돌·중복 없이 4개 생성하는지, `buildExamDeck`가 `mixed`/`proofread` 각 20문항과 장문 우선 편성을 지키는지 검증.
- [ ] **Step 2: 테스트 실행해 실패 확인** (`node --test tests/quiz.test.js`).
- [ ] **Step 3: `js/quiz.js`에 `makeBrailleChoices`, `buildExamDeck` 구현**.
- [ ] **Step 4: 테스트 실행해 통과 확인** (`node --test tests/quiz.test.js`).

---

### Task 3: 기출 실전 연습장 UI (`index.html`, `js/app.js`, `js/extras.js`, `css/style.css`)

**Files:**
- Modify: `E:\파이썬\Math_practice\index.html`
- Modify: `E:\파이썬\Math_practice\js\app.js`
- Modify: `E:\파이썬\Math_practice\js\extras.js`
- Modify: `E:\파이썬\Math_practice\css\style.css`

**Interfaces:**
- Consumes: `MB.toBrf`, `MB.toUnicode`, `MB.padStats`, `ui.createPad`, `ui.reading`, `ui.icon`, `ui.backBtn`
- Produces: `MB.extras.freePracticeView(ui)` 및 상단 내비 `#nav-free` (`기출 연습`)

- [ ] **Step 1:** `index.html` 상단 내비에 `기출 연습` 버튼(`#nav-free`) 추가, `js/app.js` `navBtns`에 연결.
- [ ] **Step 2:** `js/extras.js`에 `freePracticeView(ui)` 구현 — `braillekorea.org` 기출 게시판 새 탭 링크, 과목 역읽기 선택(국어·수학·과학·영어·음악), 32칸 기준 실시간 줄/칸 카운터, 자유 6키 패드(임시 저장 포함), 실시간 점자 역읽기 패널, 점자 유니코드 복사·BRF 복사·`.brf` 파일 다운로드 버튼.
- [ ] **Step 3:** `css/style.css`에 기출 연습장 통계 바·역읽기 패널·외부 링크 버튼 스타일 추가(라이트/다크 대응).

---

### Task 4: 모의고사 UI에 '교정 문제' 유형 및 '교정 20문항' 모드 통합 (`js/extras.js`, `css/style.css`)

**Files:**
- Modify: `E:\파이썬\Math_practice\js\extras.js`
- Modify: `E:\파이썬\Math_practice\css\style.css`

**Interfaces:**
- Consumes: `MB.buildExamDeck`, `MB.grade`, `ui.reading`, `ui.braille`
- Produces: 모의고사 로비(`종합 20문항` / `교정 20문항`), 교정 풀이 화면(묵자 제시 + 점자 4지선다), 채점 리뷰(오답 점자 diff 하이라이트)

- [ ] **Step 1:** `examView` 로비에서 과목별 `종합 20문항`과 `교정 20문항` 버튼을 제공하고 각각 최근·최고 점수를 표시.
- [ ] **Step 2:** `runExam`에서 `MB.buildExamDeck` 사용 및 `kind === "proof"` (점자 교정: 묵자 제시 + 4개 점자 보기, 숫자 키 1~4 선택) 렌더링.
- [ ] **Step 3:** `gradeExam` 리뷰에서 교정 문제 오답 시 내가 고른 점자의 틀린 부분을 `MB.grade` + `reading()`으로 빨갛게 표시.
- [ ] **Step 4:** 문법 검사(`node --check`), 전체 테스트(`node --test tests/*.js`), Chrome 렌더링 확인까지 검증 완료.
