// 점자 연습 진행 상황 동기화 서버 (Google Apps Script 웹앱)
// 이 스크립트가 붙어 있는 구글 시트의 '기록', '상태' 시트에만 저장됩니다.
// 설정 방법은 같은 폴더의 구글시트_연동방법.md 를 참고하세요.

var LOG_SHEET = "기록";
var STATE_SHEET = "상태";
var ID_RE = /^[가-힣A-Za-z0-9_-]{1,20}$/;

function getSheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(header);
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function validId_(id) {
  return ID_RE.test(String(id || "").trim());
}

// ID 하나의 기록과 마지막 상태 읽기: GET ?id=점자_1
function doGet(e) {
  var id = String(e && e.parameter ? e.parameter.id || "" : "").trim();
  if (!validId_(id)) return json_({ ok: false, error: "bad id" });

  var logSheet = getSheet_(LOG_SHEET, ["키", "ID", "문제", "결과", "시각"]);
  var logRows = logSheet.getDataRange().getValues();
  var seen = {};
  var attempts = [];
  for (var i = 1; i < logRows.length; i++) {
    var r = logRows[i];
    if (String(r[1]) !== id) continue;
    var key = String(r[0] || "");
    if (!key || seen[key]) continue;
    seen[key] = true;
    attempts.push({
      key: key,
      problem: String(r[2] || ""),
      result: String(r[3] || ""),
      at: r[4] instanceof Date ? r[4].toISOString() : String(r[4] || ""),
    });
  }

  var stateSheet = getSheet_(STATE_SHEET, ["ID", "마지막위치", "모의고사", "갱신시각"]);
  var stateRows = stateSheet.getDataRange().getValues();
  var last = {};
  var exams = [];
  var hasState = false;
  for (var j = 1; j < stateRows.length; j++) {
    if (String(stateRows[j][0]) !== id) continue;
    hasState = true;
    try { last = JSON.parse(String(stateRows[j][1] || "{}")) || {}; } catch (err) { last = {}; }
    try { exams = JSON.parse(String(stateRows[j][2] || "[]")) || []; } catch (err) { exams = []; }
    break;
  }

  return json_({
    ok: true,
    exists: hasState || attempts.length > 0,
    attempts: attempts,
    last: last,
    exams: exams,
  });
}

// 새 풀이 기록과 상태 저장: POST { id, attempts: [...], last: {...}, exams: [...] }
function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "bad json" });
  }
  var id = String(data.id || "").trim();
  if (!validId_(id)) return json_({ ok: false, error: "bad id" });

  var incoming = Array.isArray(data.attempts) ? data.attempts.slice(0, 500) : [];
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var logSheet = getSheet_(LOG_SHEET, ["키", "ID", "문제", "결과", "시각"]);
    var existingKeys = {};
    if (incoming.length > 0 && logSheet.getLastRow() > 1) {
      var colA = logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < colA.length; i++) existingKeys[String(colA[i][0])] = true;
    }
    var toAdd = [];
    for (var k = 0; k < incoming.length; k++) {
      var a = incoming[k];
      if (!a || !a.key || !a.problem || !a.result) continue;
      var key = String(a.key).slice(0, 40);
      if (existingKeys[key]) continue;
      existingKeys[key] = true;
      toAdd.push([key, id, String(a.problem).slice(0, 40), String(a.result).slice(0, 16), String(a.at || new Date().toISOString())]);
    }
    if (toAdd.length > 0) {
      logSheet.getRange(logSheet.getLastRow() + 1, 1, toAdd.length, 5).setValues(toAdd);
    }

    var stateSheet = getSheet_(STATE_SHEET, ["ID", "마지막위치", "모의고사", "갱신시각"]);
    var stateRows = stateSheet.getDataRange().getValues();
    var rowIdx = -1;
    var curLast = {};
    var curExams = [];
    for (var j = 1; j < stateRows.length; j++) {
      if (String(stateRows[j][0]) === id) {
        rowIdx = j + 1;
        try { curLast = JSON.parse(String(stateRows[j][1] || "{}")) || {}; } catch (err) { curLast = {}; }
        try { curExams = JSON.parse(String(stateRows[j][2] || "[]")) || []; } catch (err) { curExams = []; }
        break;
      }
    }

    // 과목별 마지막 위치 병합 (더 최신 시각 유지)
    if (data.last && typeof data.last === "object") {
      Object.keys(data.last).forEach(function (g) {
        var inc = data.last[g];
        var old = curLast[g];
        if (inc && (!old || String(inc.at || "") >= String(old.at || ""))) curLast[g] = inc;
      });
    }
    // 모의고사 기록 병합 (key 기준 중복 제거)
    if (Array.isArray(data.exams)) {
      var seenEx = {};
      var merged = [];
      curExams.concat(data.exams).forEach(function (ex) {
        if (!ex || !ex.track) return;
        var ek = String(ex.key || (ex.at + "|" + ex.track + "|" + ex.score));
        if (seenEx[ek]) return;
        seenEx[ek] = true;
        merged.push(ex);
      });
      merged.sort(function (a, b) { return String(a.at || "").localeCompare(String(b.at || "")); });
      curExams = merged.slice(-200);
    }

    var stateRow = [id, JSON.stringify(curLast), JSON.stringify(curExams), new Date().toISOString()];
    if (rowIdx > 0) stateSheet.getRange(rowIdx, 1, 1, 4).setValues([stateRow]);
    else stateSheet.appendRow(stateRow);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}
