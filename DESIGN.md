# Design System — 점자 연습실

<!-- impeccable:design-schema 1 -->

## Visual World
- **System:** International Airport Sign System (`wayfinding-cartography-signage-terminal-yellow-wayfinding`)
- **Mode:** Operate (장시간 PC 집중 학습·연습·채점·규정 검색)
- **Principle:** 안내 띠(헤더)와 코드 배지에는 스키폴 옐로(`#F5C400`)와 사인 블랙(`#0E1012`)의 선명한 대비를 부여하고, 실제 점자·수식·규정을 장시간 읽는 본문 작업면은 눈부심 없는 쿨 라이트 그레이(`#F1F2F4`) / 순백(`#FFFFFF`) 또는 깊은 카본 다크(`#101215` / `#181B20`)로 절제한다.

## Color Tokens

### Light Theme
| Role | Token | Value |
|---|---|---|
| Signal Yellow | `--signal` | `#f5c400` |
| Signal Soft Tint | `--signal-soft` | `#fff6cc` |
| Header Background | `--header-bg` | `#f5c400` |
| Header Text / Rule | `--header-text` / `--header-line` | `#0e1012` |
| Ground | `--bg` | `#f1f2f4` |
| Surface Panel | `--panel` | `#ffffff` |
| Subtle Surface | `--panel-subtle` | `#f7f8fa` |
| Border / Strong Border | `--line` / `--line-strong` | `#cfd5dd` / `#171a1e` |
| Primary Text / Muted | `--text` / `--soft` | `#0e1012` / `#4c5560` |
| Primary Action | `--accent` / `--accent-text` | `#0e1012` / `#f5c400` |
| Status OK | `--ok` / `--ok-tint` | `#0c7a4d` / `#e3f5ec` |
| Status Error | `--bad` / `--bad-tint` | `#c62828` / `#fdeaea` |
| Status Warning (Spacing) | `--warn` / `--warn-tint` | `#8a5300` / `#fef2d1` |

### Dark Theme (`[data-theme="dark"]` & `prefers-color-scheme: dark`)
| Role | Token | Value |
|---|---|---|
| Header Background | `--header-bg` | `#15181c` |
| Header Rule & Mark | `--header-line` / `--mark-bg` | `#f5c400` |
| Ground / Panel | `--bg` / `--panel` | `#101215` / `#181b20` |
| Border / Strong Border | `--line` / `--line-strong` | `#2e343d` / `#f5c400` |
| Primary Text / Muted | `--text` / `--soft` | `#f1f3f6` / `#9aa3af` |
| Primary Action | `--accent` / `--accent-text` | `#f5c400` / `#0e1012` |

## Typography
- **Font Family:** `"Pretendard Variable", "Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`
- **Numerals:** 진행률, 단원 번호, 모의고사 문항 번호, 규정 번호에 `font-variant-numeric: tabular-nums` 적용.
- **Scale:** 시작 제목 `clamp(1.85rem, 3.2vw, 2.5rem)` (`-0.035em`), 페이지 `h1` `1.5rem` (`-0.025em`), `h2` `1.125rem`, 본문 `1rem`, 보조 `.875rem`.

## Signature Components
- **Top Sign Bar (`.top`):** 고정 높이 60px, 라이트에서 스키폴 옐로 바탕 + 2px 사인 블랙 하단선, 다크에서 카본 바탕 + 2px 옐로 하단선.
- **Inset Mark & Code Badges (`.brand-mark`, `.sign-code`, `.unit-badge`, `.count-chip`):** 검정(다크는 옐로) 정사각·직사각 인셋 배지 안에 6점 점자 SVG 엠블럼이나 과목·단원·문항 코드를 배치.
- **Icons:** 유니코드 화살표·체크를 쓰지 않고 일관된 획 두께(`1.8~2.2`)의 자체 인라인 SVG(`arrowLeft`, `arrowRight`, `check`, `sun`, `moon`)만 사용.
- **Footer Signature (`.site-footer`):** 좌측 6키 안내, 우측 은은한 `Made by JY`.

## Browser & Accessibility Craft
- `::selection` 스키폴 옐로 바탕 + 블랙 글씨, 커스텀 스크롤바, `caret-color`, `:focus-visible` 2.5px 아웃라인, `prefers-reduced-motion` 존중.
- 키보드 전용 6키 동시입력·래치 모드, `aria-live` 채점 안내, 점자 SVG `aria-label` 유지.
