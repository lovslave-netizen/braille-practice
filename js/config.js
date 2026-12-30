// 구글 시트(Apps Script 웹앱) 동기화 주소 설정.
// sync-server/구글시트_연동방법.md 대로 웹앱을 배포한 뒤 아래 따옴표 안에 URL을 넣으면
// 어느 PC에서 열어도 같은 ID로 진행 상황이 자동으로 이어집니다.
(function (root) {
  const MB = (root.MB = root.MB || {});
  MB.SYNC_URL = "https://script.google.com/macros/s/AKfycby_XIZwUzwd9dNbX5zVed1KM7QlCNmoyceuBcP_Nkliq2Yvkx3LfeYzjfTApML-BH3qyQ/exec";
})(globalThis);
