---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["css/style.css","js/app.js","js/extras.js"]
---

# Surface Brief: 점자 연습실 (전체 웹 앱)

- **Scope:** `index.html`, `css/style.css`, `js/app.js`, `js/extras.js`
- **Visitor Mode:** Operate (장시간 집중 점자 쓰기·읽기·모의고사·규정 검색 도구)
- **Audience & Task:** 점역사 준비생·실무자·학습자가 PC 물리 키보드 6키 동시 입력과 4지선다 읽기, 실전 모의고사, 규정 일람표 검색을 수행하며 ID + 4자리 비밀번호로 여러 PC에서 이어서 연습한다.
- **Constraints:** 순수 HTML/CSS/JS + KaTeX 유지(빌드 없음), 38개 단위 테스트 통과, 키보드 단축키·접근성·라이트/다크 테마·구글 시트 동기화 100% 보존, 시작 화면 하단 `Made by JY` 표기, `예: 점자_1` 같은 AI스러운 문구 제거.

## Direction contract

- **THESIS:** 회색 바탕에 민트 강조색 하나만 얹은 밋밋한 교육 웹 관성을 버리고, 국제 공항 사인 시스템의 압도적인 시각 위계(스키폴 옐로 + 사인 블랙 + 화이트 픽토그램)를 점자 6키 연습 작업면의 명확한 안내 언어로 번역한다.
- **OWN-WORLD:** 라이트 모드에서는 스키폴 옐로(`#F5C400`) 상단 사인 바·사인 블랙(`#0E1012`) 타이포·검정 인셋 픽토그램 배지·눈이 편한 쿨 라이트 그레이(`#F1F2F4`)와 순백(`#FFFFFF`) 작업 패널을 쓰고, 다크 모드에서는 깊은 카본(`#0F1113`/`#181B1F`)과 스키폴 옐로(`#F5C400`) 포인트를 쓴다. 하드 오프셋 섀도우·아이브로우 배지·유니코드 기호 아이콘을 배제하고 정밀한 1px/1.5px 보더, 자체 SVG 픽토그램, `tabular-nums` 수치 조판을 사용한다.
- **STORY:** 방문자는 첫 화면에서 5과목 점자 연습의 범위와 6키 입력 방식을 즉시 이해하고, 군더더기 없는 이름·4자리 비밀번호 입력으로 3초 만에 들어가 과목·단원·연습·모의고사·규정 검색을 망설임 없이 오간다.
- **FIRST VIEWPORT:** 상단 60px 스키폴 옐로 사인 바(좌측 검정 인셋 6점 SVG 엠블럼 + `점자 연습실`, 중앙 모의고사·규정 일람표·키보드 점검 내비, 우측 동기화 상태 및 다크/라이트 토글) 아래, 2단 시작 화면(좌측 굵은 제목·간결한 소개·5과목/모의고사/규정 안내 행, 우측 정갈한 입장 카드)과 하단 은은한 `Made by JY` 푸터를 배치한다.
- **FORM:** International Airport Sign System (catalog challenger `wayfinding-cartography-signage-terminal-yellow-wayfinding`, competitive), seed:360906bb056d02d1.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
