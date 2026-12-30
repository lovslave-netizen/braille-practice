# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- 점역사 자격 준비생, 점자 실무자, 학습자(본인 및 주변 동료·지인).
- 주로 PC(물리 키보드) 환경에서 집중하여 6키 점자 입력과 점자 읽기를 반복 훈련한다.
- 여러 사람이 같은 공개 URL을 사용하며, 각자 ID와 4자리 PIN으로 자신의 학습 기록을 보호하고 여러 PC에서 이어서 학습한다.

## Product Purpose
- 2024 개정 한국 점자 규정(국어·수학·과학·서양 음악)과 통일영어점자(UEB) 5개 과목 57단원을 체계적으로 배우고, 6키 쓰기·시험 난이도 4지선다 읽기·실전 모의고사(20문항)로 숙달하는 학습·연습 웹 도구.
- 성공 기준: 실제 점자 규정과 오차 없는 정확한 문제·채점, 장시간 PC 연습에도 눈이 편안하고 집중을 방해하지 않는 화면, "AI가 대충 만든 페이지" 느낌이 나지 않는 자연스러운 한국어 문구와 정돈된 완성도.

## Positioning
- 한국 2024 개정 점자 규정 원문(국어·수학·과학·음악)과 UEB를 한곳에서 6키 동시입력·래치 모드·오답 점자 역읽기·시험형 4지선다·실전 모의고사까지 지원하는 전용 웹 연습장.
- 별도 설치나 회원가입 없이 정적 웹(GitHub Pages) + 구글 시트(Apps Script)만으로 여러 PC 간 기록 동기화와 4자리 PIN 보호를 제공한다.

## Operating Context
- 정적 웹 사이트(순수 HTML/CSS/JS + KaTeX, 빌드 단계 없음, GitHub Pages `main` 루트 배포).
- 키보드 중심 조작: `F·D·S` / `J·K·L` 6키 동시 입력, `Space` 빈칸, `Enter` 채점/다음, `Shift+Enter` 줄바꿈, `Esc` 다시 쓰기, 읽기 문제 `1~4` 숫자 키.
- 다크 모드와 라이트 모드를 모두 지원하며, 장시간 텍스트·점자 셀·수식(KaTeX)·화학 구조식 이미지를 판독한다.

## Capabilities and Constraints
- 기능: 5과목 57단원 배우기/연습하기(섞어 풀기·쓰기만·읽기만·틀린 문제 다시 풀기), 실전 모의고사 20문항, 빠른 규정 일람표·검색(1,015개), 3단계 키보드 동시입력 점검 및 래치 모드, 구글 시트 동기화 + ID/4자리 PIN 보호.
- 기술 제약: 외부 프레임워크나 번들러를 도입하지 않고 순수 HTML/CSS/JS로 유지한다. 기존 단위 테스트(`node --test tests/*.js`) 38개가 계속 통과해야 한다.
- 콘텐츠 제약: 규정 HWP/PDF 원본 파일은 저장소에 포함하지 않는다. 점자 연습에 방해되는 점 번호 숫자 안내·음성 기능은 넣지 않는다.
- 미결정 사항(Open decision): 사이트 공식 이름 — '연습'의 정체성은 살리되 기존 `점자 연습`보다 자연스러운 이름으로 사용자와 확정 예정.

## Brand Commitments
- 시작 화면 하단에 `Made by JY`를 은은하게 표기한다.
- 기계적·AI스러운 문구(예: `예: 점자_1` 같은 어색한 플레이스홀더, 과장된 표현)를 배제하고 사람이 직접 만든 실무 도구다운 자연스러운 한국어를 사용한다.

## Evidence on Hand
- 실제 데이터: `data/korean.js`, `data/korean_ex.js`, `data/math1.js`, `data/math2.js`, `data/science.js`, `data/english.js`, `data/music.js`, `data/units.js`, `data/fig/*.png`.
- 실제 테스트: `tests/*.js` (38개 단위 테스트).
- 조작·채점·동기화 로직: `js/core.js`, `js/quiz.js`, `js/read.js`, `js/store.js`, `js/config.js`, `js/app.js`, `js/extras.js`.

## Product Principles
- 점자와 수식의 판독성이 모든 장식보다 우선한다.
- 키보드 흐름과 학습 리듬을 끊지 않는 정밀하고 절제된 인터페이스.
- 과장된 게이미피케이션이나 화려한 마케팅 문구 대신, 매일 펼쳐 쓰고 싶은 단정한 연습장의 신뢰감.
- AI 티가 나는 상투적 플레이스홀더와 문구를 배제하고, 실무자의 언어로 말한다.

## Accessibility & Inclusion
- 키보드 전용 조작, 포커스 링(`:focus-visible`), `aria-live` 채점 안내, 점자 셀 SVG의 `aria-label`, 고대비 라이트/다크 테마를 반드시 유지한다.
