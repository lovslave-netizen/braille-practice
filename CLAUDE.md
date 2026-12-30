# braille-practice (점자 연습)

GitHub: lovslave-netizen/braille-practice (공개(public)) — 계정: lovslave-netizen (개인)

## 프로젝트 정보
- **버전 파일:** `js/version.js` (`MB.VERSION`)
- **테스트:** `node --test tests/*.js`
- **규정 원문 대조:** `python -I tools/check_source.py <규정.hwp>` (원본 HWP·PDF는 저장소에 올리지 않음)
- **배포 방법:** GitHub Pages (`main` 브랜치 루트 `/` 자동 배포, 별도 빌드 없음)
- **구글 시트 동기화:** `sync-server/Code.gs` (Apps Script 웹앱) → 배포 URL을 `js/config.js` 의 `MB.SYNC_URL`에 설정

## 이어서 작업하는 법 (PC 가 바뀌어도, 기준은 이 GitHub 저장소)
도구: `python -I <jyup.py>` — 이 PC `E:\파이썬\JYDashBoard\tools\jyup.py`, 다른 PC `W:\JYDashBoard\tools\jyup.py`
- **시작할 때:** `jyup.py start` 실행 후 `다음에할일.md` → `진행상황.md` → `CLAUDE.md` 순서로 읽는다.
- **올릴 때:** 사용자가 "올려"라고 할 때만 버전(`js/version.js`)을 올리고 `진행상황.md`·`다음에할일.md` 갱신 후 `jyup.py up "요약"` 실행.

## 규칙
- 비밀번호·개인키·토큰·규정 원본 PDF/HWP는 커밋하지 않는다.
- 확인하지 못한 것은 확인하지 못했다고 적는다.
- BrailleStudio(JYDBT)와 영어타자게임 시트는 건드리지 않는다.
